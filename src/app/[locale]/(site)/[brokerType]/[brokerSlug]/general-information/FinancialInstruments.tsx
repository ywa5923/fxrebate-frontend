import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import ProfileBlock from "./ProfileBlock";

export default function FinancialInstruments({ instruments }: {
  instruments: BrokerDetails["financial_instrument_classes"];
}) {
  return (
    <ProfileBlock title="Financial Instruments" grid>
      <ul className={styles.flagGrid}>
        {instruments.map(({ value, label }) => <li key={value}>{label}</li>)}
      </ul>
    </ProfileBlock>
  );
}
