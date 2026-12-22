"use client";

import Image from "next/image";
import LocalizedLink from "@/components/LocalizedLink";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTranslation } from "@/providers/translations";

import type { HighestRebateBroker, HighestRebateEntry } from "@/types";
import { brokerGeneralInfoHref, brokerRebateDetailHref } from "./data";

type Props = {
  broker: HighestRebateBroker;
  view: "list" | "card";
  locale: string;
  brokerType: string;
};

export function BrokerIdentity({ broker }: { broker: HighestRebateBroker }) {
  const initials = broker.trading_name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  return (
    <div className="flex items-center gap-4 min-w-0">
      <div className="relative size-10 shrink-0 overflow-hidden rounded-full bg-[#0c110f]/10 dark:bg-white/10">
        {broker.logo ? (
          <Image
            src={broker.logo}
            alt={`${broker.trading_name} logo`}
            fill
            className="object-contain p-0.5"
            sizes="40px"
          />
        ) : (
          <span className="flex size-full items-center justify-center text-xs font-bold text-[#0c110f] dark:text-white">
            {initials || "?"}
          </span>
        )}
      </div>
      <div className="min-w-0">
        <h2 className="text-base font-bold capitalize text-[#0c110f] dark:text-white">
          {broker.trading_name}
        </h2>
      </div>
    </div>
  );
}

export function PaymentMethods({ methods }: { methods: string[] | null }) {
  const { t } = useTranslation();
  const displayedMethods = methods?.filter((method) => method.trim()) ?? [];
  return (
    <div className="flex flex-col gap-1">
      <p className="text-sm font-bold capitalize text-[#0c110f] dark:text-white">
        {t("payment_methods")}
      </p>
      <ul className="flex flex-col gap-1 text-sm text-[#0c110f]/80 dark:text-white/80">
        {(displayedMethods.length > 0 ? displayedMethods : ["—"]).map((method, index) => (
          <li key={`${method}-${index}`} className="flex items-center gap-1">
            <Check className="size-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            <span className="capitalize">{method}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function RatesGrid({
  rebates,
  columns,
}: {
  rebates: HighestRebateEntry[];
  columns: "list" | "card";
}) {
  return (
    <div
      className={cn(
        columns === "list"
          ? "flex flex-wrap gap-2"
          : "grid grid-cols-2 gap-2",
      )}
    >
      {rebates.map((rebate) => (
        <div
          key={rebate.id}
          className={cn(
            "flex flex-col gap-0.5 rounded-md border border-[#0c110f]/8 bg-white px-3 py-2.5 dark:border-white/10 dark:bg-[#0c110f]",
            columns === "list" && "min-w-[140px] flex-1 basis-[140px] sm:max-w-[220px]",
          )}
        >
          <span className="text-sm font-bold capitalize text-[#0c110f]/80 dark:text-white/80">
            {rebate.account_type_name}
          </span>
          <span className="text-sm font-bold text-[#0c110f] dark:text-white">
            {rebate.public_value ?? "—"}
          </span>
        </div>
      ))}
    </div>
  );
}

/** Desktop/mobile grid card from Figma nodes 958:46384 / 958:50959 */
function CardViewLayout({
  broker,
  locale,
  brokerType,
}: {
  broker: HighestRebateBroker;
  locale: string;
  brokerType: string;
}) {
  const { t } = useTranslation();
  const rebateHref = brokerRebateDetailHref(locale, broker, brokerType);
  const detailHref = brokerGeneralInfoHref(locale, broker, brokerType);
  return (
    <article className="flex h-full flex-col gap-8 rounded-lg bg-[#f6f6f6] p-6 dark:bg-[#171f1c]">
      <BrokerIdentity broker={broker} />
      <PaymentMethods methods={broker.payment_options} />
      <RatesGrid rebates={broker.rebates} columns="card" />
      <div className="mt-auto flex items-center gap-2">
        <LocalizedLink
          routeKey={rebateHref}
          className="inline-flex h-10 flex-1 items-center justify-center rounded border border-[#0c110f] bg-[#0c110f] px-4 text-sm font-medium text-white hover:bg-[#0c110f]/90 dark:border-white dark:bg-white dark:text-[#0c110f] dark:hover:bg-gray-200"
        >
          {t("get_rebate")}
        </LocalizedLink>
        <LocalizedLink
          routeKey={detailHref}
          className="inline-flex h-10 shrink-0 items-center justify-center px-2 text-sm font-medium text-[#0c110f] underline-offset-2 hover:underline dark:text-white"
        >
          {t("view_details")}
        </LocalizedLink>
      </div>
    </article>
  );
}

function ListViewLayout({
  broker,
  locale,
  brokerType,
}: {
  broker: HighestRebateBroker;
  locale: string;
  brokerType: string;
}) {
  const { t } = useTranslation();
  const rebateHref = brokerRebateDetailHref(locale, broker, brokerType);
  const detailHref = brokerGeneralInfoHref(locale, broker, brokerType);
  return (
    <article className="rounded-lg border border-[#eaeaea] bg-[#f6f6f6] p-4 md:p-5 dark:border-gray-800 dark:bg-[#171f1c]">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <BrokerIdentity broker={broker} />
        <div className="lg:min-w-[247px]">
          <PaymentMethods methods={broker.payment_options} />
        </div>
        <div className="flex items-center gap-3 lg:justify-end">
          <LocalizedLink
            routeKey={detailHref}
            className="inline-flex h-8 items-center justify-center rounded px-3 text-sm font-medium text-[#0c110f] underline-offset-2 hover:underline dark:text-gray-100"
          >
            {t("view_details")}
          </LocalizedLink>
          <LocalizedLink
            routeKey={rebateHref}
            className="inline-flex h-8 items-center justify-center rounded bg-[#0c110f] px-3 text-sm font-medium text-white shadow-[0px_3px_4px_rgba(0,0,0,0.22)] hover:bg-[#0c110f]/90 dark:bg-white dark:text-[#0c110f] dark:hover:bg-gray-200"
          >
            {t("get_rebate")}
          </LocalizedLink>
        </div>
      </div>
      <div className="mt-4 md:mt-5">
        <RatesGrid rebates={broker.rebates} columns="list" />
      </div>
    </article>
  );
}

export default function BrokerRebateCard({
  broker,
  view,
  locale,
  brokerType,
}: Props) {
  if (view === "card") {
    return (
      <CardViewLayout
        broker={broker}
        locale={locale}
        brokerType={brokerType}
      />
    );
  }
  return (
    <ListViewLayout
      broker={broker}
      locale={locale}
      brokerType={brokerType}
    />
  );
}
