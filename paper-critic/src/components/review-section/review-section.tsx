import { useState } from "react";
import Review from "../review/review";
import type useReviews from "../../hooks/useReviews";
import useCurrentUser from "../../hooks/useCurrentUser";
import ReviewForm from "../review-form/review-form";
import styles from "./review-section.module.css";

interface ReviewSectionProps {
  // From useReviews(isbn), called by the page so other parts can share it.
  reviewState: ReturnType<typeof useReviews>;
  // Rating picked in BookActions before writing a review.
  draftRating?: number | undefined;
  onDraftRatingChange?: ((rating: number) => void) | undefined;
}

export default function ReviewSection({ reviewState, draftRating, onDraftRatingChange }: ReviewSectionProps) {
  const { reviews, saveReview, deleteReview } = reviewState;
  const { user } = useCurrentUser();
  const [isEditing, setIsEditing] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  if (reviews === null) {
    return <p>Loading reviews...</p>;
  }

  if (reviews instanceof Error) {
    return <p role="alert">{reviews.message}</p>;
  }

  const myReview = user ? reviews.find((review) => review.author === user.username) : undefined;
  const otherReviews = reviews.filter((review) => review !== myReview);
  const averageRating =
    reviews.length > 0
      ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length
      : null;

  async function handleSave(rating: number, content: string) {
    await saveReview(rating, content);
    setIsEditing(false);
  }

  async function handleDelete() {
    setDeleteError("");
    setIsDeleting(true);
    try {
      await deleteReview();
      setIsConfirmingDelete(false);
    } catch (error) {
      setDeleteError(error instanceof Error ? error.message : "Unable to delete your review.");
    } finally {
      setIsDeleting(false);
    }
  }

  const myActions = isConfirmingDelete ? (
    <>
      <span>Delete your review?</span>
      <button type="button" className={`${styles.action} ${styles.danger}`} disabled={isDeleting} onClick={() => void handleDelete()}>
        {isDeleting ? "Deleting…" : "Yes, delete"}
      </button>
      <button type="button" className={styles.action} disabled={isDeleting} onClick={() => setIsConfirmingDelete(false)}>
        Cancel
      </button>
    </>
  ) : (
    <>
      <button type="button" className={styles.action} onClick={() => setIsEditing(true)}>
        Edit
      </button>
      <button type="button" className={`${styles.action} ${styles.danger}`} onClick={() => setIsConfirmingDelete(true)}>
        Delete
      </button>
    </>
  );

  const showForm = !myReview || isEditing;

  return (
    <>
      <p className={styles.summary}>
        {averageRating === null ? (
          "No reviews yet. Be the first!"
        ) : (
          <>
            <span className={styles.star} aria-hidden="true">
              ★
            </span>{" "}
            {averageRating.toFixed(1)} from {reviews.length}{" "}
            {reviews.length === 1 ? "review" : "reviews"}
          </>
        )}
      </p>

      {showForm ? (
        <ReviewForm
          // key resets the form when your saved review changes
          key={myReview ? `${myReview.rating}-${myReview.content}` : "new"}
          existing={myReview}
          onSave={handleSave}
          onCancel={isEditing ? () => setIsEditing(false) : undefined}
          draftRating={myReview ? undefined : draftRating}
          onRatingChange={myReview ? undefined : onDraftRatingChange}
        />
      ) : (
        myReview && (
          <Review review={myReview} isMine actions={myActions}>
            <p>{myReview.content}</p>
          </Review>
        )
      )}

      {deleteError && <p role="alert" className={styles.error}>{deleteError}</p>}

      {otherReviews.map((review) => (
        <Review key={review.author} review={review}>
          <p>{review.content}</p>
        </Review>
      ))}
    </>
  );
}
