import { z } from "zod";
import { XFormSection, XFormField, fieldValidation, XFormDefinition } from "@/types";
import { SelectIteNoneValue } from "./form-components";

export function getFormSchema(formConfig: XFormDefinition) {

  const sections = (formConfig.sections ?? {}) as Record<string, XFormSection>;
  const schema: Record<string, z.ZodTypeAny> = {};
  Object.entries(sections).forEach(([sectionKey, section]) => {
    const fieldsSchema = generateFieldsSchema(section.fields ?? {});
    schema[sectionKey] = z.object(fieldsSchema);

  });

  return z.object(schema);

}



function generateFieldsSchema(fields: Record<string, XFormField>): Record<string, z.ZodTypeAny> {
  const schema: Record<string, z.ZodTypeAny> = {};
  Object.entries(fields).forEach(([fieldKey, field]: [string, XFormField]) => {

    const validationObject = (field.validation ?? {}) as fieldValidation;

    let baseSchema: z.ZodTypeAny;

    if (field.type === "text" || field.type === "textarea") {
      baseSchema = z.string();
    } else if (field.type === "select") {
     // baseSchema = field.valueType === "string" ? z.string() : z.coerce.number();
     baseSchema = z.string();
    } else if (field.type === "number") {
      baseSchema = z.coerce.number();
    } else if (field.type === "boolean" || field.type === "checkbox") {
      baseSchema = z.boolean();
    } else if (field.type === "date") {
      baseSchema = z.date();
    } else if (field.type === "multiselect" || field.type === "multi-select") {
      baseSchema = z.array(z.object({
        label: z.string(),
        value: z.coerce.string()
      }));
    } else if (field.type === 'array_fields') {
      baseSchema = z.array(
        z.object({
          id: z.coerce.number().optional(),
          ...generateFieldsSchema(field.fields ?? {}),
        }),
      );
    } else if (field.type === "image") {
      const isRequired = field.required ?? validationObject.required ?? false;
      const acceptedMimeTypes = (
        field.accepted_mime_types?.length
          ? field.accepted_mime_types
          : field.accept?.split(",") ?? []
      )
        .map((mimeType) => mimeType.trim())
        .filter(Boolean);
      const fileSchema = z.custom<File>(
        (value) => typeof File !== "undefined" && value instanceof File,
        { message: `${field.label} must be an image file` },
      ).superRefine((file, ctx) => {
        const maxSizeBytes =
          field.max_size_kb == null ? undefined : field.max_size_kb * 1024;

        if (maxSizeBytes != null && file.size > maxSizeBytes) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `File must be at most ${field.max_size_kb} KB`,
          });
        }

        if (
          acceptedMimeTypes.length > 0 &&
          !acceptedMimeTypes.some((acceptedMimeType) =>
            matchesAcceptedMimeType(file.type, acceptedMimeType),
          )
        ) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `${field.label} must match an accepted file type (${acceptedMimeTypes.join(", ")})`,
          });
        }
      });
      const fileOrUrlSchema = z.union([
        fileSchema,
        z.string().min(1, { message: `${field.label} cannot be empty` }),
      ]);

      if (field.multiple) {
        const imagesSchema = z.array(fileOrUrlSchema).superRefine((files, ctx) => {
          if (isRequired && files.length === 0) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `${field.label} is required`,
            });
          }

          if (field.max_files != null && files.length > field.max_files) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `Maximum ${field.max_files} files allowed`,
            });
          }
        });

        baseSchema = isRequired
          ? imagesSchema
          : imagesSchema.nullable().optional();
      } else {
        const singleFileSchema = isRequired
          ? fileOrUrlSchema
          : fileOrUrlSchema.nullable().optional();

        baseSchema = singleFileSchema.superRefine((file, ctx) => {
          if (file != null && field.max_files != null && field.max_files < 1) {
            ctx.addIssue({
              code: z.ZodIssueCode.custom,
              message: `${field.label} allows no files`,
            });
          }
        });
      }

    } else {
      baseSchema = z.any();
    }

    // Apply validations to base schema
    Object.entries(validationObject).forEach(([validationKey, validationValue]: [string, unknown]) => {
      if (validationKey === "min") {
        const minVal = Number(validationValue);
        const minMessage = validationObject.min_message ?? `${field.label} must be at least ${minVal}`;
        if (field.type === 'number') {
          baseSchema = (baseSchema as z.ZodNumber).min(minVal, { message: minMessage });
        } else if (field.type === 'text' || field.type === 'textarea' ) {
          baseSchema = (baseSchema as z.ZodString).min(minVal, { message: minMessage + ' characters long' });
        } else if (field.type === "array_fields") {
          baseSchema = (baseSchema as z.ZodArray<z.ZodTypeAny>).min(minVal, {
            message:
              validationObject.min_message ??
              `${field.label} must contain at least ${minVal} item${minVal === 1 ? "" : "s"}`,
          });
        }
      } else if (validationKey === "max") {
        const maxVal = Number(validationValue);
        const maxMessage = validationObject.max_message ?? `${field.label} must be at most ${maxVal}`;
        if (field.type === 'number' ) {
          baseSchema = (baseSchema as z.ZodNumber).max(maxVal, { message: maxMessage });
        } else if (field.type === 'text' || field.type === 'textarea' ) {
          baseSchema = (baseSchema as z.ZodString).max(maxVal, { message: maxMessage });
        }
      }

      if (validationKey === "gt") {
        const gtValue = Number(validationValue);
        const gtMessage = validationObject.gt_message ?? `${field.label} must be greater than ${gtValue}`;
        baseSchema = (baseSchema as z.ZodNumber).gt(gtValue, { message: gtMessage });
      }
      if (validationKey === "lt") {
        const ltValue = Number(validationValue);
        const ltMessage = validationObject.lt_message ?? `${field.label} must be less than ${ltValue}`;
        baseSchema = (baseSchema as z.ZodNumber).lt(ltValue, { message: ltMessage });
      }
      if (validationKey === "gte") {
        const gteValue = Number(validationValue);
        const gteMessage = validationObject.gte_message ?? `${field.label} must be greater than or equal to ${gteValue}`;
        baseSchema = (baseSchema as z.ZodNumber).gte(gteValue, { message: gteMessage });
      }
      if (validationKey === "lte") {
        const lteValue = Number(validationValue);
        const lteMessage = validationObject.lte_message ?? `${field.label} must be less than or equal to ${lteValue}`;
        baseSchema = (baseSchema as z.ZodNumber).lte(lteValue, { message: lteMessage });
      }
      if (validationKey === "email" && validationValue) {
        const emailMessage = validationObject.email_message ?? `${field.label} must be a valid email`;
        baseSchema = (baseSchema as z.ZodString).email({ message: emailMessage });
      }

      if (validationKey === "positive" && validationValue) {
        const positiveMessage = validationObject.positive_message ?? `${field.label} must be a positive number`;
        baseSchema = (baseSchema as z.ZodNumber).positive({ message: positiveMessage });
      }

      if (validationKey === "negative" && validationValue) {
        const negativeMessage = validationObject.negative_message ?? `${field.label} must be a negative number`;
        baseSchema = (baseSchema as z.ZodNumber).negative({ message: negativeMessage });
      }
    });

    // Apply optional AFTER all other validations
    if (field.type !== "image" && validationObject?.required === false) {
      baseSchema = baseSchema.optional();
    }

    if (field.type === "text" || field.type === "textarea" ||
        field.type === "select" ||field.type ==="number") {
      baseSchema = preprocessEmptyString(baseSchema as z.ZodTypeAny);
    }

    schema[fieldKey] = baseSchema;
  });

  return schema;
}



function preprocessEmptyString(schema: z.ZodTypeAny) {
  return z.preprocess(
    val => (val === "" || val === SelectIteNoneValue || val === null ? undefined : val),
    schema
  )
}

function matchesAcceptedMimeType(fileMimeType: string, acceptedMimeType: string): boolean {
  const [acceptedType, acceptedSubtype] = acceptedMimeType.toLowerCase().split("/");
  const [fileType, fileSubtype] = fileMimeType.toLowerCase().split("/");

  if (!acceptedType || !acceptedSubtype || !fileType || !fileSubtype) {
    return false;
  }

  return (
    (acceptedType === "*" || acceptedType === fileType) &&
    (acceptedSubtype === "*" || acceptedSubtype === fileSubtype)
  );
}
