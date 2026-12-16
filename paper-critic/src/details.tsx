import styles from "./details.module.css";
import { BookCard, BookGrid } from "./components/book/book";
import BookActions from "./components/book-actions/book-actions";
import ReviewSection from "./components/review-section/review-section";
import { useEffect, useState } from "react";
import { Book } from "./concept/book";
import useReviews from "./hooks/useReviews";
import useCurrentUser from "./hooks/useCurrentUser";

// 1. Define the props interface
interface DetailProps {
  isbn: string;
  favorites: string[];
  toggleFavorite: (isbn: string) => void;
  currentlyReading: string[];
  toggleCurrentlyReading: (isbn: string) => void;
  completed: string[];
  toggleCompleted: (isbn: string) => void;
  wantToRead: string[];
  toggleWantToRead: (isbn: string) => void;
}

export default function Details(props: DetailProps) {
  const [bookData, setBookData] = useState<Book | Error | null>(null);
  const [recommendations, setRecommendations] = useState<Book[] | Error | null>([]);

  // Reviews are loaded here so the stars in BookActions and the review
  // section below share the same data.
  const reviewState = useReviews(props.isbn);
  const { user } = useCurrentUser();
  const myReview =
    user && Array.isArray(reviewState.reviews)
      ? reviewState.reviews.find((review) => review.author === user.username)
      : undefined;

  // A rating picked in BookActions before the user has written a review.
  const [draft, setDraft] = useState<{ isbn: string; rating: number } | null>(null);
  const draftRating = draft?.isbn === props.isbn ? draft.rating : undefined;
  const [ratingMessage, setRatingMessage] = useState<string | undefined>();

  async function handleRate(rating: number) {
    if (myReview) {
      // Already reviewed: just change the rating on the saved review.
      try {
        await reviewState.saveReview(rating, myReview.content);
        setRatingMessage("");
      } catch (error) {
        setRatingMessage(error instanceof Error ? error.message : "Couldn't save rating");
      }
      return;
    }

    // No review yet: a review needs text, so pre-fill the form and go there.
    setDraft({ isbn: props.isbn, rating });
    setRatingMessage(undefined);
    requestAnimationFrame(() => {
      document.getElementById("reviews")?.scrollIntoView({ behavior: "smooth", block: "start" });
      document.getElementById("review-content")?.focus({ preventScroll: true });
    });
  }

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const response = await fetch(`/api/isbn/${encodeURIComponent(props.isbn)}`, {
          signal: controller.signal,
        });
        if (!response.ok) {
          throw new Error(response.status === 404 ? "Book not found." : "Unable to load book.");
        }

        const data: unknown = await response.json();
        setBookData(Book.fromJSON(data));
      } catch (error) {
        if (controller.signal.aborted) return;
        setBookData(error instanceof Error ? error : new Error("Unable to load book."));
      }
    })();

    return () => controller.abort();
  }, [props.isbn]);

  useEffect(() => {
    const controller = new AbortController();

    async function fetchRecommendations() {
      try {
        const response = await fetch("/api/similar?isbn=" + props.isbn, { signal: controller.signal });
        if (!response.ok) {
          throw new Error("Unable to load recommendations.");
        }

        const data: unknown = await response.json();
        if (!Array.isArray(data)) {
          throw new TypeError("Recommendation response must be an array.");
        }

        setRecommendations(data.map((book) => Book.fromJSON(book)));
      } catch (error) {
        if (controller.signal.aborted) return;
        setRecommendations(
          error instanceof Error ? error : new Error("Unable to load book.")
        );
      }
    }

    void fetchRecommendations();
    return () => controller.abort();
  }, [props.isbn]);

  if (bookData === null) {
    return <p>Loading book...</p>;
  }

  if (bookData instanceof Error) {
    return <p role="alert">{bookData.message}</p>;
  }

  return (
    <div className={styles["page-content"]}>
      <div className={styles["upper-section"]}>
        <section id="book-info" className={styles["book-section"]} aria-labelledby="book-title">
          <article className={styles["featured-book"]}>
            {bookData.cover ? (
              <img
                className={styles["featured-cover"]}
                src={bookData.cover}
                alt={`Cover of ${bookData.title}`}
              />
            ) : (
              <p>No cover available.</p>
            )}

            <div className={styles["featured-copy"]}>
              <h1 id="book-title">{bookData.title}</h1>
              <p className={styles.author}>By {bookData.author || "Unknown author"}</p>
              <p className={styles.description}>
                {bookData.description || "No description available."}
              </p>
              <p>
                <strong>Genres: </strong>
                {bookData.genres.length > 0
                  ? bookData.genres.join(", ")
                  : "No genres available."}
              </p>
              <p>
                <strong>First published: </strong>
                {bookData.publicationYear || "Publication year unavailable."}
              </p>
            </div>
          </article>
          <div id="favorites">
            <BookActions isFavorite={props.favorites.includes(props.isbn)} onToggleFavorite={() => props.toggleFavorite(props.isbn)} isCurrentlyReading={props.currentlyReading.includes(props.isbn)} onToggleCurrentlyReading={() => props.toggleCurrentlyReading(props.isbn)} isCompleted={props.completed.includes(props.isbn)} onToggleCompleted={() => props.toggleCompleted(props.isbn)} isWantToRead={props.wantToRead.includes(props.isbn)} onToggleWantToRead={() => props.toggleWantToRead(props.isbn)} myRating={myReview?.rating ?? draftRating} onRate={(rating) => void handleRate(rating)} ratingMessage={ratingMessage ?? (!myReview && draftRating ? "Finish your review below to save" : undefined)}/>
          </div>
        </section>

        <section
          id="more-like-this"
          className={styles["recommendations-section"]}
          aria-labelledby="recommendations-heading"
        >
          <h2 id="recommendations-heading">More like this</h2>
          {recommendations instanceof Error? (
            <p role="alert">{recommendations.message}</p>
          ) : (
            recommendations == null? <></> :
            <BookGrid className={styles["recommendations-grid"]}>
              {recommendations.map((book) => (
                <BookCard book={book}/>
              ))}
            </BookGrid>
          )}
        </section>
      </div>

      <section id="reviews" className={styles["reviews-section"]} aria-labelledby="reviews-heading">
        <h2 id="reviews-heading">Reader reviews</h2>
        <div className={styles.reviews}>
          <ReviewSection
            key={props.isbn}
            reviewState={reviewState}
            draftRating={draftRating}
            onDraftRatingChange={(rating) => setDraft({ isbn: props.isbn, rating })}
          />
        </div>
      </section>
    </div>
  );
}
