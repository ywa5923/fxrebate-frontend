import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";
import AvailabilityStatus from "./AvailabilityStatus";

type Props = {
  brokerName: string;
  accountTypes: BrokerDetails["account_types"];
};

export default function AccountTypes({ brokerName, accountTypes }: Props) {
  const { columns, rows } = accountTypes;

  return (
    <section id="account-types" className={styles.section} aria-labelledby="account-types-title">
      <h2 id="account-types-title">{brokerName} Account Types</h2>
      <div className={`${styles.tableFrame} ${styles.accountFrame}`}>
        <table className={styles.accountsTable} aria-labelledby="account-types-title">
          <colgroup><col />{columns.map((column) => <col key={column} />)}</colgroup>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Feature</span></th>
              {columns.map((column) => <th key={column} scope="col">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, cells }) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                {cells.map(({ col_span, value }, index) => (
                  <td key={index} colSpan={col_span}>
                    {typeof value === "boolean" ? <AvailabilityStatus available={value} account /> : value}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
