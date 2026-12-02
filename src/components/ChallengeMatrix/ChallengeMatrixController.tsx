"use client";

import { ChallengeCategory,ChallengeStep,ChallengeAmount} from "@/types";
import { type SyntheticEvent, useRef, useState, useTransition, type ReactNode } from "react";
import { MatrixEditorGuard } from "./MatrixEditorGuard";
import AddTabBtn from "@/components/ChallengeMatrix/AddTabBtn";
import { usePathname, useSearchParams, useRouter } from "next/navigation";
import { apiClient } from "@/lib/api-client";
import { ErrorMode, UseTokenAuth } from "@/lib/enums";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

import CategoriesContainer from "./CategoriesContainer";
import StepsContainer from "./StepsContainer";
import AmountsContainer from "./AmountsContainer";


export interface ChallengeMatrixControllerProps {
  selection: { categoryId?: number; stepId?: number; amountId?: number };
  children: ReactNode;
  categories: ChallengeCategory[];
  defaultCategories?: ChallengeCategory[];
  brokerId?: number ;
  type: "challenge" | "placeholder";
  is_admin: boolean;
  can_edit?: boolean;
  can_manage?: boolean;
  amountCurrencies?: Array<{value:string,label:string}>;
}

type DeleteConfirmation = {
  type: "category" | "step" | "amount";
  id: number;
  name: string;
} | null;

function ChallengeMatrixController({ categories, defaultCategories, brokerId, type, can_manage = true, amountCurrencies, selection: challengeState, children }: ChallengeMatrixControllerProps) {
  const [isEditingHiddenState, setIsEditingHiddenState] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState<DeleteConfirmation>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [pending, startTransition] = useTransition();
  const guard = useRef<(() => "busy" | "dirty" | "ready") | null>(null);
  const router = useRouter();
  const pathname = usePathname();
  const query = useSearchParams();
  const selectedCategory = categories.find(c => c.id === challengeState.categoryId);
  const categoriesNotInBrokerList = defaultCategories?.filter(c => !categories.some(b => b.slug === c.slug)) ?? [];
  function guardTabInteraction(event: SyntheticEvent) {
    if (guard.current?.() === "busy" || isDeleting) {
      event.preventDefault();
      event.stopPropagation();
    }
  }

  function canLeave() {
    const status = guard.current?.();
    return status !== "busy" && (status !== "dirty" || window.confirm("Discard unsaved matrix changes?"));
  }
  function navigate(categoryId?: number, stepId?: number, amountId?: number) {
    if (isDeleting || !canLeave()) return;
    const next = new URLSearchParams(query.toString());
    for (const [key, id] of Object.entries({ categoryId, stepId, amountId: type === "placeholder" ? undefined : amountId })) {
      if (id == null) next.delete(key);
      else next.set(key, String(id));
    }
    startTransition(() => router.replace(pathname + "?" + next.toString(), { scroll: false }));
  }
  function handleCategoryClick(category: ChallengeCategory) {
    if (category.id !== challengeState.categoryId || pending)
      navigate(category.id, category.steps[0]?.id, category.steps.length ? category.amounts[0]?.id : undefined);
  }
  function handleStepClick(step: ChallengeStep) {
    if (step.id !== challengeState.stepId || pending)
      navigate(selectedCategory?.id, step.id, selectedCategory?.amounts[0]?.id);
  }
  function handleAmountClick(amount: ChallengeAmount) {
    if (challengeState.stepId && (amount.id !== challengeState.amountId || pending))
      navigate(selectedCategory?.id, challengeState.stepId, amount.id);
  }

  const openDeleteConfirmation = (type: "category" | "step" | "amount", id: number, name: string) => {
    setDeleteConfirmation({ type, id, name });
  };

  const handleConfirmDelete = async () => {
    if (!deleteConfirmation || !can_manage || !canLeave()) return;
    setIsDeleting(true);

    const { type: deleteType, id } = deleteConfirmation;
    let deleteUrl = "";


    switch (deleteType) {
      case "category":
        deleteUrl = `/challenges/category/${brokerId}?category_id=${id}`;
        break;
      case "step":
        deleteUrl = `/challenges/step/${brokerId}?step_id=${id}`;
        break;
      case "amount":
        deleteUrl = `/challenges/amount/${brokerId}?amount_id=${id}`;
        break;
    }

    try {
      const deleteResponse = await apiClient<unknown>(deleteUrl, UseTokenAuth.Yes, {
        method: "DELETE",
      }, ErrorMode.Return);

      if (deleteResponse.success) {
        toast.success(`${deleteType.charAt(0).toUpperCase() + deleteType.slice(1)} removed successfully`);
        router.refresh();
      } else {
        toast.error(deleteResponse.message);
      }
    } catch {
      toast.error("Failed to remove tab");
    } finally {
      setIsDeleting(false);
      setDeleteConfirmation(null);
    }
  };

  if (!categories.length) {
    return (
      <div className="flex items-center justify-center px-4 py-16">
        <div className="text-gray-500 dark:text-gray-400">No categories
          {type === "challenge" && can_manage && <AddTabBtn tabType="category" categories={categoriesNotInBrokerList} addApiUrl={`/challenges/category/${brokerId}`} />}
        </div>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center px-2 sm:px-4 py-6 sm:py-8">
      <div className="w-full max-w-[1400px]">
        <div onPointerDownCapture={guardTabInteraction} onKeyDownCapture={guardTabInteraction} onClickCapture={guardTabInteraction}>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Challenge Categories
          </h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
            Select a challenge category to get started
          </p>
          {type === "challenge" && can_manage && (
            <div className="mt-3 flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => setIsEditingHiddenState(!isEditingHiddenState)}
              className="inline-flex items-center px-3 py-1.5 text-xs md:text-sm rounded-md border border-sky-600 text-sky-700 bg-sky-50 hover:bg-sky-100 dark:bg-sky-900/20 dark:text-sky-300 dark:border-sky-500 focus:outline-none focus:ring-2 focus:ring-sky-300"
            >
              {isEditingHiddenState ? "Close Edit Mode" : "Edit tabs"}
            </button>

          </div>
          )}
        </div>

        <div className="space-y-4 md:space-y-6">

          {/* STEP 1: Category Tabs */}
          <CategoriesContainer
          categories={categories}
          isEditingHiddenState={isEditingHiddenState}
           handleCategoryClick={handleCategoryClick}
           openDeleteConfirmation={openDeleteConfirmation}
           categoriesNotInBrokerList={categoriesNotInBrokerList}
           brokerId={brokerId ?? 0}
           activeCategoryId={challengeState.categoryId ?? 0} />

          {/* STEP 2: Steps */}
          {selectedCategory && selectedCategory.steps.length > 0 ? (
            <StepsContainer
              steps={selectedCategory.steps}
              isEditingHiddenState={isEditingHiddenState}
              handleStepClick={handleStepClick}
              openDeleteConfirmation={openDeleteConfirmation}
              activeStepId={challengeState.stepId ?? 0}
              brokerId={brokerId ?? 0}
              selectedCategory={selectedCategory}
              categories={categories}
              defaultCategories={defaultCategories ?? []}
            />
          ) : (
            <div className="min-h-[48px] md:min-h-[56px] flex items-center justify-center px-2">
              <div className="flex flex-wrap justify-center items-center gap-2 w-full">
                <span className="text-xs md:text-sm text-gray-500 dark:text-gray-400 text-center">
                  {selectedCategory ? "No steps available" : "Select a category first"}
                </span>
                {isEditingHiddenState && (
                  <span className="inline-flex flex-shrink-0 self-center">
                    <AddTabBtn tabType="step" selectedCategory={selectedCategory} categories={categories} defaultCategories={defaultCategories} addApiUrl={`/challenges/step/${brokerId ?? 0}`} />
                  </span>
                )}
              </div>
            </div>
          )}

          {/* STEP 3: Amounts */}
          {type === "challenge" && (selectedCategory && selectedCategory.amounts.length > 0 ? (
            <AmountsContainer
              amounts={selectedCategory.amounts}
              isEditingHiddenState={isEditingHiddenState}
              handleAmountClick={handleAmountClick}
              openDeleteConfirmation={openDeleteConfirmation}
              activeAmountId={challengeState.amountId ?? 0}
              brokerId={brokerId ?? 0}
              selectedCategory={selectedCategory}
              categories={categories}
              defaultCategories={defaultCategories ?? []}
              amountCurrencies={amountCurrencies}
            />
          ) : (
            <div className="min-h-[40px] md:min-h-[48px] flex items-center justify-center px-2">
              <div className="flex flex-wrap justify-center items-center gap-2 w-full">
                <span className="text-xs md:text-sm text-gray-500 dark:text-gray-400 text-center">
                  {selectedCategory ? "No amounts available" : "Select a category first"}
                </span>
                {isEditingHiddenState && (
                  <span className="inline-flex flex-shrink-0 self-center">
                    <AddTabBtn tabType="amount" selectedCategory={selectedCategory} categories={categories} defaultCategories={defaultCategories ?? []} addApiUrl={`/challenges/amount/${brokerId ?? 0}`} />
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
        </div>

        <div className="mt-4 md:mt-6 min-h-[250px] md:min-h-[300px]" inert={pending || isDeleting} aria-busy={pending}>
            <MatrixEditorGuard.Provider value={guard}>{children}</MatrixEditorGuard.Provider>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmation} onOpenChange={(open) => !open && setDeleteConfirmation(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              You are about to remove the {deleteConfirmation?.type}{" "}
              <span className="font-semibold text-foreground">&quot;{deleteConfirmation?.name}&quot;</span>.
              This action will delete all related tables records.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={isDeleting}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleConfirmDelete}
              disabled={isDeleting}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              {isDeleting ? "Removing..." : "Yes, remove it"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

export default ChallengeMatrixController;
