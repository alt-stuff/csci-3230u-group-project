import type { ReactNode } from "react";
import { Link } from "react-router";
import styles from "./review.module.css";
import type { ReviewEntry } from "../../concept/review-entry";

function formatDate(iso: string | undefined) {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
}

export default function Review({ review, isMine = false, actions, children }: {
  review: ReviewEntry;
  // Highlights the card as the signed-in user's own review.
  isMine?: boolean;
  // Buttons shown under the review (edit, delete...).
  actions?: ReactNode;
  children: ReactNode;
}) {
  const date = formatDate(review.updatedAt);

  return (
    <article className={`${styles.review} ${isMine ? styles.mine : ""}`}>
      <div className={styles.avatar} aria-hidden="true">
        {review.author.charAt(0).toUpperCase()}
      </div>
      <div className={styles["review-content"]}>
        <div className={styles["review-heading"]}>
          <div className={styles.byline}>
            <Link className={styles.author} to={`/profile/${encodeURIComponent(review.author)}`}>
              {review.author}
            </Link>
            {isMine && <span className={styles.badge}>You</span>}
            {date && <time className={styles.date} dateTime={review.updatedAt}>{date}</time>}
          </div>
          <div className={styles["review-rating"]} role="img" aria-label={`${review.rating} out of 5 stars`}>
            {Array.from({ length: 5 }, (_, index) => (
              <span
                className={index < review.rating ? styles["star-activated"] : ""}
                key={index}
                aria-hidden="true"
              >
                ★
              </span>
            ))}
          </div>
        </div>
        {children}
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
    </article>
  );
}
