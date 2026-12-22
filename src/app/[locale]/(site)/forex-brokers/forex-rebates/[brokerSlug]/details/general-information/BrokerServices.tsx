import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import AvailabilityStatus from "./AvailabilityStatus";
import ProfileBlock from "./ProfileBlock";

export default function BrokerServices({ services }: { services: BrokerDetails["services"] }) {
  return (
    <ProfileBlock title="Services" grid>
      <ul className={styles.servicesGrid}>
        {services.map(({ label, available }) => (
          <li key={label}><AvailabilityStatus available={available} />{label}</li>
        ))}
      </ul>
    </ProfileBlock>
  );
}
