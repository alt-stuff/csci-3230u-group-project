import { useEffect, useState } from "react";
import { fetchProfile, saveProfile, type ProfileChanges, type UserProfile } from "../concept/profile";

// Loads a user's public profile. `save` only works for your own profile.
export default function useProfile(username: string | undefined) {
    const [result, setResult] = useState<{ username: string; profile: UserProfile | Error } | null>(null);

    useEffect(() => {
        if (!username) return;
        const controller = new AbortController();
        fetchProfile(username, controller.signal)
            .then((profile) => setResult({ username, profile }))
            .catch((error: unknown) => {
                if (controller.signal.aborted) return;
                setResult({
                    username,
                    profile: error instanceof Error ? error : new Error("Unable to load profile."),
                });
            });
        return () => controller.abort();
    }, [username]);

    async function save(changes: ProfileChanges) {
        const profile = await saveProfile(changes);
        setResult({ username: profile.username, profile });
    }

    // null while loading, an Error if loading failed.
    const profile = username && result?.username === username ? result.profile : null;
    return { profile, save };
}
