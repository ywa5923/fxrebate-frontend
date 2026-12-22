import { Check, X } from "lucide-react";
import styles from "../details.module.css";

export default function BooleanStatus({ value }: { value: boolean }) {
  return (
    <span
      className={`${styles.booleanStatus} ${value ? styles.booleanAvailable : styles.booleanUnavailable}`}
      role="img"
      aria-label={value ? "Available" : "Unavailable"}
    >
      {value ? <Check aria-hidden="true" /> : <X aria-hidden="true" />}
    </span>
  );
}
