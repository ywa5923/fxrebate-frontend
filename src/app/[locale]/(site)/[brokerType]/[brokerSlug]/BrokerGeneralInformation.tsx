import type { BrokerDetails } from "./broker-details";
import styles from "./details.module.css";
import AccountCurrency from "./general-information/AccountCurrency";
import AccountTypes from "./general-information/AccountTypes";
import BrokerProfile from "./general-information/BrokerProfile";
import BrokerServices from "./general-information/BrokerServices";
import ContentsNavigation from "./general-information/ContentsNavigation";
import FinancialInstruments from "./general-information/FinancialInstruments";
import FundingMethods from "./general-information/FundingMethods";
import Headquarters from "./general-information/Headquarters";
import Offices from "./general-information/Offices";
import OverallRating from "./general-information/OverallRating";
import ProhibitedCountries from "./general-information/ProhibitedCountries";
import SupportedLanguages from "./general-information/SupportedLanguages";

export default function BrokerGeneralInformation({ details }: { details: BrokerDetails }) {
  const { trading_name: brokerName, logo } = details;

  return (
    <div className={styles.general}>
      <div className={styles.generalContent}>
        <OverallRating brokerName={brokerName} ratings={details.ratings} />
        <BrokerProfile brokerName={brokerName} logo={logo}>
          <Headquarters locations={details.head_quarters} />
          <Offices locations={details.offices_location} />
          <AccountCurrency
            fiatCurrencies={details.fiat_account_currencies}
            cryptoCurrencies={details.crypto_account_currencies}
          />
          <SupportedLanguages languages={details.supported_languages} />
          <FundingMethods title="Deposit Methods" methods={details.deposit_methods} />
          <FundingMethods title="Withdrawal Methods" methods={details.withdrawal_methods} />
          <FinancialInstruments instruments={details.financial_instrument_classes} />
          <ProhibitedCountries countries={details.prohibited_countries} />
          <BrokerServices services={details.services} />
        </BrokerProfile>
        <AccountTypes brokerName={brokerName} accountTypes={details.account_types} />
      </div>
      <ContentsNavigation />
    </div>
  );
}
