import { navigateTo } from "../../navigation";
import type { Book } from "../../concept/book";
import styles from "./book-section.module.css";


export default function BookSection({
  id,
  title,
  books,
}: {
  id: string;
  title: string;
  books: Book[];
}) {
  return (
    <section id={id} className="section" aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`}>{title}</h2>
        {id === "favorites" && (
          <p className={styles["section-description"]}>
            Discover popular and highly rated books across a variety of genres          </p>
        )}
      <div className={styles["book-grid"]}>
        {books.map((book) => (
          <article className={styles["book-card"]} key={book.title}>
            <a
              className={styles["cover-link"]}
              onClick={() => navigateTo(`/details/${book.isbn}`)}
              aria-label={book.title}
            >
              <img className={styles["book-cover"]} src={book.cover} alt={`Cover of ${book.title}`} />
            </a>
            <div className={styles["book-info"]}>
              <h3>{book.title}</h3>
              <p>{book.author}</p>

              <p className={styles["book-rating"]}>
                {book.ratingCount > 0 ? (
                  <>
                    <span>★</span> {book.rating.toFixed(1)} / 5
                    {" "}({book.ratingCount.toLocaleString()} ratings)
                  </>
                ) : (
                  "No ratings yet"
                )}
              </p>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
