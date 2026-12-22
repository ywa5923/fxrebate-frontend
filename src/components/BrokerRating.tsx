import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

type Props = {
  value: number;
  text?: string;
  inline?: boolean;
};

export default function BrokerRating({ value, text, inline = false }: Props) {
  const normalizedRating = Math.max(0, Math.min(5, value));

  return (
    <span className={cn(
      "inline-flex",
      inline ? "flex-wrap items-center gap-2" : "flex-col gap-1 whitespace-nowrap",
    )}>
      <span className="inline-flex shrink-0 items-center gap-0.5" role="img" aria-label={`${value} out of 5 stars`}>
        {Array.from({ length: 5 }, (_, index) => {
          const fillPercent = Math.max(0, Math.min(1, normalizedRating - index)) * 100;
          return (
            <span key={index} className="relative size-[15px] shrink-0" aria-hidden="true">
              <Star className="absolute inset-0 size-[15px] fill-transparent stroke-[1.5] text-[#a3a7a5] dark:text-gray-600" />
              {fillPercent > 0 && (
                <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fillPercent}%` }}>
                  <Star className="size-[15px] max-w-none fill-[#f3b73f] stroke-[1.5] text-[#f3b73f]" />
                </span>
              )}
            </span>
          );
        })}
      </span>
      <span className={cn(
        "whitespace-nowrap underline underline-offset-2",
        inline ? "text-sm font-medium max-[480px]:text-[13px]" : "text-xs",
      )}>
        {text ?? value.toFixed(1)}
      </span>
    </span>
  );
}
