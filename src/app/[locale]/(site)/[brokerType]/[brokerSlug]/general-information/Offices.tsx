import type { BrokerDetailOption } from "../broker-details";
import FlagList from "./FlagList";
import ProfileBlock from "./ProfileBlock";

export default function Offices({ locations }: {
  locations: BrokerDetailOption[];
}) {
  return (
    <ProfileBlock title="Offices Location" grid>
      <FlagList items={locations} />
    </ProfileBlock>
  );
}
