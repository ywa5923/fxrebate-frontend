export const BROKER_DETAILS_TABS = [
  { id: "general-information", label: "General information" },
  { id: "user-reviews", label: "User Reviews" },
  { id: "regulation", label: "Regulation" },
  { id: "rebates", label: "Rebates" },
  { id: "promotions", label: "Promotions" },
  { id: "contests", label: "Contests" },
  { id: "forum-posts", label: "Forum Posts" },
] as const;

export type BrokerDetailsTab = (typeof BROKER_DETAILS_TABS)[number]["id"];

export const DEFAULT_BROKER_DETAILS_TAB: BrokerDetailsTab = "general-information";

export function getBrokerDetailsTab(value: string | string[] | undefined): BrokerDetailsTab {
  return BROKER_DETAILS_TABS.find(({ id }) => id === value)?.id ?? DEFAULT_BROKER_DETAILS_TAB;
}
