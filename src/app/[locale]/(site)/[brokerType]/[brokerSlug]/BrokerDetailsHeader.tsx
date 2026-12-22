import { ArrowRight } from "lucide-react";
import Image from "next/image";
import BrokerRating from "@/components/BrokerRating";
import LocalizedLink from "@/components/LocalizedLink";
import ShareBrokerButton from "./ShareBrokerButton";
import BrokerLogo from "./BrokerLogo";
import type { BrokerDetails } from "./broker-details";
import { BROKER_DETAILS_TABS, type BrokerDetailsTab } from "./tabs";
import breadcrumbChevron from "./assets/breadcrumb-chevron.svg";
import styles from "./details.module.css";

const breadcrumbs = [
  { href: "/", label: "Home" },
  { href: "/forex-brokers", label: "Forex Broker" },
  { href: "/forex-brokers/forex-rebates", label: "Forex Brokers Rebates" },
];

type Props = {
  brokerType: string;
  details: BrokerDetails;
  rebateHref?: string;
  activeTab: BrokerDetailsTab;
  detailsPath: string;
  query: string;
};

export default function BrokerDetailsHeader({
  brokerType,
  details,
  rebateHref,
  activeTab,
  detailsPath,
  query,
}: Props) {
  function tabHref(tab: BrokerDetailsTab) {
    const params = new URLSearchParams(query);
    params.set("tab", tab);
    return `${detailsPath}?${params}`;
  }

  const { trading_name: brokerName, logo, ratings } = details;
  const overallRating = ratings.find(({ rating_type }) => rating_type === "overall");
  const userRating = ratings.find(({ rating_type }) => rating_type === "user");
  const ratingText = (value: number) => {
    const formatted = Number.isInteger(value)
      ? value.toFixed(0)
      : value.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
    return `${formatted} / 5`;
  };

  return (
    <>
      <div className={styles.pageTop}>
        <nav className={styles.breadcrumbs} aria-label="Breadcrumb">
          <ol>
            {breadcrumbs.map(({ label, href }, index) => (
              <li key={href}>
                <LocalizedLink routeKey={index === breadcrumbs.length - 1
                  ? `${href}?${new URLSearchParams({ broker_type: brokerType })}`
                  : href}>
                  {label}
                </LocalizedLink>
                <span className={styles.breadcrumbSeparator} aria-hidden="true">
                  <Image src={breadcrumbChevron} alt="" width={13} height={13} unoptimized loading="eager" />
                </span>
              </li>
            ))}
            <li aria-current="page">{brokerName}</li>
          </ol>
        </nav>
        <ShareBrokerButton brokerName={brokerName} />
      </div>

      <section className={`${styles.panel} ${styles.hero}`} aria-labelledby="broker-review-title">
        <div className={styles.heroBody}>
          <BrokerLogo logo={logo} name={brokerName} size="header" />
          <div className={styles.heroIntro}>
            <h1 id="broker-review-title">{brokerName} Review</h1>
            <p className={styles.description}>Read our concise, full review on the pros and cons of {brokerName}.</p>
          </div>
          {(overallRating || userRating) && (
            <div className={styles.heroRatings}>
              {overallRating && (
                <div>
                  <p className={styles.ratingLabel}>Overall Rating</p>
                  <BrokerRating
                    value={overallRating.rating}
                    text={ratingText(overallRating.rating)}
                    inline
                  />
                </div>
              )}
              {userRating && (
                <div>
                  <p className={styles.ratingLabel}>User Rating</p>
                  <BrokerRating
                    value={userRating.rating}
                    text={ratingText(userRating.rating)}
                    inline
                  />
                </div>
              )}
            </div>
          )}
          <div className={styles.heroActions}>
            {rebateHref && (
              <LocalizedLink routeKey={rebateHref} className={styles.cashback}>
                Get Cashback
                <span className={styles.cashbackArrow} aria-hidden="true">
                  <ArrowRight size={20} />
                </span>
              </LocalizedLink>
            )}
            {details.website_url && (
              <a className={styles.visit} href={details.website_url} target="_blank" rel="noreferrer">
                Visit {brokerName}
              </a>
            )}
            <LocalizedLink routeKey={tabHref("user-reviews")} prefetch={false} scroll={false} className={styles.submit}>
              Submit Review
            </LocalizedLink>
          </div>
        </div>

        <nav className={styles.tabs} aria-label="Broker details">
          <ul>
            {BROKER_DETAILS_TABS.map(({ id, label }) => {
              const active = id === activeTab;

              return (
                <li key={id}>
                  <LocalizedLink
                    routeKey={tabHref(id)}
                    prefetch={false}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                  >
                    {label}
                  </LocalizedLink>
                </li>
              );
            })}
          </ul>
        </nav>
      </section>
    </>
  );
}
