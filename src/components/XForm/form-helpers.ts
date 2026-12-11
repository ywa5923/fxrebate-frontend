import type { XFormDefinition, XFormField, XFormSection } from "@/types";

function isFormFile(value: unknown): value is File {
  return typeof File !== "undefined" && value instanceof File;
}

/**
 * Checks recursively whether form data contains a browser File.
 *
 * Examples:
 * - { image: file } -> true
 * - { rows: [{ images: [file] }] } -> true
 * - { rows: [{ images: ["https://cdn.test/icon.png"] }] } -> false
 */
export function containsFormFile(value: unknown): boolean {
  if (isFormFile(value)) return true;
  if (Array.isArray(value)) return value.some(containsFormFile);

  if (value !== null && typeof value === "object") {
    return Object.values(value as Record<string, unknown>).some(containsFormFile);
  }

  return false;
}

/**
 * Normalizes select values from APIs that may return booleans or numeric flags.
 *
 * Examples:
 * - true, 1, "1" -> "1"
 * - false, 0, "0" -> "0"
 * - null or undefined -> ""
 */
export function toSelectValue(value: unknown): string {
  if (value === true || value === 1 || value === "1") return "1";
  if (value === false || value === 0 || value === "0") return "0";
  if (value == null) return "";
  return String(value);
}

/**
 * Builds React Hook Form defaults from the dynamic XForm config and API row.
 * Normalizes select values, keeps array-field rows, and initializes images.
 *
 * Examples:
 * - An empty multiple image field starts as `[]`.
 * - An empty single image field starts as `null`.
 * - Existing array-field rows are kept, with select values normalized.
 */
export function makeDefaultValues<T extends Record<string, unknown>>(
  formConfig: XFormDefinition,
  rowData: T,
): Record<string, unknown> {
  const defaultData: Record<string, unknown> = {};

  Object.entries(formConfig.sections ?? {}).forEach(
    ([sectionKey, section]: [string, XFormSection]) => {
      const sectionDefaultValue: Record<string, unknown> = {};

      Object.entries(section.fields ?? {}).forEach(
        ([fieldKey, field]: [string, XFormField]) => {
          let fieldValue: unknown = null;

          if (Object.keys(rowData).length > 0) {
            if (field.type === "select") {
              fieldValue = toSelectValue(rowData[fieldKey]);
            } else if (
              field.type === "array_field" ||
              field.type === "array_fields"
            ) {
              const rows = Array.isArray(rowData[fieldKey])
                ? rowData[fieldKey]
                : [];

              fieldValue = rows.map((row: Record<string, unknown>) => {
                const item = { ...row };

                Object.entries(field.fields ?? {}).forEach(
                  ([subKey, subField]) => {
                    if (subField.type === "select") {
                      item[subKey] = toSelectValue(item[subKey]);
                    }
                  },
                );

                return item;
              });
            } else {
              fieldValue = rowData[fieldKey];
            }
          } else if (field.type === "checkbox" || field.type === "boolean") {
            fieldValue = false;
          } else if (field.type === "number") {
            fieldValue = "";
          } else if (field.type === "multiselect") {
            fieldValue = [];
          } else if (
            field.type === "array_field" ||
            field.type === "array_fields"
          ) {
            fieldValue = [];
          } else if (field.type === "image") {
            fieldValue = field.multiple ? [] : null;
          } else {
            fieldValue = "";
          }

          sectionDefaultValue[fieldKey] = fieldValue;
        },
      );

      defaultData[sectionKey] = sectionDefaultValue;
    },
  );

  return defaultData;
}

/**
 * Builds the multipart field used for URLs of images that should be retained.
 *
 * Examples:
 * - "images" -> "existing_images"
 * - "rows[0][images]" -> "rows[0][existing_images]"
 */
function getExistingImagesPath(fieldPath: string): string {
  const lastBracket = fieldPath.lastIndexOf("[");

  if (lastBracket === -1) {
    return `existing_${fieldPath}`;
  }

  return `${fieldPath.slice(0, lastBracket + 1)}existing_${fieldPath.slice(lastBracket + 1)}`;
}

/**
 * Appends a value to FormData using PHP/Laravel-style bracket notation for
 * nested array fields. Files and retained image URLs are kept in separate fields.
 *
 * Examples:
 * - File at "rows[0][image]" -> a file part named "rows[0][image]"
 * - File[] at "rows[0][images]" -> file parts named "rows[0][images][]"
 * - Retained URL in that same image list -> text part named
 *   "rows[0][existing_images][]"
 * - Text value at "rows[0][title]" -> text part named "rows[0][title]"
 */
export function appendMultipartValue(
  formData: FormData,
  fieldPath: string,
  value: unknown,
  insideArray = false,
): void {
  if (isFormFile(value)) {
    formData.append(fieldPath, value);
    return;
  }

  if (value instanceof Date) {
    formData.append(fieldPath, value.toISOString());
    return;
  }

  if (Array.isArray(value)) {
    if (value.length === 0) {
      formData.append(fieldPath, "[]");
      return;
    }

    if (value.some(isFormFile)) {
      value.forEach((item) => {
        if (isFormFile(item)) {
          formData.append(`${fieldPath}[]`, item);
        } else if (typeof item === "string") {
          formData.append(`${getExistingImagesPath(fieldPath)}[]`, item);
        } else if (item !== null && item !== undefined) {
          appendMultipartValue(formData, `${fieldPath}[]`, item, true);
        }
      });
      return;
    }

    value.forEach((item, index) => {
      appendMultipartValue(formData, `${fieldPath}[${index}]`, item, true);
    });
    return;
  }

  if (value !== null && typeof value === "object") {
    if (!insideArray) {
      formData.append(fieldPath, JSON.stringify(value));
      return;
    }

    Object.entries(value as Record<string, unknown>).forEach(
      ([childKey, childValue]) => {
        appendMultipartValue(
          formData,
          `${fieldPath}[${childKey}]`,
          childValue,
          true,
        );
      },
    );
    return;
  }

  if (value !== null && value !== undefined) {
    formData.append(fieldPath, String(value));
  }
}
