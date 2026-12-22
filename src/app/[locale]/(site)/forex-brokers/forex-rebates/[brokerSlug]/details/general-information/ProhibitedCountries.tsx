import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import AvailabilityStatus from "./AvailabilityStatus";
import ProfileBlock from "./ProfileBlock";

export default function ProhibitedCountries({ countries }: {
  countries: BrokerDetails["prohibited_countries"];
}) {
  return (
    <ProfileBlock title="Prohibited Countries" grid>
      <ul className={styles.prohibited}>
        {countries.map((country) => (
          <li key={country}><AvailabilityStatus available={false} />{country}</li>
        ))}
      </ul>
    </ProfileBlock>
  );
}
