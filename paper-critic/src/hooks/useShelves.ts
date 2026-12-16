import { useEffect, useRef, useState } from "react";
import useCurrentUser from "./useCurrentUser";
import { fetchProfile, pickShelves, saveProfile, SHELVES, type ShelfName, type Shelves } from "../concept/profile";

// Shelves saved in this browser (used when logged out).
function readLocal(): Shelves {
    return Object.fromEntries(
        SHELVES.map((shelf) => {
            try {
                const saved: unknown = JSON.parse(localStorage.getItem(shelf) ?? "[]");
                return [shelf, Array.isArray(saved) ? saved.filter((v) => typeof v === "string") : []];
            } catch {
                return [shelf, []];
            }
        }),
    ) as Shelves;
}

// The reading shelves (favorites, currently reading, ...).
// Signed in: stored in your profile in the database.
// Logged out: stored in this browser, and copied into your profile the
// first time you sign in (if your profile's shelves are still empty).
export default function useShelves() {
    const { user, isLoading } = useCurrentUser();
    const username = user?.username;
    const [shelves, setShelvesState] = useState<Shelves>(readLocal);
    const shelvesRef = useRef(shelves);
    const [syncError, setSyncError] = useState<string | null>(null);

    function setShelves(next: Shelves) {
        shelvesRef.current = next;
        setShelvesState(next);
    }

    useEffect(() => {
        if (isLoading) return;
        let cancelled = false;

        async function load() {
            const local = readLocal();
            if (!username) {
                if (!cancelled) setShelves(local);
                return;
            }
            try {
                const profile = await fetchProfile(username);
                const remoteEmpty = SHELVES.every((shelf) => profile[shelf].length === 0);
                const localHasBooks = SHELVES.some((shelf) => local[shelf].length > 0);
                const result = remoteEmpty && localHasBooks ? await saveProfile(local) : profile;
                if (!cancelled) {
                    setShelves(pickShelves(result));
                    setSyncError(null);
                }
            } catch (error) {
                if (!cancelled) setSyncError(error instanceof Error ? error.message : "Unable to load your shelves.");
            }
        }

        void load();
        return () => {
            cancelled = true;
        };
    }, [username, isLoading]);

    function toggle(shelf: ShelfName, isbn: string) {
        const current = shelvesRef.current[shelf];
        const next = current.includes(isbn) ? current.filter((id) => id !== isbn) : [...current, isbn];
        setShelves({ ...shelvesRef.current, [shelf]: next });

        if (username) {
            saveProfile({ [shelf]: next }).then(
                () => setSyncError(null),
                (error: unknown) => setSyncError(error instanceof Error ? error.message : "Unable to save."),
            );
        } else {
            localStorage.setItem(shelf, JSON.stringify(next));
        }
    }

    return {
        shelves,
        syncError,
        favorites: shelves.favorites,
        toggleFavorite: (isbn: string) => toggle("favorites", isbn),
        currentlyReading: shelves.currentlyReading,
        toggleCurrentlyReading: (isbn: string) => toggle("currentlyReading", isbn),
        completed: shelves.completed,
        toggleCompleted: (isbn: string) => toggle("completed", isbn),
        wantToRead: shelves.wantToRead,
        toggleWantToRead: (isbn: string) => toggle("wantToRead", isbn),
    };
}
