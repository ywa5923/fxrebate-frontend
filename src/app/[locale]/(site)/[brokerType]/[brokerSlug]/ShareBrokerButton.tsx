"use client";

import Image from "next/image";
import { useState } from "react";
import shareIcon from "./assets/share.svg";
import styles from "./details.module.css";

export default function ShareBrokerButton({ brokerName }: { brokerName: string }) {
  const [message, setMessage] = useState("");

  async function share() {
    setMessage("");
    const url = window.location.href;

    try {
      if (navigator.share) {
        await navigator.share({ title: brokerName, url });
        return;
      }

      await navigator.clipboard.writeText(url);
      setMessage("Link copied");
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setMessage("Couldn’t share the link");
      }
    }
  }

  return (
    <div className={styles.share}>
      <button type="button" className={styles.shareButton} onClick={share}>
        Share
        <span className={styles.shareIcon} aria-hidden="true">
          <Image src={shareIcon} alt="" width={20} height={19} unoptimized loading="eager" />
        </span>
      </button>
      <span className={styles.shareFeedback} role="status">{message}</span>
    </div>
  );
}
