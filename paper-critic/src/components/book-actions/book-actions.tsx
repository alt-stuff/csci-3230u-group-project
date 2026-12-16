import {Fragment} from "react";
import styles from "./book-actions.module.css";

interface BookActionsProps {
  isFavorite: boolean;
  onToggleFavorite: () => void;
  isCurrentlyReading: boolean;
  onToggleCurrentlyReading: () => void;
  isCompleted: boolean;
  onToggleCompleted: () => void;
  isWantToRead: boolean;
  onToggleWantToRead: () => void;
  // The signed-in user's rating for this book (from their review), if any.
  myRating?: number | undefined;
  onRate: (rating: number) => void;
  // Short status under the stars, e.g. "Saving…" or an error.
  ratingMessage?: string | undefined;
}

export default function BookActions({isFavorite, onToggleFavorite, isCurrentlyReading, onToggleCurrentlyReading, isCompleted, onToggleCompleted, isWantToRead, onToggleWantToRead, myRating, onRate, ratingMessage}: BookActionsProps) {
  return (
    <div className={styles["book-actions"]}>
      <div className={styles["rating-group"]}>
      <fieldset className={styles["star-rating"]}>
        <legend>Rate this book</legend>
        {[5, 4, 3, 2, 1].map((rating) => (
          <Fragment key={rating}>
            <input
              id={`rating-${rating}`}
              name="book-rating"
              type="radio"
              value={rating}
              aria-label={`${rating} stars`}
              checked={myRating === rating}
              onChange={() => onRate(rating)}
              // onChange doesn't fire when re-picking the checked star
              onClick={() => { if (myRating === rating) onRate(rating); }}
            />
            <label htmlFor={`rating-${rating}`} title={`${rating} stars`}>
              ★
            </label>
          </Fragment>
        ))}
      </fieldset>
      {ratingMessage && (<span className={styles["rating-message"]} role="status">
        {ratingMessage}
      </span>)}
      </div>
      <button
        className={`${styles["favorite-button"]} ${
          isFavorite ? styles["is-favorite"] : ""
        }`}
        type="button"
        aria-pressed={isFavorite}
        onClick={onToggleFavorite}
      >
        <span aria-hidden="true">{isFavorite ? "♥" : "♡"}</span>
        {isFavorite ? "Saved to Favorites" : "Add to Favorites"}
      </button>
      <button
        className={`${styles["favorite-button"]} ${
          isCurrentlyReading ? styles["is-favorite"] : ""
        }`}
        type="button"
        aria-pressed={isCurrentlyReading}
        onClick={onToggleCurrentlyReading}
      >
        {isCurrentlyReading ? "Currently Reading" : "Mark as Currently Reading"}
      </button>
      <button
        className={`${styles["favorite-button"]} ${
          isCompleted ? styles["is-favorite"] : ""
        }`}
        type="button"
        aria-pressed={isCompleted}
        onClick={onToggleCompleted}
      >
        {isCompleted ? "Completed" : "Mark as Completed"}
      </button>
      <button
        className={`${styles["favorite-button"]} ${
          isWantToRead ? styles["is-favorite"] : ""
        }`}
        type="button"
        aria-pressed={isWantToRead}
        onClick={onToggleWantToRead}
      >
        {isWantToRead ? "Saved to Want to Read" : "Want to Read"}
      </button>
    </div>
  );
}
