import type { BrokerDetails } from "../broker-details";
import FlagList from "./FlagList";
import ProfileBlock from "./ProfileBlock";

export default function SupportedLanguages({ languages }: {
  languages: BrokerDetails["supported_languages"];
}) {
  return (
    <ProfileBlock title="Supported Languages" grid>
      <FlagList items={languages} />
    </ProfileBlock>
  );
}
