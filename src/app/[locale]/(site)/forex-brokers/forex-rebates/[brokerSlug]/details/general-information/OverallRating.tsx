import BrokerRating from "@/components/BrokerRating";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";

type Props = {
  brokerName: string;
  ratings: Pick<
    BrokerDetails["ratings"],
    "rank" | "rank_total" | "overall_score" | "overall_rating_text" | "categories"
  >;
};

export default function OverallRating({ brokerName, ratings }: Props) {
  return (
    <section id="general-information" className={styles.section} aria-labelledby="overall-rating">
      <div className={styles.ratingIntro}>
        <p>Ranked {ratings.rank} out of {ratings.rank_total} (Forex Brokers)</p>
        <h2 id="overall-rating">{brokerName} Overall Rating</h2>
        <div className={styles.overallRating}>
          <span className={styles.ratingLabel}>Overall Rating</span>
          <BrokerRating value={ratings.overall_score} text={ratings.overall_rating_text} inline />
        </div>
      </div>
      <p className={styles.ratingDescription}>Overall rating is derived from an aggregate of ratings in multiple categories.</p>

      <div className={styles.tableFrame}>
        <table className={styles.ratingsTable} aria-labelledby="overall-rating">
          <colgroup><col /><col /><col /></colgroup>
          <thead>
            <tr>
              <th scope="col"><span className="sr-only">Category</span></th>
              <th scope="col">Rating</th>
              <th scope="col">Weight</th>
            </tr>
          </thead>
          <tbody>
            {ratings.categories.map(({ key, label, score, rating_text, weight }) => (
              <tr key={key}>
                <th scope="row">{label}</th>
                <td><BrokerRating value={score} text={rating_text} inline /></td>
                <td>{weight}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
