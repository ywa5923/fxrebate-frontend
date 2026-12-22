import type { BrokerDetails } from "../broker-details";
import ProfileBlock from "./ProfileBlock";

export default function AccountCurrency({ currencies }: {
  currencies: BrokerDetails["account_currency"];
}) {
  return (
    <ProfileBlock title="Account Currency">
      <p>{currencies.join(", ")}</p>
    </ProfileBlock>
  );
}
