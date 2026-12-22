import HeadquartersMap from "../HeadquartersMap";
import type { BrokerDetails } from "../broker-details";

export default function Headquarters({ locations }: {
  locations: BrokerDetails["broker_profile"]["headquarters"];
}) {
  return (
    <div>
      <h3>Headquarters</h3>
      <HeadquartersMap locations={locations} />
    </div>
  );
}
