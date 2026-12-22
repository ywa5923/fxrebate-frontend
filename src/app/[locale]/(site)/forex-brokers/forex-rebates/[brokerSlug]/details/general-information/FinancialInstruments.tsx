import type { BrokerDetails } from "../broker-details";
import ProfileBlock from "./ProfileBlock";

export default function FinancialInstruments({ instruments }: {
  instruments: BrokerDetails["financial_instruments"];
}) {
  return (
    <ProfileBlock title="Financial Instruments" grid>
      <p>{instruments.join(", ")}</p>
    </ProfileBlock>
  );
}
