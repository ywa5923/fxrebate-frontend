import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import BooleanStatus from "./BooleanStatus";

type AccountCellValue = string | number | boolean | null;

type ValueRun = {
  value: AccountCellValue;
  colSpan: number;
  start: number;
};

function groupAdjacentValues(values: AccountCellValue[]): ValueRun[] {
  const runs: ValueRun[] = [];

  for (let start = 0; start < values.length;) {
    let end = start + 1;
    while (end < values.length && Object.is(values[end], values[start])) end += 1;

    runs.push({ value: values[start], colSpan: end - start, start });
    start = end;
  }

  return runs;
}

function renderValue(value: AccountCellValue) {
  if (typeof value === "boolean") return <BooleanStatus value={value} />;
  return value ?? "—";
}

function renderCells(values: AccountCellValue[], rowKey: string) {
  return groupAdjacentValues(values).map(({ value, colSpan, start }) => (
    <td key={`${rowKey}-${start}`} colSpan={colSpan}>
      {renderValue(value)}
    </td>
  ));
}

export default function AccountTypes({
  brokerName,
  accountTypes,
}: {
  brokerName: string;
  accountTypes: BrokerDetails["account_types"];
}) {
  const optionKeys = Array.from(
    new Set(accountTypes.flatMap(({ options }) => Object.keys(options))),
  );
  const hasTradingPlatforms = accountTypes.some(({ trading_platforms }) => trading_platforms.length > 0);
  const hasMobilePlatforms = accountTypes.some(({ mobile_platforms }) => mobile_platforms.length > 0);

  function optionLabel(key: string) {
    const labels: Record<string, string> = {
      commission: "Commission",
      max_leverage: "Maximum Leverage",
      spread_type: "Spread Type",
      fixed_spread: "Fixed Spread",
      variable_spread: "Variable Spread",
      min_deposit: "Minimum Deposit",
      min_trade_size: "Minimum Trade Size",
      trailing_stops: "Trailing Stops",
      islamic_accounts: "Islamic Accounts",
    };
    return labels[key] ?? key.replace(/_/g, " ").replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  return (
    <section id="account-types" className={styles.section} aria-labelledby="account-types-title">
      <h2 id="account-types-title">{brokerName} Account Types</h2>
      <div className={`${styles.tableFrame} ${styles.accountFrame}`}>
        <table className={styles.accountsTable} aria-labelledby="account-types-title">
          <colgroup><col />{accountTypes.map(({ id }) => <col key={id} />)}</colgroup>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Feature</span></th>
              {accountTypes.map(({ id, name }) => <th key={id} scope="col">{name}</th>)}
            </tr>
          </thead>
          <tbody>
            {optionKeys.map((key) => (
              <tr key={key}>
                <th scope="row">{optionLabel(key)}</th>
                {renderCells(
                  accountTypes.map(({ options }) => options[key] ?? null),
                  key,
                )}
              </tr>
            ))}
            {hasTradingPlatforms && (
              <tr>
                <th scope="row">Trading Platforms</th>
                {renderCells(
                  accountTypes.map(({ trading_platforms }) => trading_platforms.join(", ") || "—"),
                  "trading-platforms",
                )}
              </tr>
            )}
            {hasMobilePlatforms && (
              <tr>
                <th scope="row">Mobile Platforms</th>
                {renderCells(
                  accountTypes.map(({ mobile_platforms }) => mobile_platforms.join(", ") || "—"),
                  "mobile-platforms",
                )}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
