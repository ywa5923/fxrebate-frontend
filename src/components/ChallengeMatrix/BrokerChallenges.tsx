import { Suspense } from "react";
import { notFound } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { ErrorMode, UseTokenAuth } from "@/lib/enums";
import logger from "@/lib/logger";
import type { ChallengeCategory, DefaultChallengeCategoriesData } from "@/types/ChallengeCategory";
import ChallengeMatrixController from "./ChallengeMatrixController";
import ChallengeMatrixServer from "./ChallengeMatrixServer";
import { MATRIX_LANGUAGE } from "./formatAmount";
import { MatrixSkeleton } from "./MatrixLoading";
import { resolveMatrixSelection, type MatrixSearchParams } from "./matrix-selection";

type BrokerChallengesProps = { query: MatrixSearchParams } & (
  | { type: "challenge"; brokerId: number; is_admin: boolean; can_edit: boolean; can_manage: boolean }
  | { type: "placeholder" }
);

export default async function BrokerChallenges(props: BrokerChallengesProps) {
  const { type, query } = props;
  const placeholder = type === "placeholder";
  const brokerId = placeholder ? 0 : props.brokerId;
  const is_admin = placeholder ? false : props.is_admin;
  const can_edit = placeholder || props.can_edit;
  const options = { method: "GET", cache: "no-store" } as const;

  const [defaults, broker] = await Promise.all([
    apiClient<DefaultChallengeCategoriesData>(
      "/challenges/default-categories", UseTokenAuth.Yes, options,
      placeholder ? ErrorMode.Throw : ErrorMode.Return,
    ),
    placeholder ? null : apiClient<ChallengeCategory[]>(
      `/challenges/categories/${brokerId}`, UseTokenAuth.Yes, options, ErrorMode.Return,
    ),
  ]);

  if (!defaults.success || (broker && !broker.success)) {
    logger.child("BrokerChallenges").error("Failed to load challenge categories", {
      context: { brokerId, type, defaults: defaults.message, broker: broker?.message },
    });
    notFound();
  }

  // The broker can add any category from the default catalog that they haven't added yet.
  const defaultCategories = defaults.data?.default_challenge_categories ?? [];

  // The tabs show the default categories in placeholder mode and the broker's own categories in challenge mode.
  const categories = placeholder ? defaultCategories : broker?.data ?? [];

  const { category, step, amount } = resolveMatrixSelection(categories, query, placeholder);
  const matrix = category && step?.slug && (placeholder || amount) ? {
    brokerId,
    categoryId: category.id,
    categorySlug: category.slug,
    stepId: step.id,
    stepSlug: step.slug,
    amountId: amount?.id ?? null,
    amountNumber: Number(amount?.amount ?? 0),
    amountCurrency: amount?.currency ?? "",
    language: MATRIX_LANGUAGE,
    zoneId: null,
    type,
    is_admin,
    can_edit,
  } : null;
  const matrixKey = JSON.stringify(matrix);

  return (
    <ChallengeMatrixController
      key={brokerId}
      brokerId={brokerId}
      type={type}
      categories={categories}
      defaultCategories={placeholder ? undefined : defaultCategories}
      amountCurrencies={placeholder ? undefined : defaults.data?.amount_currencies ?? []}
      selection={{ categoryId: category?.id, stepId: step?.id, amountId: amount?.id }}
      is_admin={is_admin}
      can_edit={can_edit}
      can_manage={placeholder || props.can_manage}
    >
      {matrix ? (
        <Suspense key={matrixKey} fallback={<MatrixSkeleton />}>
          <ChallengeMatrixServer matrix={matrix} matrixKey={matrixKey} />
        </Suspense>
      ) : (
        <p className="text-center text-sm text-yellow-800 dark:text-yellow-200">
          {!step ? "Please select a step" : !step.slug ? "Step configuration incomplete" : "Please select an amount"}
        </p>
      )}
    </ChallengeMatrixController>
  );
}
