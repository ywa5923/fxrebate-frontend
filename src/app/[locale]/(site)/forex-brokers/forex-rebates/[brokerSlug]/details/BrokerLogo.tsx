import Image from "next/image";
import styles from "./details.module.css";

type Props = {
  logo: string | null;
  name: string;
  size: "header" | "profile";
};

export default function BrokerLogo({ logo, name, size }: Props) {
  const isHeader = size === "header";
  const className = isHeader ? styles.heroLogo : styles.profileLogo;

  if (logo) {
    return (
      <Image
        src={logo}
        alt={`${name} logo`}
        width={isHeader ? 90 : 88}
        height={isHeader ? 86 : 88}
        className={className}
      />
    );
  }

  const initials = name.match(/\S+/g)?.slice(0, 2).map((part) => part[0]).join("");
  return <span aria-hidden="true" className={`${className} ${styles.logoFallback}`}>{initials}</span>;
}
