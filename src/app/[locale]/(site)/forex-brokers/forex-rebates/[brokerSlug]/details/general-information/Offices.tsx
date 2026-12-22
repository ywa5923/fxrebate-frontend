import type { BrokerDetails } from "../broker-details";

export default function Offices({ locations }: {
  locations: BrokerDetails["broker_profile"]["offices_locations"];
}) {
  return (
    <div>
      <h3>Offices Location</h3>
      <p>{locations.join(", ")}</p>
    </div>
  );
}
