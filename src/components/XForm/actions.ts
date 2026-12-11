"use server";
import { apiClient } from "@/lib/api-client";
import type { XFormDefinition } from "@/types";
import { flattenObject } from "@/lib/flattenObject";
import {
    appendMultipartValue,
    containsFormFile,
} from "./form-helpers";

import { z } from "zod";

const submitOptionsSchema = z.object({
    mode: z.enum(["create", "edit"]),
    resourceApiUrl: z.string().min(1),
    resourceId: z.union([
        z.string(),
        z.number(),
    ]).optional(),
});

type XFormSubmitParams = z.infer<typeof submitOptionsSchema>;

export async function getXFormConfig(url: string) {
    return apiClient<XFormDefinition>(url, true, {
        method: "GET",
        cache: "no-store",
    });
}

export async function submitXForm(
    params: XFormSubmitParams,
    data: Record<string, unknown>
) {
    const {
        mode,
        resourceApiUrl,
        resourceId,
    } = submitOptionsSchema.parse(params);



    const formFlatData = flattenObject(data);

    const apiUrl =
        mode === "create"
            ? resourceApiUrl
            : resourceId != null
                ? `${resourceApiUrl}/${resourceId}`
                : resourceApiUrl;

    const method = mode === "create" ? "POST" : "PUT";

    let body: BodyInit;
    let requestMethod = method;

    if (containsFormFile(formFlatData)) {
        const formData = new FormData();

        Object.entries(formFlatData).forEach(([key, value]) => {
            appendMultipartValue(formData, key, value);
        });

        if (method === "PUT") {
            formData.append("_method", "PUT");
            requestMethod = "POST";
        }

        body = formData;
    } else {
        body = JSON.stringify(
            formFlatData,
            (_key, value) =>
                value === undefined ? null : value
        );
    }

    return apiClient<unknown>(apiUrl, true, {
        method: requestMethod,
        body,
    });
}

export async function getXFormItem(url: string) {
    return apiClient<Record<string, unknown>>(url, true, {
        method: "GET",
        cache: "no-store",
    });
}
