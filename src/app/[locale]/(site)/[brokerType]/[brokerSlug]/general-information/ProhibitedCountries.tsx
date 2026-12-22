import { Flag } from "@/components/Flag";
import { getCountryCode } from "@/lib/getCountryCode";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import ProfileBlock from "./ProfileBlock";

export default function ProhibitedCountries({ countries }: {
  countries: BrokerDetails["prohibited_countries"];
}) {
  return (
    <ProfileBlock title="Restricted Countries" grid>
      <ul className={styles.prohibited}>
        {countries.map(({ value, label }) => (
          <li key={value}>
            <Flag country={getCountryCode(value)} className={`${styles.flag} rounded-sm`} />
            {label}
          </li>
        ))}
      </ul>
    </ProfileBlock>
  );
}
