import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { getFormSchema } from "@/components/XForm/schema";
import { Form } from "@/components/ui/form";
import {  FormSelect, FormCheckbox, FormInput, FormTextarea, FormNumber,  FormImage, } from "@/components/XForm/form-components";
import { getXFormConfig, getXFormItem } from "./actions";
import { ArrayFields } from "@/components/XForm/form-components";
import { FormMultiSelect } from "@/components/XForm/form-multiselect";
import { useEffect } from "react";
import { useRouter } from "next/navigation";
import {FieldDescription,FieldGroup,FieldLegend, FieldSet} from "@/components/ui/field"

import { SelectItem } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { XFormDefinition, XFormSection, XFormField, XFormOption } from "@/types";

import { toast } from "sonner";
import { useState } from "react";
import { makeDefaultValues } from "./form-helpers";
import { createXFormSubmitHandler } from "./submitHandler";
import { Loader2 } from "lucide-react";
import logger from "@/lib/logger";

const thisLogger = logger.child('components/XForm/XForm.tsx');

type XFormProps = {
  getItemUrl?: string;
  formConfig?: XFormDefinition | null;
  formConfigApiUrl?: string;
  resourceId?: number|string;
  resourceName?: string;
  resourceApiUrl: string;
  onSubmitted?: () => void;
  mode?: 'edit' | 'create';
}

export default function XForm({ formConfig,formConfigApiUrl,  resourceId, resourceName,getItemUrl, resourceApiUrl, mode='edit', onSubmitted }: XFormProps)
{
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(true);
  const [formConfigState, setFormConfigState] = useState<XFormDefinition | null>(null);
  const activeFormConfig = mode === 'create' ? formConfigState : formConfig ?? formConfigState;

  let formSchema: z.ZodSchema<Record<string, unknown>> | null = null;

  if (activeFormConfig) {
    formSchema = getFormSchema(activeFormConfig);
  } else {
    formSchema = z.object({}) as z.ZodSchema<Record<string, unknown>>;
  }
  let defaultValues;
  if(activeFormConfig){
    defaultValues = makeDefaultValues(activeFormConfig, {});
  }

  const form = useForm<z.infer<typeof formSchema>>({
     resolver: zodResolver(formSchema),

     defaultValues:  defaultValues??{},
  });

  const { reset } = form;

  useEffect(() => {
    let cancelled = false;
    let resetFrame: number | null = null;
    setIsLoading(true);
    const fetchItem = async () => {
      try {
        let resolvedConfig = formConfig;
        if (mode === 'create' || !resolvedConfig) {
          const formDefUrl = formConfigApiUrl ?? resourceApiUrl + "/form-config";
          thisLogger.debug("fetching form configuration", {formDefUrl: formDefUrl});
          const response = await getXFormConfig(formDefUrl);
          if (cancelled) return;

          if (!response.success || !response.data) {
            thisLogger.error("Failed to fetch form configuration", {formDefUrl: formDefUrl, message: response.message});
            toast.error("Failed to fetch form configuration");
            return;
          }
          resolvedConfig = response.data;
          setFormConfigState(resolvedConfig);
        }

        let itemData: Record<string, unknown> = {};
        if (mode === 'edit' && getItemUrl) {
          const apiUrl = resourceId != null
            ? `${getItemUrl}/${resourceId}`
            : getItemUrl;
          const response = await getXFormItem(apiUrl);
          if (cancelled) return;

          if (!response.success || !response.data) {
            thisLogger.error("Failed to fetch item", {apiUrl: apiUrl, message: response.message});
            toast.error("Failed to fetch item");
            return;
          }
          itemData = response.data;
        }

        const defaultValues = makeDefaultValues(resolvedConfig, itemData);
        // Reveal the form only after its configuration and values are ready.
        resetFrame = requestAnimationFrame(() => {
          if (cancelled) return;
         reset(defaultValues);
          setIsLoading(false);
        });
      } catch (err) {
        if (cancelled) return;
        thisLogger.error("Failed to fetch item", {error: err});
        toast.error("Failed to load form data");
      } finally {
        if (!cancelled && resetFrame === null) setIsLoading(false);
      }
    };

    void fetchItem();
    return () => {
      cancelled = true;
      if (resetFrame !== null) cancelAnimationFrame(resetFrame);
    };
  }, [formConfig, formConfigApiUrl, resourceApiUrl, mode, getItemUrl, resourceId,reset]
);


  const { isDirty,isSubmitting } = form.formState;

  const onSubmit = createXFormSubmitHandler<z.infer<typeof formSchema>>({
    mode,
    resourceApiUrl,
    resourceId,
    refresh: () => router.refresh(),
    onSubmitted,
  });

    return (
         <div className="m-2">
                  {isLoading && (
                    <div className="flex items-center justify-center gap-3 rounded-lg border border-blue-100 dark:border-blue-900 bg-gradient-to-r from-white to-blue-50/50 dark:from-gray-950 dark:to-blue-950/30 p-4 shadow-sm ring-1 ring-blue-100 dark:ring-blue-900">
                      <Loader2 className="h-20 w-20 animate-spin text-blue-200 dark:text-blue-700" />
                      <span className="text-gray-600 dark:text-gray-300 text-lg font-medium tracking-wide">Loading...</span>
                    </div>
                  )}
                 { !isLoading && activeFormConfig && <Form {...form}>
                      <form onSubmit={form.handleSubmit(onSubmit,(errors) => console.log('form errors:', errors))}>
                        {Object.entries(activeFormConfig.sections ?? {}).map(([sectionKey, section]: [string, XFormSection]) => {
                          return (
                            <FieldSet key={sectionKey} className="mb-4 pb-4 p-5 border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-md">
                            <FieldLegend className="inline-flex items-center gap-2 px-3 py-1.5 hover:bg-blue-100 dark:hover:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-dashed border-blue-300 dark:border-blue-800 rounded-md">{(section.label ?? sectionKey).toUpperCase()}</FieldLegend>
                            <FieldDescription>
                              {section?.description ?? ""}
                            </FieldDescription>
                            <FieldGroup data-slot="checkbox-group">
                                { section?.fields && Object.entries(section?.fields as Record<string, XFormField>).map(([fieldKey, f]: [string, XFormField]) => {

                                  switch (f?.type) {
                                    case "text":
                                      return <FormInput key={fieldKey} control={form.control} name={sectionKey + "." + fieldKey} label={f?.label} required={f?.required} />
                                    case "textarea":
                                      return <FormTextarea key={fieldKey} control={form.control} name={sectionKey + "." + fieldKey } label={f?.label} required={f?.required} />
                                    case "checkbox":
                                      return <FormCheckbox key={fieldKey} control={form.control} name={sectionKey + "." + fieldKey } label={f?.label} required={f?.required} />
                                    case "number":
                                      return <FormNumber key={fieldKey} control={form.control} name={sectionKey + "." + fieldKey} label={f?.label} required={f?.required} />
                                    case "select":
                                      return <FormSelect key={fieldKey} control={form.control} name={sectionKey + "." + fieldKey} label={f?.label} placeholder={f?.placeholder ?? "Select an option"} required={f?.required}>
                                        {f.options?.map((option: XFormOption) => {
                                          return <SelectItem key={option.value.toString()} value={option.value.toString()}>{option.label}</SelectItem>
                                        })}
                                      </FormSelect>
                                      case "multiselect":
                                      case "multi-select":
                                        return (
                                          <FormMultiSelect
                                            key={fieldKey}
                                            control={form.control}
                                            name={sectionKey + "." + fieldKey}
                                            label={f?.label}
                                            placeholder={f?.placeholder ?? "Select options"}
                                            required={f?.required}
                                            options={f.options}
                                            searchUrl={f.searchUrl}
                                            searchParamName={f.searchParamName}
                                            debounceMs={f.debounceMs}
                                          />
                                        )
                                     case "array_fields":
                                      return <ArrayFields key={fieldKey} control={form.control} name={sectionKey + "." + fieldKey} fieldDef={f} required={f?.required} />
                                     case "image":
                                        return (
                                          <FormImage
                                            key={fieldKey}
                                            control={form.control}
                                            name={sectionKey + "." + fieldKey}
                                            label={f.label}
                                            required={f.required}
                                            accept={f.accept ?? "image/*"}
                                            multiple={f.multiple ?? false}
                                          />
                                        );

                                    default:
                                      return null;
                                  }
                                })}
                            </FieldGroup>
                            </FieldSet>
                          );
                        })}
                        <div className="flex justify-center items-center mt-3 py-2 bg-gray-50 dark:bg-gray-900/60">

              <Button disabled={!isDirty || isSubmitting} variant="outline" className="text-green-700 dark:text-green-400 hover:text-green-800 dark:hover:text-green-300 border-green-700 dark:border-green-600 hover:border-green-800 dark:hover:border-green-500 w-full sm:w-auto h-11 text-base font-medium mt-2" type="submit">
                {mode === "edit" ? "Update" : "Create"}{" "}{resourceName}
              </Button>
                        </div>
                      </form>
                 </Form>
                 }
          </div>
         );
 }
