import Image from "next/image";
import type { ReactNode } from "react";
import BrokerLogo from "../BrokerLogo";
import profileDivider from "../assets/profile-divider.svg";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";

type Props = {
  brokerName: string;
  logo: BrokerDetails["logo"];
  profile: Pick<BrokerDetails["broker_profile"], "founded_year" | "legal_name" | "categories">;
  children: ReactNode;
};

export default function BrokerProfile({ brokerName, logo, profile, children }: Props) {
  return (
    <section id="profile" className={`${styles.section} ${styles.profile}`} aria-labelledby="profile-title">
      <h2 id="profile-title">{brokerName} Profile</h2>
      <div className={styles.profileIdentity}>
        <BrokerLogo logo={logo} name={brokerName} size="profile" />
        <div>
          <p>Founded {profile.founded_year}</p>
          <p className={styles.legalName}>{profile.legal_name}</p>
          <p>Categories: <span>{profile.categories.join(", ")}</span></p>
        </div>
      </div>

      <div className={styles.profileBlocks}>
        {children}
        <div className={styles.profileEnd}><Image src={profileDivider} alt="" /></div>
      </div>
    </section>
  );
}
