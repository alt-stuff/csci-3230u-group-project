import { useCallback, useEffect, useState } from "react";
import { ReviewEntry } from "../concept/review-entry";
import { authHeader, errorMessage } from "../concept/auth-header";

// Loads a book's reviews from the backend (DynamoDB), and saves or deletes
// the signed-in user's own review.
export default function useReviews(isbn: string) {
    const [result, setResult] = useState<{ isbn: string; reviews: ReviewEntry[] | Error } | null>(null);
    const [reloadCount, setReloadCount] = useState(0);
    const reload = useCallback(() => setReloadCount((n) => n + 1), []);

    useEffect(() => {
        const controller = new AbortController();

        async function load() {
            try {
                const response = await fetch(`/api/reviews/${encodeURIComponent(isbn)}`, {
                    signal: controller.signal,
                });
                if (!response.ok) {
                    throw new Error(await errorMessage(response, "Unable to load reviews."));
                }
                const data: unknown = await response.json();
                if (!Array.isArray(data)) {
                    throw new TypeError("Review response must be an array.");
                }
                setResult({ isbn, reviews: data.map((review) => ReviewEntry.fromJSON(review)) });
            } catch (error) {
                if (controller.signal.aborted) return;
                setResult({
                    isbn,
                    reviews: error instanceof Error ? error : new Error("Unable to load reviews."),
                });
            }
        }

        void load();
        return () => controller.abort();
    }, [isbn, reloadCount]);

    async function saveReview(rating: number, content: string) {
        const response = await fetch(`/api/reviews/${encodeURIComponent(isbn)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json", ...(await authHeader()) },
            body: JSON.stringify({ rating, content }),
        });
        if (!response.ok) {
            throw new Error(await errorMessage(response, "Unable to save your review."));
        }
        reload();
    }

    async function deleteReview() {
        const response = await fetch(`/api/reviews/${encodeURIComponent(isbn)}`, {
            method: "DELETE",
            headers: await authHeader(),
        });
        if (!response.ok) {
            throw new Error(await errorMessage(response, "Unable to delete your review."));
        }
        reload();
    }

    // null while loading, an Error if loading failed.
    const reviews = result?.isbn === isbn ? result.reviews : null;
    return { reviews, saveReview, deleteReview };
}
