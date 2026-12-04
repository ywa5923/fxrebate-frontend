"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

type ExpandableCellProps = {
  text: string;
  label: string;
};

export default function ExpandableCell({ text, label }: ExpandableCellProps) {
  const [expanded, setExpanded] = useState(false);
  const [overflows, setOverflows] = useState(false);
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = contentRef.current;
    if (!element || expanded) return;

    const observer = new ResizeObserver(() => {
      setOverflows(element.scrollWidth > element.clientWidth);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, [expanded, text]);

  return (
    <div className="w-[220px] max-w-full space-y-1 text-sm text-gray-800 dark:text-gray-200">
      <div
        ref={contentRef}
        className={cn(
          "block",
          expanded ? "whitespace-normal [overflow-wrap:anywhere]" : "truncate",
        )}
      >
        {text}
      </div>
      {(overflows || expanded) && (
        <button
          type="button"
          aria-expanded={expanded}
          onClick={() => setExpanded((current) => !current)}
          className="text-xs font-medium text-[#166344] underline underline-offset-2 hover:no-underline dark:text-green-300"
        >
          {expanded ? "Show less" : "Show more"}
          <span className="sr-only">: {label}</span>
        </button>
      )}
    </div>
  );
}
