import type { ReactNode } from "react";
import BrokerLogo from "../BrokerLogo";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";

type Props = {
  brokerName: string;
  logo: BrokerDetails["logo"];
  children: ReactNode;
};

export default function BrokerProfile({ brokerName, logo, children }: Props) {
  return (
    <section id="profile" className={`${styles.section} ${styles.profile}`} aria-labelledby="profile-title">
      <h2 id="profile-title">{brokerName} Profile</h2>
      <div className={styles.profileIdentity}>
        <BrokerLogo logo={logo} name={brokerName} size="profile" />
        <p className={styles.legalName}>{brokerName}</p>
      </div>

      <div className={styles.profileBlocks}>
        {children}
        <div className={styles.profileEnd} />
      </div>
    </section>
  );
}
