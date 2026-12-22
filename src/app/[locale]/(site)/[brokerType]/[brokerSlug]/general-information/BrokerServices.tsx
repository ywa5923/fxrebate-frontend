import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import BooleanStatus from "./BooleanStatus";
import ProfileBlock from "./ProfileBlock";

const serviceLabels: Record<string, string> = {
  "24h_support": "24 hour support",
  trading_bonuses: "Bonuses",
  interest_on_free_margin: "Interest on margin",
  "non-expiring_demo_accounts": "Non expiring demo",
  accept_american_clients: "American clients",
  accept_canadian_clients: "Canadian clients",
  accept_european_clients: "European clients",
  accept_british_clients: "British clients",
  accept_russian_clients: "Russian clients",
  accept_japanese_clients: "Japanese clients",
  accept_asian_clients: "Asian clients",
  accept_latam_clients: "LATAM clients",
  accept_australian_clients: "Australian clients",
  "accept_hong-kong_clients": "Hong Kong clients",
};

function serviceLabel(key: string) {
  if (serviceLabels[key]) return serviceLabels[key];

  return key
    .replace(/_/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

export default function BrokerServices({ services }: { services: BrokerDetails["services"] }) {
  const serviceItems = Object.entries(services);

  return (
    <ProfileBlock title="Services" grid>
      <ul className={styles.servicesGrid}>
        {serviceItems.map(([key, available]) => (
          <li key={key}>
            <BooleanStatus value={available} />
            {serviceLabel(key)}
          </li>
        ))}
      </ul>
    </ProfileBlock>
  );
}
