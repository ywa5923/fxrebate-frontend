import { cn } from "@/lib/utils";
import type { FTColumnConfig } from "./types";
import ExpandableCell from "./ExpandableCell";

export function formatCellValue(
  columnKey: string,
  value: unknown,
  columnsConfig: Record<string, FTColumnConfig>,
) {
  const columnConfig = columnsConfig[columnKey];

  if (columnConfig?.type === "boolean") {
    const isTrue =
      value === 1 || value === true || value === "1" || value === "true";

    return (
      <div className="text-center">
        <span
          className={cn(
            "inline-flex items-center justify-center w-8 h-8 rounded-full font-semibold text-sm",
            isTrue
              ? "bg-green-100 text-green-800 dark:bg-green-950/50 dark:text-green-300"
              : "bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-400",
          )}
        >
          {isTrue ? "Yes" : "No"}
        </span>
      </div>
    );
  }

  const displayValue = columnConfig?.type === "json" ? JSON.stringify(value) : value;
  const text = displayValue == null ? "" : String(displayValue);

  return (
    <ExpandableCell text={text} label={columnConfig?.label ?? columnKey} />
  );
}
