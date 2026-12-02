"use server";

import { z } from "zod";
import { apiClient } from "@/lib/api-client";
import { isAuthenticated, getBrokerInfo } from "@/lib/auth-actions";
import { canEditBroker, isAdminOfBroker, isSuperAdmin } from "@/lib/permissions";
import { UseTokenAuth } from "@/lib/enums";
import type { ChallengeCategory, DefaultChallengeCategoriesData } from "@/types/ChallengeCategory";
import { isValidUrl } from "@/lib/isValidUrl";

const id = z.number().int().positive();
const selection = z.object({ category_id: id, step_id: id, amount_id: id });
const cell = z.object({
  row_slug: z.string(), col_slug: z.string(), value: z.string().nullable(),
  public_value: z.string().nullish(),
  previous_value: z.string().nullish(), previous_public_value: z.string().nullish(),
  id: id.nullish(), row_id: id.nullish(), column_id: id.nullish(), zone_id: id.nullish(),
  is_updated_entry: z.union([z.boolean(), z.number()]).optional(),
  updated_at: z.string().nullish(), created_at: z.string().nullish(),
  type: z.string().default("text"), placeholder: z.string().nullish(), has_copied_public_value: z.boolean().nullish(),
});
const extra = z.string().max(255).nullish();
const save = z.object({
  category_id: id, step_id: id, step_slug: z.string().min(1),
  broker_id: z.number().int().nonnegative().nullable(), amount_id: id.optional(),
  is_placeholder: z.boolean(), matrix: z.array(z.array(cell)).min(1),
  affiliate_link: extra, affiliate_master_link: extra, assetclass_affiliate_link: extra, evaluation_cost_discount: extra,
});
type Selection = z.infer<typeof selection>;
export type SaveMatrixInput = z.input<typeof save>;
type ActionResult = { success: true } | { success: false; message: string };
const invalid = { success: false, message: "Invalid matrix data" } as const;

async function postMatrix(brokerId: number | null, operation: "save" | "placeholder" | "clone" | "publish", payload: { category_id: number; step_id: number; amount_id?: number; step_slug?: string; assetclass_affiliate_link?: string | null }): Promise<ActionResult> {
  try {
    const user = await isAuthenticated();
    if (!user) return { success: false, message: "Authentication required" };
    let endpoint: string;
    if (operation === "placeholder") {
      if (user.role !== "super-admin" || !isSuperAdmin(user)) return { success: false, message: "Permission denied" };
      endpoint = "/challenges/matrix/placeholders";
    } else {
      if (!id.safeParse(brokerId).success || brokerId === null) return invalid;
      const broker = await getBrokerInfo(brokerId);
      if (broker.broker_id !== brokerId || !canEditBroker(user, broker) || (operation === "publish" && !isAdminOfBroker(user, broker)))
        return { success: false, message: "Permission denied" };
      endpoint = `/challenges/${brokerId}` + (operation === "save" ? "" : `/${operation}`);
    }
    // Re-check membership against the current catalog, including after a tab was removed.
    const options = { cache: "no-store" } as const;
    const catalog = operation === "placeholder"
      ? await apiClient<DefaultChallengeCategoriesData>("/challenges/default-categories", UseTokenAuth.Yes, options)
      : await apiClient<ChallengeCategory[]>(`/challenges/categories/${brokerId}`, UseTokenAuth.Yes, options);
    if (!catalog.success || !catalog.data) return { success: false, message: "Unable to verify matrix selection" };
    const categories = Array.isArray(catalog.data) ? catalog.data : catalog.data.default_challenge_categories;
    const category = categories.find(item => item.id === payload.category_id);
    const step = category?.steps.find(item => item.id === payload.step_id);
    if (!step || (payload.step_slug !== undefined && step.slug !== payload.step_slug)) return invalid;
    if (operation !== "placeholder" && !category?.amounts.some(item => item.id === payload.amount_id)) return invalid;
    if (category?.slug === "futures") {
      delete payload.assetclass_affiliate_link;
    } else if (operation === "save" && payload.assetclass_affiliate_link?.trim() && !isValidUrl(payload.assetclass_affiliate_link)) {
      return invalid;
    }
    const result = await apiClient(endpoint, UseTokenAuth.Yes, { method: "POST", body: JSON.stringify(payload) });
    if (result.success) return { success: true };
    return { success: false, message: process.env.NODE_ENV === "development" && result.message ? result.message : "Matrix update failed" };
  } catch {
    return { success: false, message: "Unable to update matrix" };
  }
}

export async function saveMatrixAction(input: SaveMatrixInput): Promise<ActionResult> {
  const parsed = save.safeParse(input);
  if (!parsed.success) return invalid;
  const data = parsed.data;
  if (data.is_placeholder) {
    if (data.amount_id !== undefined || data.broker_id) return invalid;
  } else if (!data.amount_id || [data.affiliate_link, data.affiliate_master_link].some(url => url?.trim() && !isValidUrl(url))) {
    return invalid;
  }
  return postMatrix(data.broker_id, data.is_placeholder ? "placeholder" : "save", data);
}

export async function cloneMatrixAction(brokerId: number, input: Selection): Promise<ActionResult> {
  const parsed = selection.safeParse(input);
  return parsed.success ? postMatrix(brokerId, "clone", parsed.data) : invalid;
}

export async function publishMatrixAction(brokerId: number, input: Selection & { is_published: boolean }): Promise<ActionResult> {
  const parsed = selection.extend({ is_published: z.boolean() }).safeParse(input);
  return parsed.success ? postMatrix(brokerId, "publish", parsed.data) : invalid;
}
