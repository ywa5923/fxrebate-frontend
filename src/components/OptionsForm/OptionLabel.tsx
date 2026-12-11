"use client";

import { useState } from "react";
import Image from "next/image";
import type { Option } from "@/types/Option";
import { Flag } from "@/components/Flag";
import { FiatCurrencyIcon } from "@/components/FiatCurrencyIcon";
import { CryptoCurrencyIcon } from "@/components/CryptoCurrencyIcon";
import { FundingMethodIcon } from "@/components/FundingMethodIcon";
import { getCountryCode } from "@/lib/getCountryCode";
import { getCryptoCurrencyCode } from "@/lib/getCryptoCurrencyCode";

type MetaOption = NonNullable<Option["meta_data"]>[number];

const R2_ORIGIN =
  "https://pub-3cbdb33cc7ba41f996c3316b5dd20bbc.r2.dev";

function getIconUrl(iconUrl?: string | null): string | null {
  if (!iconUrl) return null;

  try {
    const url = new URL(iconUrl);
    return url.origin === R2_ORIGIN ? url.href : null;
  } catch {
    return null;
  }
}

function getLibraryIcon(formType: string, value: string) {
  switch (formType) {
    case "country_single_select":
    case "country_multiple_select":
      return <Flag country={getCountryCode(value)} className="rounded-sm" />;

    case "fiat_currency_single_select":
    case "fiat_currency_multiple_select":
      return <FiatCurrencyIcon currency={value} />;

    case "crypto_currency_single_select":
    case "crypto_currency_multiple_select":
      return (
        <CryptoCurrencyIcon currency={getCryptoCurrencyCode(value)} />
      );

    case "funding_method_single_select":
    case "funding_method_multiple_select":
      return <FundingMethodIcon method={value} />;

    default:
      return null;
  }
}

export function OptionLabel({
  item,
  formType,
}: {
  item: MetaOption;
  formType: Option["form_type"];
}) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const iconUrl = getIconUrl(item.icon_url);
  //set funding methods icp
  const isFundingMethod = formType.startsWith("funding_method_");

  return (
    <span className="inline-flex min-w-0 items-center gap-2">
      {iconUrl && failedUrl !== iconUrl ? (
        <Image
          src={iconUrl}
          alt=""
          width={isFundingMethod ? 72 : 20}
          height={isFundingMethod ? 28 : 20}
          unoptimized
          className={
            isFundingMethod
              ? "h-7 w-[4.5rem] shrink-0 object-contain"
              : "size-5 shrink-0 object-contain"
          }
          onError={() => setFailedUrl(iconUrl)}
        />
      ) : (
        getLibraryIcon(formType, item.value)
      )}
      <span>{item.label}</span>
    </span>
  );
}
