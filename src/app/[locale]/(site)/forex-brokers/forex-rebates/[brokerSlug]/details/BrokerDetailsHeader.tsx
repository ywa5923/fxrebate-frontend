import { ArrowRight, Check } from "lucide-react";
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
            {details.available_in.length > 0 && (
              <p className={styles.availability}>
                <Check className="size-5 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                Available in {details.available_in.map(({ label }) => label).join(", ")}
              </p>
            )}
          </div>
          <div className={styles.heroRatings}>
            <div>
              <p className={styles.ratingLabel}>Overall Rating</p>
              <BrokerRating value={ratings.overall_score} text={ratings.overall_rating_text} inline />
            </div>
            <div>
              <p className={styles.ratingLabel}>User Rating</p>
              <BrokerRating value={ratings.user_score} text={ratings.user_rating_text} inline />
            </div>
          </div>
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
              const count = id === "user-reviews" ? ratings.review_count
                : id === "forum-posts" ? ratings.forum_posts_count
                  : undefined;

              return (
                <li key={id}>
                  <LocalizedLink
                    routeKey={tabHref(id)}
                    prefetch={false}
                    scroll={false}
                    aria-current={active ? "page" : undefined}
                  >
                    {label}
                    {count !== undefined && <span className={styles.tabCount}>{count}</span>}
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
