"use client";

import { useMemo, type ReactNode } from "react";
import { TranslationProvider, useTranslation } from "@/providers/translations";
import type { TranslationContextInfo } from "@/lib/translations";

type Props = {
  translations: Record<string, string>;
  children: ReactNode;
  context?: TranslationContextInfo;
};

const EMPTY_CONTEXT: TranslationContextInfo = {};

export default function PageTranslationProvider({ translations, children, context = EMPTY_CONTEXT }: Props) {
  const { translations: layoutTranslations } = useTranslation();
  const routeMaps = layoutTranslations["route-maps"];
  const value = useMemo(() => ({
    ...translations,
    "route-maps": routeMaps ?? {},
  }), [translations, routeMaps]);

  return <TranslationProvider translations={value} context={context}>{children}</TranslationProvider>;
}
