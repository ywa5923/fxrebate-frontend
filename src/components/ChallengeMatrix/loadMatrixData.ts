import "server-only";
import { apiClient } from "@/lib/api-client";
import logger from "@/lib/logger";
import { ErrorMode, UseTokenAuth } from "@/lib/enums";
import type {
  ColumnHeader,
  RowHeader,
  StaticMatrixCell,
  MatrixHeaders,
} from "./types";
import type {
  ChallengeAffiliateLink,
  ChallengeMatrixExtraData,
  ChalengeData,
  ChallengePlaceholders,
} from "@/types";
import { createEmptyMatrix } from "@/components/ChallengeMatrix/createEmptyMatrix";

const log = logger.child("components/ChallengeMatrix/loadMatrixData");

function sortHeaders<T extends { order: number }>(headers: T[]): T[] {
  return [...headers].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
}

const isValueEmpty = (value: string | null | undefined): boolean => {
  if (value == null) return true;
  return String(value).trim() === "";
};

export interface LoadMatrixDataParams {
  brokerId?: number;
  categoryId: number;
  stepId: number;
  stepSlug: string;
  amountId: number | null;
  zoneId: string | null;
  language: string;
  type: "challenge" | "placeholder";
  is_admin: boolean;
}

export type LoadMatrixDataResult =
  | { success: false; message: string }
  | {
      success: true;
      columnHeaders: ColumnHeader[];
      rowHeaders: RowHeader[];
      matrixData: StaticMatrixCell[][];
      isEmptyMatrix: boolean;
      matrixExtraData: ChallengeMatrixExtraData & { assetclass_affiliate_link: ChallengeAffiliateLink };
      isPublished: boolean;
      isPlaceholder: boolean;
    };

export async function loadMatrixData(params: LoadMatrixDataParams): Promise<LoadMatrixDataResult> {
  try {
    return await fetchMatrix(params);
  } catch (error) {
    log.error("Failed to load challenge matrix", { error });
    return { success: false, message: "Failed to load matrix data" };
  }
}

async function fetchMatrix({
  brokerId, categoryId, stepId, stepSlug, amountId, zoneId, language, type, is_admin,
}: LoadMatrixDataParams): Promise<LoadMatrixDataResult> {
  const headerParams = new URLSearchParams({ language, col_group: stepSlug, row_group: "challenge" });
  const headersUrl = `/challenges/matrix/headers?${headerParams}`;

  const params = new URLSearchParams({
    category_id: categoryId.toString(),
    step_id: stepId.toString(),
    language,
    ...(amountId ? { amount_id: amountId.toString() } : {}),
    ...(zoneId !== null && zoneId !== undefined
      ? { zone_id: zoneId.toString() }
      : {}),
  });

  const challengeUrl =
    type === "placeholder"
      ? "/challenges/placeholders"
      : `/challenges/${brokerId}`;

  // Fetch headers and challenge data in parallel
  const [headersResponse, challengeResponse] = await Promise.all([
    apiClient<MatrixHeaders>(
      headersUrl,
      UseTokenAuth.Yes,
      {
        method: "GET", cache: "no-store",
      },
      ErrorMode.Return,
    ),
    apiClient<ChalengeData & ChallengePlaceholders>(
      `${challengeUrl}?${params.toString()}`,
      UseTokenAuth.Yes,
      {
        method: "GET", cache: "no-store",
      },
    ),
  ]);

  if (!headersResponse.success || !headersResponse.data || !challengeResponse.success || !challengeResponse.data) {
    const message = headersResponse.message || challengeResponse.message;
    return { success: false, message: process.env.NODE_ENV !== "production" && message ? message : "Failed to load matrix data" };
  }

  const headers = headersResponse.data;
  if (!Array.isArray(headers.columnHeaders) || !Array.isArray(headers.rowHeaders)) throw new Error("Invalid matrix headers");
  const columnHeaders = sortHeaders(headers.columnHeaders);
  const rowHeaders = sortHeaders(headers.rowHeaders);
  const {
    matrix: initialData,
    is_published,
    affiliate_master_link,
    affiliate_link,
    assetclass_affiliate_link,
    evaluation_cost_discount,
    matrix_placeholders_array,
    affiliate_master_link_placeholder,
    affiliate_link_placeholder,
    evaluation_cost_discount_placeholder,
  } = challengeResponse.data;

  const isPlaceholder = type === "placeholder";
  const publicEditing = is_admin && !isPlaceholder;
  function linkData(link: ChallengeAffiliateLink | null | undefined, placeholder: string | null = null) {
    const copy = publicEditing && isValueEmpty(link?.public_url) && !isValueEmpty(link?.url);
    return {
      ...link, placeholder, url: link?.url ?? "", public_url: link?.public_url ?? null,
      previous_url: link?.previous_url ?? null, name: link?.name ?? "", is_updated_entry: link?.is_updated_entry ?? false,
      ...(copy && link && { public_url: link.url, has_copied_public_value: true }),
    };
  }
  const discount = evaluation_cost_discount;
  const copyDiscount = publicEditing && isValueEmpty(discount?.public_value) && !isValueEmpty(discount?.value);
  const matrixExtraData = {
    affiliate_link: linkData(affiliate_link, affiliate_link_placeholder),
    assetclass_affiliate_link: linkData(assetclass_affiliate_link),
    affiliate_master_link: linkData(affiliate_master_link, affiliate_master_link_placeholder),
    evaluation_cost_discount: { ...discount, placeholder: evaluation_cost_discount_placeholder,
      ...(copyDiscount && { public_value: discount.value, has_copied_public_value: true }) },
  };

  let matrixData: StaticMatrixCell[][];
  if (initialData != null && !Array.isArray(initialData)) throw new Error("Invalid matrix rows");
  let isEmptyMatrix: boolean;

  if (initialData?.length) {
    if (type === "challenge") {
      matrixData = initialData.map((row) =>
        row.map((cell) => {
          const hasPublicValue = !isValueEmpty(cell.public_value);
          const hasValue = !isValueEmpty(cell.value);

          const copy = is_admin && !hasPublicValue && hasValue;

          return {
            ...cell,
            ...(copy && { public_value: cell.value, has_copied_public_value: true }),
            placeholder:
              matrix_placeholders_array?.[
                `${cell.row_slug}-${cell.col_slug}`
              ] ?? null,
          };
        }),
      );
      isEmptyMatrix = false;
    } else {
      matrixData = initialData;
      isEmptyMatrix = false;
    }
  } else {
    matrixData = createEmptyMatrix({
      rowHeaders,
      columnHeaders,
      type,
      matrixPlaceholdersArray: matrix_placeholders_array,
    });
    isEmptyMatrix = true;
  }

  return {
    success: true,
    columnHeaders,
    rowHeaders,
    matrixData,
    isEmptyMatrix,
    matrixExtraData,
    isPublished: is_published,
    isPlaceholder,
  };
}
