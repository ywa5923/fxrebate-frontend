import Image from "next/image";
import { FundingMethodIcon } from "@/components/FundingMethodIcon";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import ProfileBlock from "./ProfileBlock";

type Props = {
  title: string;
  methods: BrokerDetails["deposit_methods"];
};

export default function FundingMethods({ title, methods }: Props) {
  return (
    <ProfileBlock title={title} grid>
      <ul className={styles.flagGrid}>
        {methods.map(({ value, label, icon_url }) => (
          <li key={value}>
            <span className={styles.fundingMethodIcon} aria-hidden="true">
              {icon_url ? (
                <Image
                  src={icon_url}
                  alt=""
                  width={72}
                  height={28}
                  unoptimized
                  className="h-7 w-[4.5rem] object-contain"
                />
              ) : (
                <FundingMethodIcon method={value} />
              )}
            </span>
            <span>{label}</span>
          </li>
        ))}
      </ul>
    </ProfileBlock>
  );
}
