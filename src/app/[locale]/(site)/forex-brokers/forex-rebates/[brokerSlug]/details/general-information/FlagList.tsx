import BrokerFlag from "../BrokerFlag";
import type { FlaggedLabel } from "../broker-details";
import styles from "../details.module.css";

export default function FlagList({ items }: { items: FlaggedLabel[] }) {
  return (
    <ul className={styles.flagGrid}>
      {items.map(({ label, country_code, flag_code }) => (
        <li key={label}>
          <BrokerFlag country={flag_code ?? country_code} />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
