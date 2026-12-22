import type { BrokerDetails } from "../broker-details";
import FlagList from "./FlagList";
import ProfileBlock from "./ProfileBlock";

export default function FundingMethods({ methods }: {
  methods: BrokerDetails["funding_methods"];
}) {
  return (
    <ProfileBlock title="Funding Methods" grid>
      <FlagList items={methods} />
    </ProfileBlock>
  );
}
