import BrokerRating from "@/components/BrokerRating";
import type { BrokerDetails } from "../broker-details";
import styles from "../details.module.css";

type Props = {
  brokerName: string;
  ratings: BrokerDetails["ratings"];
};

function ratingText(rating: number) {
  const value = Number.isInteger(rating)
    ? rating.toFixed(0)
    : rating.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  return `${value} / 5`;
}

export default function OverallRating({ brokerName, ratings }: Props) {
  const overall = ratings.find(({ rating_type }) => rating_type === "overall");
  const categories = ratings.filter(({ rating_type }) => rating_type !== "overall");

  return (
    <section id="general-information" className={styles.section} aria-labelledby="overall-rating">
      <div className={styles.ratingIntro}>
        <h2 id="overall-rating">{brokerName} Overall Rating</h2>
        {overall && (
          <div className={styles.overallRating}>
            <span className={styles.ratingLabel}>Overall Rating</span>
            <BrokerRating value={overall.rating} text={ratingText(overall.rating)} inline />
          </div>
        )}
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
            {categories.map(({ rating_type, label, rating, weight }) => (
              <tr key={rating_type}>
                <th scope="row">{label}</th>
                <td><BrokerRating value={rating} text={ratingText(rating)} inline /></td>
                <td>{weight === null ? "—" : `${weight}%`}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
