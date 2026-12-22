import HeadquartersMap from "../HeadquartersMap";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import FlagList from "./FlagList";
import ProfileBlock from "./ProfileBlock";

export default function Headquarters({ locations }: {
  locations: BrokerDetails["head_quarters"];
}) {
  return (
    <ProfileBlock title="Headquarters">
      <div className={styles.headquarters}>
        <FlagList items={locations} />
        <HeadquartersMap locations={locations} />
      </div>
    </ProfileBlock>
  );
}
