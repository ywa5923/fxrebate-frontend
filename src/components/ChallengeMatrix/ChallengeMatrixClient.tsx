"use client";

import { type CSSProperties, useContext, useLayoutEffect, useRef, useState, useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { CircleHelp, CopyIcon, Save } from "lucide-react";
import PublishToggle from "@/components/ChallengeMatrix/PublishToggle";

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import CopyBtn from "@/components/ChallengeMatrix/CopyBtn";
import { PreviousValues } from "@/components/ChallengeMatrix/PreviousValues";
import type { RowHeader, StaticMatrixCell } from "./types";
import type { ChallengeMatrixExtraData } from "@/types";
import type { MatrixEditorParams } from "./ChallengeMatrixServer";
import type { LoadMatrixDataResult } from "./loadMatrixData";
import { MatrixEditorGuard } from "./MatrixEditorGuard";
import { saveMatrixAction, cloneMatrixAction, publishMatrixAction } from "./matrix-actions";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { isValidUrl } from "@/lib/isValidUrl";
import { formatAmount } from "./formatAmount";
import { getColumnGroups, indexCells, updateGroup, type ColumnGroup } from "./columnSpans";

type Snapshot = Extract<LoadMatrixDataResult, { success: true }>;
type Operation = "save" | "clone" | "publish";

export default function ChallengeMatrixClient({
  brokerId, categoryId, stepId, stepSlug, amountId, amountNumber, amountCurrency,
  type, is_admin, can_edit, language, initial,
}: MatrixEditorParams & { initial: Snapshot }) {
  // A clean editor renders server props directly. A dirty editor owns its snapshot until save.
  const [draft, setDraft] = useState<Snapshot | null>(null);
  const { columnHeaders, rowHeaders, matrixData, matrixExtraData, isPublished, isEmptyMatrix, isPlaceholder } = draft ?? initial;
  const hasChanges = draft !== null;
  const setMatrixData = (update: (prev: StaticMatrixCell[][]) => StaticMatrixCell[][]) =>
    setDraft(prev => ({ ...(prev ?? initial), matrixData: update((prev ?? initial).matrixData) }));
  const setMatrixExtraData = (update: (prev: ChallengeMatrixExtraData) => ChallengeMatrixExtraData) =>
    setDraft(prev => ({ ...(prev ?? initial), matrixExtraData: update((prev ?? initial).matrixExtraData) }));

  const router = useRouter();
  const [refreshing, startRefresh] = useTransition();
  const [operation, setOperation] = useState<Operation | null>(null);
  const lock = useRef(false);
  const mounted = useRef(false);
  const busy = refreshing || operation !== null;
  const guard = useContext(MatrixEditorGuard);
  useLayoutEffect(() => {
    mounted.current = true;
    if (guard) guard.current = () => busy || lock.current ? "busy" : hasChanges ? "dirty" : "ready";
    return () => {
      mounted.current = false;
      if (guard) guard.current = null;
    };
  }, [guard, busy, hasChanges]);
  const publicEditing = type === "challenge" && is_admin;
  const saving = operation === "save";
  const [copiedCells, setCopiedCells] = useState<Set<string>>(new Set());

  // URL validation for the affiliate link inputs (checked on save)
  const [linkErrors, setLinkErrors] = useState({
    affiliate_link: false,
    affiliate_master_link: false,
  });
  const [showLinkErrorDialog, setShowLinkErrorDialog] = useState(false);

  async function mutate(kind: Operation, run: () => Promise<{ success: boolean; message?: string }>, message: string) {
    if (!can_edit || busy || lock.current || (kind !== "save" && hasChanges)) return;
    lock.current = true;
    setOperation(kind);
    try {
      const result = await run();
      if (!mounted.current) return;
      if (!result.success) {
        toast.error(result.message ?? "Matrix update failed");
        return;
      }
      toast.success(message);
      startRefresh(() => {
        setDraft(null);
        setCopiedCells(new Set());
        router.refresh();
      });
    } catch {
      if (mounted.current) toast.error("Network error while updating matrix");
    } finally {
      lock.current = false;
      if (mounted.current) setOperation(null);
    }
  }

  function togglePublish(published: boolean) {
    if (!is_admin || !brokerId || !amountId || type !== "challenge") return;
    if (isEmptyMatrix) {
      toast.error("Please save the table data first before changing the visibility.");
      return;
    }
    return mutate("publish", () => publishMatrixAction(brokerId, {
      category_id: categoryId, step_id: stepId, amount_id: amountId, is_published: published,
    }), published ? "Table is now live" : "Table reverted to draft");
  }

  function handleCloneMatrixForAllAmounts() {
    if (!brokerId || !amountId || type !== "challenge") return;
    return mutate("clone", () => cloneMatrixAction(brokerId, {
      category_id: categoryId, step_id: stepId, amount_id: amountId,
    }), "Matrix cloned successfully");
  }

  const isValueEmpty = (value: string | null | undefined): boolean => {
    if (value == null) return true;
    return String(value).trim() === "";
  };

  function renderCellGroup(row: RowHeader, { columns, entries }: ColumnGroup) {
    const groupKey = JSON.stringify([row.slug, columns[0].slug]);
    if (!entries.length) {
      return <div key={groupKey} className="p-2 min-h-[4rem] text-sm text-gray-400">No data</div>;
    }
    const cells = entries.map(entry => entry.cell);
    const field = publicEditing ? "public_value" : "value";
    const mixed = cells.some(cell => (cell[field] ?? "") !== (cells[0][field] ?? ""));
    const rawValue = mixed ? "" : cells[0][field] ?? "";
    const isPercentage = row.is_percentage;
    const label = [row.name, ...columns.map(column => column.name)].join(" / ");
    const showCopy = publicEditing && (copiedCells.has(groupKey) ||
      cells.some(cell => cell.is_updated_entry || cell.has_copied_public_value));
    const showHints = !isPlaceholder && cells.some(cell => cell.placeholder !== cells[0].placeholder);
    const placeholderText = isPlaceholder ? "Enter placeholder value" : cells[0].placeholder ?? "Enter text";

    function edit(value: string) {
      setMatrixData(prev => updateGroup(prev, entries, cell => publicEditing
        ? { ...cell, public_value: value, is_updated_entry: false }
        : { ...cell, value }));
    }

    function copyBrokerValues() {
      setMatrixData(prev => updateGroup(prev, entries, cell => isValueEmpty(cell.value)
        ? cell : { ...cell, public_value: cell.value, is_updated_entry: false }));
      setCopiedCells(prev => new Set(prev).add(groupKey));
    }

    let calculatedAmount: number | null = null;

    if (isPercentage && String(rawValue).trim()) {
      const numericValue = Number(rawValue);
      if (Number.isFinite(numericValue)) {
        calculatedAmount = (numericValue * amountNumber) / 100;
      }
    }

    return (
      <div
        key={groupKey}
        style={{ gridColumn: `span ${cells.length}` }}
        className="p-2 min-h-[4rem] flex min-w-0 flex-col gap-1"
      >
        <div className="flex items-center gap-2">
          <div className="relative flex-1 min-w-0">
            <Input
              aria-label={label}
              value={rawValue}
              onChange={event => edit(event.target.value)}
              placeholder={mixed ? "Multiple values" : showHints ? "Enter text" : placeholderText}
              className={cn(
                "flex-1 h-full min-h-[2.5rem] min-w-0",
                isPercentage && "pr-14",
              )}
            />
            {isPercentage && type === "challenge" && (
              <span className="pointer-events-none absolute right-2 top-1/2 inline-flex h-7 min-w-7 -translate-y-1/2 items-center justify-center rounded-md bg-white px-2 text-xs font-semibold leading-none text-emerald-700 shadow-sm dark:bg-white dark:text-emerald-800">
                %
              </span>
            )}
          </div>
          {isPercentage && type === "challenge" && calculatedAmount !== null && (
            <span className="inline-flex items-center rounded-md bg-white px-2 py-1 text-xs font-semibold tabular-nums text-emerald-800 whitespace-nowrap shadow-sm dark:bg-white dark:text-emerald-800">
              {formatAmount(String(calculatedAmount), amountCurrency, language)}
            </span>
          )}
          {showCopy && cells.some(cell => !isValueEmpty(cell.value)) && (
            <CopyBtn
              isGreen={copiedCells.has(groupKey) || cells.every(cell => !!cell.has_copied_public_value)}
              onClick={copyBrokerValues}
            />
          )}
        </div>
        {mixed && (
          <div className="text-xs text-gray-600 dark:text-gray-300">
            <p>Different values: {cells.map((cell, index) =>
              `${columns[index].name}: ${cell[field] || "Empty"}`).join(" · ")}</p>
            <button type="button" className="underline" onClick={() => edit("")}>
              Clear all values in this field
            </button>
          </div>
        )}
        {showHints && !rawValue && (
          <p className="text-xs text-gray-500">
            {cells.map((cell, index) => cell.placeholder && `${columns[index].name}: ${cell.placeholder}`)
              .filter(Boolean).join(" · ")}
          </p>
        )}
        {publicEditing && cells.map((cell, index) => (
          <div key={cell.col_slug} className="flex flex-col gap-1 text-xs text-gray-500 dark:text-gray-400">
            <div className={cn("min-h-[1rem]", cell.is_updated_entry && "text-red-500 dark:text-red-400")}>
              {cells.length > 1 && `${columns[index].name} · `}Broker Value: {cell.value}
            </div>
            <PreviousValues label="Previous Value" previousValue={cell.previous_value ?? null} />
            <PreviousValues label="Previous Public Value" previousValue={cell.previous_public_value ?? null} />
          </div>
        ))}
      </div>
    );
  }

  const handleSave = async () => {
    if (!can_edit || busy) return;
    const affiliateLink = publicEditing ? matrixExtraData.affiliate_link.public_url : matrixExtraData.affiliate_link.url;
    const masterLink = publicEditing ? matrixExtraData.affiliate_master_link.public_url : matrixExtraData.affiliate_master_link.url;
    if (type === "challenge") {
      const errors = {
        affiliate_link: Boolean(affiliateLink?.trim()) && !isValidUrl(affiliateLink!),
        affiliate_master_link: Boolean(masterLink?.trim()) && !isValidUrl(masterLink!),
      };
      setLinkErrors(errors);
      if (errors.affiliate_link || errors.affiliate_master_link) {
        setShowLinkErrorDialog(true);
        return;
      }
    }
    const payload = {
      category_id: categoryId, step_id: stepId, step_slug: stepSlug, broker_id: brokerId ?? null,
      is_placeholder: isPlaceholder, matrix: matrixData,
      ...(type === "challenge" && amountId !== null && { amount_id: amountId }),
      affiliate_link: affiliateLink, affiliate_master_link: masterLink,
      evaluation_cost_discount: publicEditing
        ? matrixExtraData.evaluation_cost_discount.public_value
        : matrixExtraData.evaluation_cost_discount.value,
    };
    await mutate("save", () => saveMatrixAction(payload), "Matrix data saved successfully");
  };

  // Show empty state if no headers
  const matrixContainerClassName =
    "relative w-full max-w-full min-w-0 px-2 sm:px-4";

  if (columnHeaders.length === 0 || rowHeaders.length === 0) {
    return (
      <div className={matrixContainerClassName}>
        <div className="mx-auto w-full max-w-[1800px]">
        <Card className="relative">
          <CardContent className="p-3 sm:p-4 lg:p-6">

              <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                No matrix data available
              </div>
          </CardContent>
        </Card>
        </div>
      </div>
    );
  }

  const cellsByRow = indexCells(matrixData);
  const matrixColumnCount = Math.max(columnHeaders.length, 1);
  const matrixGridTemplateColumns = `minmax(160px, 220px) repeat(${matrixColumnCount}, minmax(140px, 1fr))`;
  const matrixMobileGridTemplateColumns = `200px repeat(${matrixColumnCount}, minmax(220px, 1fr))`;
  const matrixMobileMinWidth = `${200 + matrixColumnCount * 220 + matrixColumnCount * 8}px`;

  return (
    <div className={matrixContainerClassName}>
      <div className="mx-auto w-full max-w-[1800px]">
      <div className={cn("mb-4 flex flex-wrap items-center gap-3",is_admin && "justify-between",!is_admin && "justify-end")}>
        {/* Public / Draft toggle (hidden in placeholder mode) */}
        {isPublished !== null && type !== "placeholder" && is_admin && (
          <PublishToggle
            isPublished={isPublished}
            onToggle={togglePublish}
            disabled={busy || !can_edit || hasChanges}
          />
        )}

        <div className="flex items-center gap-2 justify-end">
          {type === "challenge" && (
          <AlertDialog>
            <Tooltip>
              <TooltipTrigger asChild>
                <AlertDialogTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-9 w-29 text-gray-600 dark:text-gray-300"
                    disabled={busy || !can_edit || hasChanges}
                    aria-label="Clone table for all amounts"
                  >
                    <CopyIcon className="h-4 w-4" />{operation === "clone" ? "Cloning..." : "Clone table"}
                  </Button>
                </AlertDialogTrigger>
              </TooltipTrigger>
              <TooltipContent side="bottom" sideOffset={6}>
                Copy this table to every amount in the selected step and
                category.
              </TooltipContent>
            </Tooltip>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>
                  Clone table for all amounts?
                </AlertDialogTitle>
                <AlertDialogDescription>
                  This will overwrite the existing table data for all amounts in
                  the current step and category.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction
                  onClick={handleCloneMatrixForAllAmounts}
                  className="bg-green-100 hover:bg-green-200 text-green-800 border border-green-200"
                >
                  Clone
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
          )}
          {/* Save button */}
          <Button
            disabled={
              !can_edit || busy || (!is_admin && (!stepSlug || !hasChanges))
            }
            onClick={handleSave}
            variant="outline"
            size="default"
            className="h-9 bg-green-100 hover:bg-green-200 text-green-800 border-green-200 disabled:opacity-50"
          >
            <Save className="h-4 w-4 mr-2" />
            {!can_edit
              ? "View Only"
              : saving
                ? "Saving..."
                : "Save Table"}
          </Button>
        </div>
      </div>
      {/* Invalid affiliate link dialog (shown on save) */}
      <AlertDialog
        open={showLinkErrorDialog}
        onOpenChange={setShowLinkErrorDialog}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Invalid link</AlertDialogTitle>
            <AlertDialogDescription>
              {linkErrors.affiliate_link && linkErrors.affiliate_master_link
                ? "The Affiliate Link and the Master Affiliate Link are not valid URLs."
                : linkErrors.affiliate_link
                ? "The Affiliate Link is not a valid URL."
                : "The Master Affiliate Link is not a valid URL."}{" "}
              Please enter a full URL starting with http:// or https://.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogAction className="bg-green-100 hover:bg-green-200 text-green-800 border border-green-200">
              OK
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
      <fieldset disabled={!can_edit || busy} className="min-w-0">
      <Card className="relative max-w-full overflow-hidden">
        <CardContent className="p-0 sm:p-4 lg:p-6">
          <div className="w-full max-w-full overflow-x-auto">
            <div
              className="flex w-full min-w-[var(--matrix-mobile-min-width)] flex-col gap-2 min-[1400px]:min-w-0"
              style={
                {
                  "--matrix-mobile-min-width": matrixMobileMinWidth,
                  "--matrix-grid-template": matrixGridTemplateColumns,
                  "--matrix-grid-template-mobile":
                    matrixMobileGridTemplateColumns,
                } as CSSProperties
              }
            >
              <div
                className="grid w-full grid-cols-[var(--matrix-grid-template-mobile)] gap-2 min-[1400px]:grid-cols-[var(--matrix-grid-template)]"
              >
            <div className="font-semibold text-gray-700 dark:text-gray-300 px-2 py-2 border-b border-gray-200 dark:border-gray-700 min-h-[2.5rem] flex items-center min-w-0">
              Row / Column
            </div>
            {columnHeaders.length > 0 &&
              columnHeaders.map((header, index) => (
                <div
                  key={index}
                  className="font-semibold text-gray-700 dark:text-gray-300 px-2 py-2 border-b border-gray-200 dark:border-gray-700 text-center min-h-[2.5rem] flex items-center justify-center min-w-0 break-words"
                >
                  {header.name}
                </div>
              ))}
              </div>
            {rowHeaders.length > 0 &&
              rowHeaders.map(rowHeader => {
                //some rows headears are not visible to the broker, so we don't render them
                if (!is_admin && !rowHeader.broker_can_see) {
                  return null;
                }
                return (
                  <div
                    key={rowHeader.slug}
                    className="grid w-full grid-cols-[var(--matrix-grid-template-mobile)] gap-2 min-[1400px]:grid-cols-[var(--matrix-grid-template)]"
                  >
                    <div className="font-medium text-gray-600 dark:text-gray-400 px-2 py-2 border-r border-gray-200 dark:border-gray-700 min-h-[4rem] flex items-center min-w-0">
                      <span className="inline-flex items-center gap-1 min-w-0">
                        <span className="break-words">{rowHeader.name}</span>
                        {rowHeader.description && (
                          <Tooltip>
                            <TooltipTrigger asChild>
                              <button
                                type="button"
                                className="inline-flex shrink-0 items-center text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                                aria-label={`${rowHeader.name} info`}
                              >
                                <CircleHelp className="h-4 w-4" />
                              </button>
                            </TooltipTrigger>
                            <TooltipContent
                              side="top"
                              sideOffset={6}
                              className="text-sm px-3.5 py-2"
                            >
                              {rowHeader.description}
                            </TooltipContent>
                          </Tooltip>
                        )}
                        {is_admin && !rowHeader.broker_can_see && (
                          <span className="shrink-0 text-xs font-bold text-green-500">
                            (Admin only)
                          </span>
                        )}
                      </span>
                    </div>
                    {getColumnGroups(rowHeader, columnHeaders, cellsByRow.get(rowHeader.slug))
                      .map(group => renderCellGroup(rowHeader, group))}
                  </div>
                );
              })}
            {/* Affiliate link row (separate from matrix data) */}
            {(type === "challenge" || type === "placeholder") && (
              <>
                <div
                  className="grid w-full grid-cols-[var(--matrix-grid-template-mobile)] gap-2 min-[1400px]:grid-cols-[var(--matrix-grid-template)]"
                >
                <div className="font-medium text-gray-600 dark:text-gray-400 px-2 py-2 border-r border-gray-200 dark:border-gray-700 min-h-[4rem] flex items-center min-w-0 break-words">
                  Evaluation Cost Discount
                </div>
                <div
                  className="p-2 min-h-[4rem] flex flex-col min-w-0"
                  style={{
                    gridColumn: `span ${matrixColumnCount} / span ${matrixColumnCount}`,
                  }}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      {/*If is_admin=true and if publi_value is empty,then the value is copy in public value when the matrix extradata is set at the begining*/}
                      <Input
                        value={
                          publicEditing
                            ? matrixExtraData?.evaluation_cost_discount
                                ?.public_value ?? ""
                            : matrixExtraData?.evaluation_cost_discount
                                ?.value ?? ""
                        }
                        placeholder={
                          matrixExtraData?.evaluation_cost_discount
                            ?.placeholder ?? "Enter evaluation cost discount"
                        }
                        onChange={(e) => {
                          const value = e.currentTarget.value;

                          setMatrixExtraData((prev) => ({
                            ...prev,
                            evaluation_cost_discount: {
                              ...prev.evaluation_cost_discount,
                              [publicEditing
                                ? "public_value"
                                : "value"]: value,
                              is_updated_entry: 0,
                            },
                          }));
                        }}
                        className="flex-1 min-w-0"
                      />
                      {/*If is_admin=true show button to copy evaluation cost discount's broker value to public value*/}
                      {is_admin &&
                        type === "challenge" &&
                        (!!matrixExtraData?.evaluation_cost_discount
                          ?.is_updated_entry ||
                          matrixExtraData?.evaluation_cost_discount
                            ?.has_copied_public_value) && (
                          <CopyBtn
                            isGreen={
                              !!matrixExtraData?.evaluation_cost_discount
                                ?.has_copied_public_value
                            }
                            onClick={() => {
                              if (!matrixExtraData?.evaluation_cost_discount?.value) return;
                              setMatrixExtraData((prev) => ({
                                  ...prev,
                                  evaluation_cost_discount: {
                                    ...prev.evaluation_cost_discount,
                                    public_value:
                                      prev.evaluation_cost_discount.value,
                                    has_copied_public_value: true,
                                  },
                                }));
                            }}
                          />
                        )}
                    </div>
                    {publicEditing && (
                      <div
                        className={cn("text-xs space-y-1", {
                          "text-red-500 dark:text-red-400":
                            matrixExtraData?.evaluation_cost_discount
                              ?.is_updated_entry,
                          "text-gray-500 dark:text-gray-400": !matrixExtraData
                            ?.evaluation_cost_discount?.is_updated_entry,
                        })}
                      >
                        <div>
                          Broker Value:{" "}
                          {matrixExtraData?.evaluation_cost_discount?.value ??
                            ""}
                        </div>
                        {!isValueEmpty(matrixExtraData?.evaluation_cost_discount?.previous_value) && (

                          <PreviousValues
                            label="Previous Value"
                            previousValue={matrixExtraData?.evaluation_cost_discount?.previous_value ?? ""
                            }
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
                </div>

                <div
                  className="grid w-full grid-cols-[var(--matrix-grid-template-mobile)] gap-2 min-[1400px]:grid-cols-[var(--matrix-grid-template)]"
                >
                <div className="font-medium text-gray-600 dark:text-gray-400 px-2 py-2 border-r border-gray-200 dark:border-gray-700 min-h-[4rem] flex items-center min-w-0 break-words">
                  Affiliate Link
                </div>
                <div
                  className="p-2  min-h-[4rem] flex flex-col min-w-0"
                  style={{
                    gridColumn: `span ${matrixColumnCount} / span ${matrixColumnCount}`,
                  }}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Input
                        value={
                          publicEditing
                            ? matrixExtraData?.affiliate_link?.public_url ?? ""
                            : matrixExtraData?.affiliate_link?.url ?? ""
                        }
                        placeholder={
                          matrixExtraData?.affiliate_link?.placeholder ??
                          "Enter affiliate link"
                        }
                        onChange={(e) => {
                          const value = e.currentTarget.value;

                          setLinkErrors((prev) => ({
                            ...prev,
                            affiliate_link: false,
                          }));
                          setMatrixExtraData((prev) => ({
                            ...prev,
                            affiliate_link: {
                              ...prev.affiliate_link,
                              [publicEditing
                                ? "public_url"
                                : "url"]: value,
                              is_updated_entry: 0,
                            },
                          }));
                        }}
                        className={cn(
                          "flex-1 min-w-0",
                          linkErrors.affiliate_link && "border-red-500",
                        )}
                      />

                      {/*If admin show button to copy affiliate link's url to public url*/}
                      {is_admin &&
                        type === "challenge" &&
                        (!!matrixExtraData?.affiliate_link?.is_updated_entry ||
                          matrixExtraData?.affiliate_link
                            ?.has_copied_public_value) && (
                          <CopyBtn
                            isGreen={
                              !!matrixExtraData?.affiliate_link
                                ?.has_copied_public_value
                            }
                            onClick={() => {
                              if (!matrixExtraData?.affiliate_link.url) return;
                              setMatrixExtraData((prev) => ({
                                  ...prev,
                                  affiliate_link: {
                                    ...prev.affiliate_link,
                                    public_url: prev.affiliate_link.url,
                                    has_copied_public_value: true,
                                  },
                                }));
                            }}
                          />
                        )}
                    </div>
                    {publicEditing && (
                      <div
                        className={cn("text-xs space-y-1", {
                          "text-red-500 dark:text-red-400":
                            matrixExtraData?.affiliate_link?.is_updated_entry,
                          "text-gray-500 dark:text-gray-400": !matrixExtraData
                            ?.affiliate_link?.is_updated_entry,
                        })}
                      >
                        <div>
                          Broker Value:{" "}
                          {matrixExtraData?.affiliate_link?.url ?? ""}
                        </div>
                        {!isValueEmpty(matrixExtraData?.affiliate_link?.previous_url) && (
                          <PreviousValues
                            label="Previous Value"
                            previousValue={matrixExtraData?.affiliate_link?.previous_url ?? ""}
                          />
                        )}
                      </div>
                    )}
                  </div>
                </div>
                </div>
                <div
                  className="grid w-full grid-cols-[var(--matrix-grid-template-mobile)] gap-2 min-[1400px]:grid-cols-[var(--matrix-grid-template)]"
                >
                <div className="font-medium text-gray-600 dark:text-gray-400 px-2 py-2 border-r border-gray-200 dark:border-gray-700 min-h-[4rem] flex items-center gap-2 min-w-0">
                  <span className="min-w-0 break-words">Master Affiliate Link</span>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <span className="text-xs cursor-help text-green-800 dark:text-gray-400">
                        (info)
                      </span>
                    </TooltipTrigger>
                    <TooltipContent
                      side="top"
                      sideOffset={6}
                      className="text-sm px-3.5 py-2"
                    >
                      This master affiliate link applies to all challenges
                    </TooltipContent>
                  </Tooltip>
                </div>
                <div
                  className="p-2  min-h-[4rem] flex flex-col min-w-0"
                  style={{
                    gridColumn: `span ${matrixColumnCount} / span ${matrixColumnCount}`,
                  }}
                >
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2">
                      <Input
                        value={
                          publicEditing
                            ? matrixExtraData?.affiliate_master_link
                                ?.public_url ?? ""
                            : matrixExtraData?.affiliate_master_link?.url ?? ""
                        }
                        placeholder={
                          matrixExtraData?.affiliate_master_link?.placeholder ??
                          "Enter affiliate link"
                        }
                        onChange={(e) => {
                          const value = e.currentTarget.value;

                          setLinkErrors((prev) => ({
                            ...prev,
                            affiliate_master_link: false,
                          }));
                          setMatrixExtraData((prev) => ({
                            ...prev,
                            affiliate_master_link: {
                              ...prev.affiliate_master_link,
                              [publicEditing
                                ? "public_url"
                                : "url"]: value,
                              is_updated_entry: 0,
                            },
                          }));
                        }}
                        className={cn(
                          "flex-1 min-w-0",
                          linkErrors.affiliate_master_link && "border-red-500",
                        )}
                      />
                      {/*If admin show button to copy master affiliate link's url to public url*/}
                      {is_admin &&
                        type === "challenge" &&
                        (!!matrixExtraData?.affiliate_master_link
                          ?.is_updated_entry ||
                          matrixExtraData?.affiliate_master_link
                            ?.has_copied_public_value) && (
                          <CopyBtn
                            isGreen={
                              !!matrixExtraData?.affiliate_master_link
                                ?.has_copied_public_value
                            }
                            onClick={() => {
                              if (!matrixExtraData?.affiliate_master_link?.url) return;
                              setMatrixExtraData((prev) => ({
                                  ...prev,
                                  affiliate_master_link: {
                                    ...prev.affiliate_master_link,
                                    public_url: prev.affiliate_master_link.url,
                                    has_copied_public_value: true,
                                  },
                                }));
                            }}
                          />
                        )}
                    </div>

                    {publicEditing && (
                      <div
                        className={cn("text-xs space-y-1", {
                          "text-red-500 dark:text-red-400":
                            matrixExtraData?.affiliate_master_link
                              ?.is_updated_entry,
                          "text-gray-500 dark:text-gray-400": !matrixExtraData
                            ?.affiliate_master_link?.is_updated_entry,
                        })}
                      >
                        <div>
                          Broker Value:{" "}
                          {matrixExtraData?.affiliate_master_link?.url ?? ""}
                        </div>
                        {!isValueEmpty( matrixExtraData?.affiliate_master_link?.previous_url) && (
                          <PreviousValues
                            label="Previous Value"
                            previousValue={matrixExtraData?.affiliate_master_link
                              ?.previous_url ?? ""}
                          />
                        )}

                      </div>
                    )}
                  </div>
                </div>
                </div>
              </>
            )}
            </div>
          </div>
        </CardContent>
      </Card>
      </fieldset>
      </div>
    </div>
  );
}
