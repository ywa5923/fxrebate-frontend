import { toast } from "sonner";
//import { apiClient } from "@/lib/api-client";
import logger from "@/lib/logger";
import { submitXForm } from "./actions";
//import { appendMultipartValue, containsFormFile } from "./form-helpers";

type XFormSubmitOptions = {
  mode: "create" | "edit";
  resourceApiUrl: string;
  resourceId?: number | string;
  refresh: () => void;
  onSubmitted?: () => void;
};

const submitLogger = logger.child("components/XForm/submitHandler.ts");

/** Creates the submit callback used by XForm. */
export function createXFormSubmitHandler<TData extends Record<string, unknown>>({
  mode,
  resourceApiUrl,
  resourceId,
  refresh,
  onSubmitted,
}: XFormSubmitOptions): (data: TData) => Promise<void> {

  //return form submti handler closure
//   return async (data) => {
//     const formFlatData = flattenObject(data);
//     const apiUrl = mode === "create"
//       ? resourceApiUrl
//       : resourceId != null
//         ? `${resourceApiUrl}/${resourceId}`
//         : resourceApiUrl;
//     const method = mode === "create" ? "POST" : "PUT";
//
//     let body: BodyInit;
//     let requestMethod = method;
//
//     if (containsFormFile(formFlatData)) {
//       const formData = new FormData();
//
//       Object.entries(formFlatData).forEach(([key, value]) => {
//         appendMultipartValue(formData, key, value);
//       });
//
//       if (method === "PUT") {
//         formData.append("_method", "PUT");
//         requestMethod = "POST";
//       }
//
//       body = formData;
//     } else {
//       body = JSON.stringify(formFlatData, (_key, value) =>
//         value === undefined ? null : value,
//       );
//     }
//
//     submitLogger.debug("XForm submitted data", { apiUrl, body });
//
//     const response = await apiClient<unknown>(apiUrl, true, {
//       method: requestMethod,
//       body,
//     });
//
//     if (response.success && response.data) {
//       toast.success(mode === "create" ? "Item created successfully" : "Item updated successfully");
//       refresh();
//       onSubmitted?.();
//     } else {
//       toast.error(response.message);
//     }
//
//     submitLogger.debug("XFormData", data);
//     submitLogger.debug("XFormFlatData", formFlatData);
//   };
return async (data) => {
        try {
            const response = await submitXForm(
                {
                    mode,
                    resourceApiUrl,
                    resourceId,
                },
                data
            );

            if (!response.success) {
                toast.error(
                    response.message ?? "Failed to save item"
                );

                return;
            }

            toast.success(
                mode === "create"
                    ? "Item created successfully"
                    : "Item updated successfully"
            );

            refresh();
            onSubmitted?.();

        } catch (error) {
            submitLogger.error("XForm submit failed", {
                error,
            });

            toast.error("Failed to submit form");
        }
    };
}
