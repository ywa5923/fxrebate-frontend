import type { ChallengeCategory } from "@/types";

export type MatrixSearchParams = Record<string, string | string[] | undefined>;

function select<T extends { id: number }>(items: T[], value: MatrixSearchParams[string]) {

  const match = items.find(item => String(item.id) === value);

  return {
    item: match ?? items[0],
    matched: Boolean(match)
  };
}

export function resolveMatrixSelection(categories: ChallengeCategory[], query: MatrixSearchParams, placeholder: boolean) {
  const category = select(categories, query.categoryId);

  const steps = category.item?.steps ?? [];

  const step = select(steps, category.matched ? query.stepId : undefined);

  // Laravel exposes one list of amounts shared by all steps of a category.
  const amounts = step.item && !placeholder ? category.item?.amounts ?? [] : [];

  const amount = select(amounts, step.matched ? query.amountId : undefined);

  return {
    category: category.item,
    step: step.item,
    amount: amount.item
  };
}
