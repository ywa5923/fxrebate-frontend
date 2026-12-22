import { notFound } from "next/navigation";
import { getSiteBrokerType } from "@/lib/getSiteBrokerType";
import { apiClient } from "@/lib/api-client";
import { ErrorMode, UseTokenAuth } from "@/lib/enums";
import {
  brokerRebateDetailHref,
  brokerRebateSlug,
} from "../../forex-brokers/forex-rebates/data";
import BrokerDetailsHeader from "./BrokerDetailsHeader";
import BrokerGeneralInformation from "./BrokerGeneralInformation";
import brokerDirectory from "./broker-directory.json";
import type { BrokerDetails, BrokerDetailsApiData } from "./broker-details";
import { DEFAULT_BROKER_DETAILS_TAB, getBrokerDetailsTab } from "./tabs";
import styles from "./details.module.css";

type Props = {
  params: Promise<{ locale: string; brokerType: string; brokerSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parseBrokerSlug(value: string): { nameSlug: string; id: number } | null {
  const match = /^(.+)-([1-9]\d*)$/.exec(value);
  if (!match) return null;

  const id = Number(match[2]);
  if (!Number.isSafeInteger(id)) return null;

  return { nameSlug: match[1], id };
}

export default async function BrokerDetailsPage({ params, searchParams }: Props) {
  const [{ locale, brokerType: brokerTypeParam, brokerSlug }, query] =
    await Promise.all([params, searchParams]);
  const brokerType = getSiteBrokerType(brokerTypeParam);
  if (brokerType !== brokerTypeParam) notFound();

  const brokerSlugParts = parseBrokerSlug(brokerSlug);
  if (!brokerSlugParts) notFound();

  const activeTab = getBrokerDetailsTab(query.tab);
  const slug = brokerRebateSlug(brokerSlugParts.nameSlug);
  if (!slug) notFound();

  const broker = brokerDirectory.brokers.find(
    (broker) => broker.slug === slug || broker.aliases.includes(slug),
  );
  const fallbackName = slug.replace(/(^|-)([a-z])/g, (_, separator, letter: string) =>
    (separator ? " " : "") + letter.toUpperCase(),
  );
  const brokerName = broker?.trading_name ?? fallbackName;
  const rebateHref = brokerRebateDetailHref(
    locale,
    { broker_id: brokerSlugParts.id, trading_name: brokerName },
    brokerType,
  );

  const detailsUrl = `/site/brokers/${brokerSlugParts.id}/details/general-information`;
  const response = await apiClient<BrokerDetailsApiData>(
    detailsUrl,
    UseTokenAuth.No,
    {
      method: "GET",
      next: {
        revalidate: 60,
        tags: [`broker-details:${brokerType}:${brokerSlugParts.id}`],
      },
    },
    ErrorMode.Return,
  );
  if (!response.success || !response.data) {
    throw new Error(response.message || "Error fetching broker general information");
  }

  const detailsPath = `/${brokerType}/${encodeURIComponent(brokerSlug)}`;
  const tabQuery = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (key === "tab" || value === undefined) continue;
    for (const item of typeof value === "string" ? [value] : value) {
      tabQuery.append(key, item);
    }
  }

  const details: BrokerDetails = {
    ...response.data,
    trading_name: brokerName,
    logo: broker?.logo ?? null,
    website_url: broker?.website_url ?? null,
  };

  return (
    <main className={styles.page}>
      <div className="custom-container">
        <BrokerDetailsHeader
          brokerType={brokerType}
          details={details}
          rebateHref={rebateHref}
          activeTab={activeTab}
          detailsPath={detailsPath}
          query={tabQuery.toString()}
        />

        {activeTab === DEFAULT_BROKER_DETAILS_TAB ? (
          <BrokerGeneralInformation details={details} />
        ) : (
          <p className={styles.emptyState}>This section is currently unavailable.</p>
        )}
      </div>
    </main>
  );
}
