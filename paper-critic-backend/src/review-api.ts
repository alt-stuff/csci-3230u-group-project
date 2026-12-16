import express from "express";
import { requireUser, type AuthedUser } from "./auth.js";
import { deleteReview, getReviews, putReview, type StoredReview } from "./review-db.js";

const reviewAPI = express.Router();

const MAX_CONTENT_LENGTH = 2000;

// What the frontend sees. userId stays on the server.
function toPublic({ author, rating, content, updatedAt }: StoredReview) {
    return { author, rating, content, updatedAt };
}

reviewAPI.get("/reviews/:isbn", async (req, res) => {
    try {
        const reviews = await getReviews(req.params.isbn);
        res.json(reviews.map(toPublic));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to load reviews" });
    }
});

reviewAPI.put("/reviews/:isbn", requireUser, async (req, res) => {
    const user: AuthedUser = res.locals.user;
    const { rating, content } = req.body ?? {};

    if (typeof rating !== "number" || !Number.isInteger(rating) || rating < 1 || rating > 5) {
        res.status(400).json({ error: "Rating must be a whole number from 1 to 5" });
        return;
    }
    if (typeof content !== "string" || !content.trim()) {
        res.status(400).json({ error: "Review text is required" });
        return;
    }
    if (content.length > MAX_CONTENT_LENGTH) {
        res.status(400).json({ error: `Reviews can be at most ${MAX_CONTENT_LENGTH} characters` });
        return;
    }

    const review: StoredReview = {
        isbn: String(req.params.isbn),
        userId: user.id,
        author: user.username,
        rating,
        content: content.trim(),
        updatedAt: new Date().toISOString(),
    };

    try {
        await putReview(review);
        res.json(toPublic(review));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to save your review" });
    }
});

reviewAPI.delete("/reviews/:isbn", requireUser, async (req, res) => {
    const user: AuthedUser = res.locals.user;
    try {
        await deleteReview(String(req.params.isbn), user.id);
        res.status(204).end();
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to delete your review" });
    }
});

export { reviewAPI };
