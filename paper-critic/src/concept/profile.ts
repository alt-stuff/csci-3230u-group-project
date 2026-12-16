import { authHeader, errorMessage } from "./auth-header";

export const SHELVES = ["favorites", "currentlyReading", "completed", "wantToRead"] as const;
export type ShelfName = (typeof SHELVES)[number];
export type Shelves = Record<ShelfName, string[]>;

export interface UserProfile extends Shelves {
    username: string;
    displayName: string;
    description: string;
    favouriteGenres: string;
    wantToGetInto: string;
    // false if this user has never saved anything
    exists: boolean;
}

export type ProfileChanges = Partial<
    Pick<UserProfile, "displayName" | "description" | "favouriteGenres" | "wantToGetInto"> & Shelves
>;

function parseProfile(value: unknown): UserProfile {
    if (typeof value !== "object" || value === null) {
        throw new TypeError("Profile data must be a JSON object.");
    }
    const data = value as Record<string, unknown>;
    const text = (key: string) => (typeof data[key] === "string" ? (data[key] as string) : "");
    const list = (key: string) =>
        Array.isArray(data[key]) ? (data[key] as unknown[]).filter((v): v is string => typeof v === "string") : [];

    return {
        username: text("username"),
        displayName: text("displayName"),
        description: text("description"),
        favouriteGenres: text("favouriteGenres"),
        wantToGetInto: text("wantToGetInto"),
        favorites: list("favorites"),
        currentlyReading: list("currentlyReading"),
        completed: list("completed"),
        wantToRead: list("wantToRead"),
        exists: data.exists === true,
    };
}

export function pickShelves(profile: Shelves): Shelves {
    return Object.fromEntries(SHELVES.map((shelf) => [shelf, profile[shelf]])) as Shelves;
}

// Anyone's profile; no login needed.
export async function fetchProfile(username: string, signal?: AbortSignal): Promise<UserProfile> {
    const response = await fetch(`/api/profiles/${encodeURIComponent(username)}`, signal ? { signal } : {});
    if (!response.ok) {
        throw new Error(await errorMessage(response, "Unable to load profile."));
    }
    return parseProfile(await response.json());
}

// Saves the given fields of the signed-in user's profile and returns the whole profile.
export async function saveProfile(changes: ProfileChanges): Promise<UserProfile> {
    const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json", ...(await authHeader()) },
        body: JSON.stringify(changes),
    });
    if (!response.ok) {
        throw new Error(await errorMessage(response, "Unable to save profile."));
    }
    return parseProfile(await response.json());
}
