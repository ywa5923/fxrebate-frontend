import { Flag } from "@/components/Flag";
import { getCountryCode } from "@/lib/getCountryCode";
import type { BrokerDetailOption } from "../broker-details";
import styles from "../details.module.css";

export default function FlagList({ items }: { items: BrokerDetailOption[] }) {
  return (
    <ul className={styles.flagGrid}>
      {items.map(({ value, label }) => (
        <li key={value}>
          <Flag country={getCountryCode(value)} className={`${styles.flag} rounded-sm`} />
          <span>{label}</span>
        </li>
      ))}
    </ul>
  );
}
