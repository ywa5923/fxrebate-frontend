import Image from "next/image";
import { Flag } from "@/components/Flag";
import bangladesh from "./assets/flag-bd.svg";
import china from "./assets/flag-cn.svg";
import czechia from "./assets/flag-cz.svg";
import germany from "./assets/flag-de.svg";
import spain from "./assets/flag-es.svg";
import france from "./assets/flag-fr.svg";
import unitedKingdom from "./assets/flag-gb.svg";
import hungary from "./assets/flag-hu.svg";
import indonesia from "./assets/flag-id.svg";
import italy from "./assets/flag-it.svg";
import southKorea from "./assets/flag-kr.svg";
import malaysiaCrescent from "./assets/flag-my-crescent.svg";
import malaysiaField from "./assets/flag-my-field.svg";
import malaysiaStar from "./assets/flag-my-star.svg";
import philippines from "./assets/flag-ph.svg";
import poland from "./assets/flag-pl.svg";
import portugal from "./assets/flag-pt.svg";
import paraguay from "./assets/flag-py.svg";
import russia from "./assets/flag-ru.svg";
import saudiArabia from "./assets/flag-sa.svg";
import sweden from "./assets/flag-se.svg";
import thailand from "./assets/flag-th.svg";
import uruguay from "./assets/flag-uy.svg";
import uzbekistan from "./assets/flag-uz.svg";
import vietnam from "./assets/flag-vn.svg";
import styles from "./details.module.css";

const flags = {
  bd: bangladesh, cn: china, cz: czechia, de: germany, es: spain, fr: france,
  gb: unitedKingdom, hu: hungary, id: indonesia, it: italy, kr: southKorea,
  ph: philippines, pl: poland, pt: portugal, py: paraguay, ru: russia,
  sa: saudiArabia, se: sweden, th: thailand, uy: uruguay, uz: uzbekistan, vn: vietnam,
};

export default function BrokerFlag({ country }: { country: string }) {
  const flag = flags[country as keyof typeof flags];
  return (
    <span className={styles.flag} aria-hidden="true">
      {country === "my" ? (
        <span className={styles.malaysiaFlag}>
          <Image src={malaysiaField} alt="" className={styles.malaysiaField} />
          <Image src={malaysiaStar} alt="" className={styles.malaysiaStar} />
          <Image src={malaysiaCrescent} alt="" className={styles.malaysiaCrescent} />
        </span>
      ) : flag ? (
        <Image src={flag} alt="" />
      ) : (
        <Flag country={country} className={styles.flag} />
      )}
    </span>
  );
}
