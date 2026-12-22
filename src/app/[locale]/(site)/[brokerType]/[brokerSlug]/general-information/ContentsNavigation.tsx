"use client";

import { useSyncExternalStore } from "react";
import styles from "../details.module.css";

const defaultSection = "#general-information";
const sections = [
  { href: defaultSection, label: "General Information" },
  { href: "#profile", label: "Profile" },
  { href: "#account-types", label: "Account types" },
];

function subscribeToHashChange(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

function getActiveSection() {
  const hash = window.location.hash;
  return sections.some(({ href }) => href === hash) ? hash : defaultSection;
}

export default function ContentsNavigation() {
  const activeSection = useSyncExternalStore(subscribeToHashChange, getActiveSection, () => defaultSection);

  return (
    <aside className={styles.contents}>
      <nav aria-label="On this page">
        <p>Content</p>
        <ul>
          {sections.map(({ href, label }) => (
            <li key={href}>
              <a href={href} aria-current={href === activeSection ? "location" : undefined}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
