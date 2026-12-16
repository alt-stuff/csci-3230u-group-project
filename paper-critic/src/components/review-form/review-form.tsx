
// AI-assisted (FormEvent type, .trim() check) - see AI-USAGE.md #2
import { useState } from "react";
import type { FormEvent } from "react";
import type { ReviewEntry } from "../../concept/review-entry";
import styles from "./review-form.module.css";

interface ReviewFormProps {
    onAdd: (review: ReviewEntry) => void;
}

export default function ReviewForm({ onAdd }: ReviewFormProps) {
    const [author, setAuthor] = useState("");
    const [rating, setRating] = useState("5");
    const [content, setContent] = useState("");

    function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!author.trim() || !content.trim()) {
            return;
        }

        onAdd({
            author,
            rating: Number(rating),
            content
        });

        setAuthor("");
        setContent("");
    }

    return (
        <form className={styles.form} onSubmit={handleSubmit}>
            <div className={styles.field}>
                <label htmlFor="review-author">Your name</label>
                <input
                    id="review-author"
                    type="text"
                    value={author}
                    onChange={(event) => setAuthor(event.target.value)}
                />
            </div>

            <fieldset className={styles.stars}>
                <legend>Rating</legend>
                {[1, 2, 3, 4, 5].map((value) => (
                    <label key={value}>
                        <input
                            type="radio"
                            name="rating"
                            value={value}
                            checked={rating === String(value)}
                            onChange={() => setRating(String(value))}
                            className={styles["star-input"]}
                        />
                        <span
                            aria-hidden="true"
                            className={value <= Number(rating) ? styles.filled : styles.empty}
                        >
                            ★
                        </span>
                        <span className={styles["sr-only"]}>{value} stars</span>
                    </label>
                ))}
            </fieldset>

            <div className={styles.field}>
                <label htmlFor="review-content">Your review</label>
                <textarea
                    id="review-content"
                    value={content}
                    onChange={(event) => setContent(event.target.value)}
                />
            </div>

            <button className={styles.button} type="submit">Post review</button>
        </form>
    );
}
