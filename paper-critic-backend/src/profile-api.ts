import express from "express";
import { requireUser, type AuthedUser } from "./auth.js";
import {
    getProfile,
    SHELF_FIELDS,
    TEXT_FIELDS,
    updateProfile,
    type Profile,
    type ProfileChanges,
} from "./profile-db.js";

const profileAPI = express.Router();

const TEXT_LIMITS: Record<(typeof TEXT_FIELDS)[number], number> = {
    displayName: 50,
    description: 500,
    favouriteGenres: 200,
    wantToGetInto: 200,
};
const MAX_SHELF_SIZE = 500;
const ISBN_PATTERN = /^[0-9Xx-]{10,17}$/;

// Fills in defaults so the frontend always gets every field.
function toPublic(profile: Profile | null, username: string) {
    return {
        username,
        displayName: profile?.displayName ?? "",
        description: profile?.description ?? "",
        favouriteGenres: profile?.favouriteGenres ?? "",
        wantToGetInto: profile?.wantToGetInto ?? "",
        favorites: profile?.favorites ?? [],
        currentlyReading: profile?.currentlyReading ?? [],
        completed: profile?.completed ?? [],
        wantToRead: profile?.wantToRead ?? [],
        exists: profile !== null,
    };
}

// Anyone can view a profile. A user who never saved one gets an empty profile.
profileAPI.get("/profiles/:username", async (req, res) => {
    const username = String(req.params.username);
    try {
        res.json(toPublic(await getProfile(username), username));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to load profile" });
    }
});

// Update your own profile. Send only the fields you want to change.
profileAPI.put("/profile", requireUser, async (req, res) => {
    const user: AuthedUser = res.locals.user;
    const body: Record<string, unknown> = req.body ?? {};
    const changes: ProfileChanges = {};

    for (const field of TEXT_FIELDS) {
        const value = body[field];
        if (value === undefined) continue;
        if (typeof value !== "string" || value.length > TEXT_LIMITS[field]) {
            res.status(400).json({ error: `${field} must be text of at most ${TEXT_LIMITS[field]} characters` });
            return;
        }
        changes[field] = value.trim();
    }

    for (const field of SHELF_FIELDS) {
        const value = body[field];
        if (value === undefined) continue;
        if (
            !Array.isArray(value) ||
            value.length > MAX_SHELF_SIZE ||
            !value.every((isbn) => typeof isbn === "string" && ISBN_PATTERN.test(isbn))
        ) {
            res.status(400).json({ error: `${field} must be a list of ISBNs` });
            return;
        }
        changes[field] = [...new Set(value as string[])];
    }

    if (Object.keys(changes).length === 0) {
        res.status(400).json({ error: "Nothing to update" });
        return;
    }

    try {
        const profile = await updateProfile(user.username, changes);
        res.json(toPublic(profile, user.username));
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Unable to save profile" });
    }
});

export { profileAPI };
