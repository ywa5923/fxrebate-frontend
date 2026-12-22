import { getSiteBrokerType } from "@/lib/getSiteBrokerType";
import { brokerRebateDetailHref, brokerRebateSlug } from "../../data";
import BrokerDetailsHeader from "./BrokerDetailsHeader";
import BrokerGeneralInformation from "./BrokerGeneralInformation";
import brokerDetailsData from "./broker-details.json";
import type { BrokerDetails } from "./broker-details";
import { DEFAULT_BROKER_DETAILS_TAB, getBrokerDetailsTab } from "./tabs";
import styles from "./details.module.css";

type Props = {
  params: Promise<{ locale: string; brokerSlug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function parseBrokerId(value: string | string[] | undefined): number | null {
  if (typeof value !== "string" || !/^[1-9]\d*$/.test(value)) return null;
  const id = Number(value);
  return Number.isSafeInteger(id) ? id : null;
}

export default async function BrokerDetailsPage({ params, searchParams }: Props) {
  const [{ locale, brokerSlug }, query] = await Promise.all([params, searchParams]);
  const activeTab = getBrokerDetailsTab(query.tab);
  const slug = brokerRebateSlug(brokerSlug);
  const brokerType = getSiteBrokerType(query.broker_type);
  const brokerId = parseBrokerId(query.broker_id);

  const broker = brokerDetailsData.brokers.find(
    (broker) => broker.slug === slug || broker.aliases.includes(slug),
  );
  const fallbackName = slug.replace(/(^|-)([a-z])/g, (_, separator, letter: string) =>
    (separator ? " " : "") + letter.toUpperCase(),
  );
  const tradingName = typeof query.broker_name === "string" ? query.broker_name.trim() : "";
  const brokerName = broker?.trading_name ?? (tradingName || fallbackName);
  const rebateHref = brokerId === null
    ? undefined
    : brokerRebateDetailHref(locale, { broker_id: brokerId, trading_name: brokerName }, brokerType);

  const detailsPath = `/forex-brokers/forex-rebates/${encodeURIComponent(brokerSlug)}/details`;
  const tabQuery = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (key === "tab" || value === undefined) continue;
    for (const item of typeof value === "string" ? [value] : value) {
      tabQuery.append(key, item);
    }
  }

  // Replace this mock response with the backend data for the requested broker and tab.
  const sample = brokerDetailsData.general_information;
  const details: BrokerDetails = {
    ...sample,
    trading_name: brokerName,
    logo: broker?.logo ?? null,
    website_url: broker?.website_url ?? null,
    broker_profile: {
      ...sample.broker_profile,
      legal_name: broker?.legal_name ?? brokerName,
    },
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
