import Image from "next/image";
import serviceCheck from "../assets/service-check.svg";
import statusCheck from "../assets/status-check.svg";
import statusCross from "../assets/status-cross.svg";
import styles from "../details.module.css";

export default function AvailabilityStatus({ available, account = false }: {
  available: boolean;
  account?: boolean;
}) {
  const checkIcon = account ? serviceCheck : statusCheck;
  return (
    <span className={styles.status}>
      <Image src={available ? checkIcon : statusCross} alt={available ? "Available" : "Unavailable"} />
    </span>
  );
}
