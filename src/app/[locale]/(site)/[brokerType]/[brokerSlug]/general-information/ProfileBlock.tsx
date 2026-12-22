import type { ReactNode } from "react";
import styles from "../details.module.css";

export default function ProfileBlock({ title, children, grid = false }: {
  title: string;
  children: ReactNode;
  grid?: boolean;
}) {
  return (
    <div className={`${styles.profileBlock} ${grid ? styles.gridBlock : ""}`}>
      <h3>{title}</h3>
      {children}
    </div>
  );
}
