import { CryptoCurrencyIcon } from "@/components/CryptoCurrencyIcon";
import { FiatCurrencyIcon } from "@/components/FiatCurrencyIcon";
import { getCryptoCurrencyCode } from "@/lib/getCryptoCurrencyCode";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import ProfileBlock from "./ProfileBlock";

type Props = {
  fiatCurrencies: BrokerDetails["fiat_account_currencies"];
  cryptoCurrencies: BrokerDetails["crypto_account_currencies"];
};

export default function AccountCurrency({ fiatCurrencies, cryptoCurrencies }: Props) {
  return (
    <>
      <ProfileBlock title="Fiat Account Currency" grid>
        <ul className={styles.flagGrid}>
          {fiatCurrencies.map(({ value, label }) => (
            <li key={value}>
              <FiatCurrencyIcon currency={value} className={styles.currencyIcon} />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </ProfileBlock>
      <ProfileBlock title="Crypto Account Currency" grid>
        <ul className={styles.flagGrid}>
          {cryptoCurrencies.map(({ value, label }) => (
            <li key={value}>
              <CryptoCurrencyIcon
                currency={getCryptoCurrencyCode(value)}
                className={styles.currencyIcon}
              />
              <span>{label}</span>
            </li>
          ))}
        </ul>
      </ProfileBlock>
    </>
  );
}
