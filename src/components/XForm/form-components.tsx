import {
  ArrayPath,
  Control,
  Controller,
  FieldPath,
  FieldValues,
  Path,
  useFieldArray,
  useFormContext,
  useFormState,

} from "react-hook-form";
import { ReactNode, useEffect, useState } from "react";

import { FormBaseProps, FormControlFunc} from "@/components/XForm/types";

import { Field, FieldLabel, FieldDescription, FieldContent, FieldError } from "@/components/ui/field";

import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "../ui/button";
import { cn } from "@/lib/utils";
import Image from "next/image";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

import { XIcon, PlusIcon } from "lucide-react";
import { XFormField, XFormOption } from "@/types";



export function FormBase<
  TFieldValues extends FieldValues = FieldValues,
  TName extends FieldPath<TFieldValues> = FieldPath<TFieldValues>,

>({
  children,
  control,
  label,
  name,
  description,
  controlFirst,
  horizontal,
  required,
}: FormBaseProps<TFieldValues, TName>) {

  return (
    <Controller
      control={control}
      name={name}
      render={({ field, fieldState }) => {
        const labelElement = (
          <>
            <FieldLabel htmlFor={field.name}>
              {label}
              {required ? <span className="text-destructive ml-0.5" aria-hidden>*</span> : null}
            </FieldLabel>
            {description && <FieldDescription>{description}</FieldDescription>}
          </>
        )
        const control = children({
          ...field,
          id: field.name,
          "aria-invalid": fieldState.invalid,
        })
        const errorElem = fieldState.invalid && (
          <FieldError errors={[fieldState.error]} />
        )

        return (
          <Field
            data-invalid={fieldState.invalid}
            orientation={horizontal ? "horizontal" : undefined}
          >
            {controlFirst ? (
              <>
                {control}
                <FieldContent>
                  {labelElement}
                  {errorElem}
                </FieldContent>
              </>
            ) : (
              <>
                <FieldContent>{labelElement}</FieldContent>
                {control}
                {errorElem}
              </>
            )}
          </Field>
        )
      }}
    />
  )
}

export const FormInput: FormControlFunc<{ required?: boolean }> = props => {
  return <FormBase {...props}>{({ value, ...field }) => <Input {...field}  defaultValue={value ?? ""}   className="" />}</FormBase>
}
export const FormTextarea: FormControlFunc<{ required?: boolean }> = props => {
  return <FormBase {...props}>{field => <Textarea {...field} />}</FormBase>
}
export const SelectIteNoneValue = "_none_";
export const FormSelect: FormControlFunc<{ children: ReactNode; placeholder?: string; required?: boolean }> = ({
  children,
  placeholder,
  ...props
}) => {
  return (
    <FormBase {...props}>
      {({ onChange, onBlur,value, ...field }) => (
        <Select value={value ?? ""} onValueChange={(v) => onChange(v === SelectIteNoneValue ? "" : v)}>
          <SelectTrigger
            aria-invalid={field["aria-invalid"]}
            id={field.id}
            onBlur={onBlur}
          >
            <SelectValue placeholder={placeholder} />
          </SelectTrigger>
          <SelectContent>
          <SelectItem value={SelectIteNoneValue}>— None —</SelectItem>
            {children}
          </SelectContent>
        </Select>
      )}
    </FormBase>
  )
}

export const FormCheckbox: FormControlFunc<{ required?: boolean }> = props => {
  return (
    <FormBase {...props} horizontal controlFirst>
      {({ onChange, value, ...field }) => (
        <Checkbox {...field} checked={value} onCheckedChange={onChange} />
      )}
    </FormBase>
  )
}

export const FormNumber: FormControlFunc<{ required?: boolean }> = props => {
  return (
    <FormBase {...props}>
      {({ value, ...field }) => (
        <Input
          type="number"
          {...field}
          value={value ?? ""}
        />
      )}
    </FormBase>
  )
}
export const FormNumber34: FormControlFunc<{ required?: boolean }> = props => {
  return (
    <FormBase {...props}>
      {({ value, onChange, ...field }) => (
        <Input
          type="number"
          {...field}
          value={value ?? ""}
          onChange={(e) => {
            const val = e.target.value;
            if (val === "") {
              onChange(undefined);
            } else {
              const num = Number(val);
              onChange(Number.isNaN(num) ? undefined : num);
            }
          }}
        />
      )}
    </FormBase>
  )
}





function renderArrayInnerField<TFieldValues extends FieldValues>({
  fKey,
  inner,
  control,
  fieldPath,
}: {
  fKey: string;
  inner: XFormField;
  control: Control<TFieldValues>;
  fieldPath: Path<TFieldValues>;
}) {
  const common = {
    control,
    name: fieldPath,
    label: inner?.label || "",
    required: inner.required,
  };

  if (inner?.type === "textarea") {
    return <FormTextarea key={fKey} {...common} />;
  }

  if (inner?.type === "select") {
    return (
      <FormSelect
        key={fKey}
        {...common}
        placeholder={inner.placeholder ?? "Select an option"}
      >
        {inner.options?.map((option: XFormOption) => (
          <SelectItem key={option.value.toString()} value={option.value.toString()}>
            {option.label}
          </SelectItem>
        ))}
      </FormSelect>
    );
  }

  if (inner?.type === "number") {
    return <FormNumber key={fKey} {...common} />;
  }

  if (inner?.type === "image") {
      return (
        <FormImage
          key={fKey}
          {...common}
          required={inner.required}
          accept={inner.accept ?? "image/*"}
          multiple={inner.multiple ?? false}
        />
      );
    }

  return <FormInput key={fKey} {...common} />;
}

function renderArrayFieldItems<TFieldValues extends FieldValues>({
  fields,
  fieldDef,
  control,
  name,
  remove,
}: {
  fields: { id?: string }[];
  fieldDef: XFormField;
  control: Control<TFieldValues>;
  name: string;
  remove: (index: number) => void;
}) {
  return fields.map((item, index) => (
    <div
      key={item.id ?? index}
      className={cn(
        "relative mb-3 rounded-md border p-3 pr-10",
        index % 2 === 0
          ? "border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900/50"
          : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950/40",
      )}
    >
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="absolute right-2 top-2 h-7 w-7 text-muted-foreground hover:text-destructive"
        onClick={() => remove(index)}
        aria-label={`Remove ${fieldDef.label ?? "item"}`}
      >
        <XIcon className="h-4 w-4" />
      </Button>
      <div className="space-y-2">
        {fieldDef.fields &&
          Object.entries(fieldDef.fields as Record<string, XFormField>).map(
            ([fKey, inner]: [string, XFormField]) =>
              renderArrayInnerField({
                fKey,
                inner,
                control,
                fieldPath: `${name}.${index}.${fKey}` as Path<TFieldValues>,
              }),
          )}
      </div>
    </div>
  ));
}

export const ArrayFields = <
  TFieldValues extends FieldValues
>({
  control,
  name,
  fieldDef,
  required = false,
}: {
  control: Control<TFieldValues>;
  name: string;
  fieldDef: XFormField;
  required?: boolean;
  }) => {
  const arrayName = name as ArrayPath<TFieldValues>;
  const { fields, append, remove } = useFieldArray({control, name:arrayName});
  const formState = useFormState({
    control,
    name: name as Path<TFieldValues>,
  });
  const { getFieldState } = useFormContext<TFieldValues>();
  const { error } = getFieldState(name as Path<TFieldValues>, formState);

  return (
    <>
      <FieldLabel>
        {fieldDef.label}
        {required && (
          <span className="text-destructive ml-0.5" aria-hidden="true">
            *
          </span>
        )}
      </FieldLabel>
      {renderArrayFieldItems({
        fields,
        fieldDef,
        control,
        name: String(name),
        remove,
      })}
      {error && <FieldError errors={[error]} />}
      <div className="mt-3 flex justify-start">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-2"
          onClick={() => append({} as never)}
        >
          <PlusIcon className="h-4 w-4" />
          Add {fieldDef.label ?? "Item"}
        </Button>
      </div>

    </>
  );
}

type ImageFieldItem = string | File;

function isImageFieldItem(value: unknown): value is ImageFieldItem {
  return (
    (typeof value === "string" && value.length > 0) ||
    (typeof File !== "undefined" && value instanceof File)
  );
}

function getImageFieldItemName(item: ImageFieldItem) {
  if (typeof item !== "string") return item.name;

  const path = item.split(/[?#]/, 1)[0];
  return path.split("/").pop() || "Image";
}

function getImageFieldItemKey(item: ImageFieldItem, index: number) {
  if (typeof item === "string") return `${item}-${index}`;

  return `${item.name}-${item.size}-${item.lastModified}-${index}`;
}

function FormImageItem({
  item,
  index,
  onRemove,
}: {
  item: ImageFieldItem;
  index: number;
  onRemove: (index: number) => void;
}) {
  const name = getImageFieldItemName(item);
  const [filePreviewSrc, setFilePreviewSrc] = useState("");
  const previewSrc = typeof item === "string" ? item : filePreviewSrc;

  useEffect(() => {
    if (typeof item === "string") return;

    const objectUrl = URL.createObjectURL(item);
    const frameId = requestAnimationFrame(() => setFilePreviewSrc(objectUrl));

    return () => {
      cancelAnimationFrame(frameId);
      URL.revokeObjectURL(objectUrl);
    };
  }, [item]);

  return (
    <li className="flex min-w-0 items-center gap-3 rounded-md border bg-background px-3 py-2">
      {previewSrc ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <button
              type="button"
              aria-label={`Preview ${name}`}
              className="h-12 w-12 shrink-0 overflow-hidden rounded border bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <Image
                src={previewSrc}
                width={48}
                height={48}
                alt=""
                unoptimized
                className="h-full w-full object-cover"
              />
            </button>
          </TooltipTrigger>
          <TooltipContent className="border-0 bg-transparent p-0 shadow-none">
            <Image
              src={previewSrc}
              width={320}
              height={240}
              alt={name}
              unoptimized
              className="block max-h-64 w-auto max-w-[320px] rounded-md object-contain"
            />
          </TooltipContent>
        </Tooltip>
      ) : (
        <div className="h-12 w-12 shrink-0 rounded border bg-muted" aria-hidden />
      )}

      <div className="min-w-0 flex-1 truncate">
        {previewSrc ? (
          <a
            href={previewSrc}
            target="_blank"
            rel="noopener noreferrer"
            className="text-sm text-blue-600 underline hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
          >
            {name}
          </a>
        ) : (
          <span className="text-sm">{name}</span>
        )}
      </div>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
        onClick={() => onRemove(index)}
        aria-label={`Remove ${name}`}
      >
        <XIcon className="h-4 w-4" />
      </Button>
    </li>
  );
}

export const FormImage: FormControlFunc<{
  accept?: string;
  multiple?: boolean;
  required?: boolean;
}> = ({ accept = "image/*", multiple = false, ...props }) => (
  <FormBase {...props}>
    {({ onChange, value, ...field }) => {
      const items: ImageFieldItem[] = Array.isArray(value)
        ? value.filter(isImageFieldItem)
        : isImageFieldItem(value)
          ? [value]
          : [];

      return (
        <div className="space-y-3">
          <Input
            {...field}
            type="file"
            accept={accept}
            multiple={multiple}
            className={cn(
              "h-auto min-h-16 cursor-pointer border-dashed border-muted-foreground/30 bg-muted/20 p-3 text-sm text-muted-foreground",
              "transition-colors hover:border-primary/50 hover:bg-muted/40",
              "file:mr-3 file:cursor-pointer file:rounded-md file:border file:border-dashed file:border-blue-300 file:bg-blue-100 file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-blue-800 file:transition-colors",
              "hover:file:bg-blue-200 focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2",
              "dark:file:border-blue-800 dark:file:bg-blue-950/50 dark:file:text-blue-300 dark:hover:file:bg-blue-900/50",
            )}
            onChange={(event) => {
              const files = Array.from(event.currentTarget.files ?? []);
              if (files.length === 0) return;

              // Keep existing image URLs and append newly selected files.
              const nextItems = multiple
                ? [...items, ...files]
                : [files[0]];
              onChange(multiple ? nextItems : nextItems[0] ?? null);

              // Allow selecting the same file again after removing it.
              event.currentTarget.value = "";
            }}
          />

          {items.length > 0 && (
            <ul className="space-y-2">
              {items.map((item, index) => (
                <FormImageItem
                  key={getImageFieldItemKey(item, index)}
                  item={item}
                  index={index}
                  onRemove={(itemIndex) => {
                    const nextItems = items.filter(
                      (_, currentIndex) => currentIndex !== itemIndex,
                    );
                    onChange(multiple ? nextItems : nextItems[0] ?? null);
                  }}
                />
              ))}
            </ul>
          )}
        </div>
      );
    }}
  </FormBase>
);
