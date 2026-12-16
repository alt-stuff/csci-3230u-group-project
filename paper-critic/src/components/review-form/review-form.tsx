
// AI-assisted (FormEvent type, .trim() check) - see AI-USAGE.md #2
import { useState } from "react";
import type { FormEvent } from "react";
import type { ReviewEntry } from "../../concept/review-entry";
import styles from "./review-form.module.css";
import useCurrentUser from "../../hooks/useCurrentUser";
import SignInLock from "../sign-in-lock/sign-in-lock";

interface ReviewFormProps {
    // The signed-in user's saved review for this book, if they wrote one.
    existing?: ReviewEntry | undefined;
    onSave: (rating: number, content: string) => Promise<void>;
    // Shown as a Cancel button while editing an existing review.
    onCancel?: (() => void) | undefined;
    // Rating picked elsewhere on the page (BookActions); the form follows it.
    draftRating?: number | undefined;
    onRatingChange?: ((rating: number) => void) | undefined;
}

// Matches the backend's limit.
const MAX_LENGTH = 2000;

export default function ReviewForm({ existing, onSave, onCancel, draftRating, onRatingChange }: ReviewFormProps) {
    const { user, isLoading } = useCurrentUser();
    const isLocked = !isLoading && user == null;

    const [rating, setRating] = useState(String(existing?.rating ?? draftRating ?? 5));

    // When the stars above the page change, update ours to match.
    const [lastDraft, setLastDraft] = useState(draftRating);
    if (draftRating !== lastDraft) {
        setLastDraft(draftRating);
        if (draftRating !== undefined) setRating(String(draftRating));
    }

    function pickRating(value: number) {
        setRating(String(value));
        onRatingChange?.(value);
    }
    const [content, setContent] = useState(existing?.content ?? "");
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState("");

    async function handleSubmit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();

        if (!content.trim()) {
            setError("Please write something first.");
            return;
        }

        setIsSaving(true);
        setError("");
        try {
            await onSave(Number(rating), content);
            if (!existing) {
                setContent("");
                setRating("5");
            }
        } catch (e) {
            setError(e instanceof Error ? e.message : "Unable to save your review.");
        } finally {
            setIsSaving(false);
        }
    }

    return (
        <div className={styles.wrapper}>
        <form className={styles.form} onSubmit={(event) => void handleSubmit(event)} inert={isLocked} aria-hidden={isLocked}>
            <h3 className={styles.title}>{existing ? "Edit your review" : "Write a review"}</h3>
            <fieldset className={styles.stars}>
                <legend>Your rating</legend>
                {[1, 2, 3, 4, 5].map((value) => (
                    <label key={value}>
                        <input
                            type="radio"
                            name="rating"
                            value={value}
                            checked={rating === String(value)}
                            onChange={() => pickRating(value)}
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
                <label htmlFor="review-content">
                    {user ? `Your thoughts, posting as ${user.username}` : "Your thoughts"}
                </label>
                <textarea
                    id="review-content"
                    value={content}
                    maxLength={MAX_LENGTH}
                    rows={5}
                    placeholder="What did you like or dislike about this book?"
                    aria-describedby="review-count"
                    onChange={(event) => setContent(event.target.value)}
                />
                <span id="review-count" className={styles.count}>
                    {content.length} / {MAX_LENGTH}
                </span>
            </div>

            {error && <p role="alert" className={styles.error}>{error}</p>}

            <div className={styles.buttons}>
                <button className={styles.button} type="submit" disabled={isSaving}>
                    {isSaving ? "Saving…" : existing ? "Save changes" : "Post review"}
                </button>
                {onCancel && (
                    <button className={styles.secondary} type="button" disabled={isSaving} onClick={onCancel}>
                        Cancel
                    </button>
                )}
            </div>
        </form>

        {isLocked && (
            <SignInLock text="Login to write a review."/>
        )}
        </div>
    );
}
