import styles from "./profile.module.css";
import { useState, useEffect } from "react";
import { BookCard, BookGrid } from "./components/book/book";
import { Book } from "./concept/book";
import { Navigate, useParams } from "react-router";
import ProfileHeader from "./components/profile-header/profile-header";
import SignInLock from "./components/sign-in-lock/sign-in-lock";
import useCurrentUser from "./hooks/useCurrentUser";
import useProfile from "./hooks/useProfile";
import type { ProfileChanges, Shelves, UserProfile } from "./concept/profile";

interface ProfileProps extends Shelves {
  // null while loading
  profile: UserProfile | null;
  isOwn: boolean;
  isLocked?: boolean;
  onSaveProfile?: (changes: ProfileChanges) => Promise<void>;
}

// Your own profile at /profile. Shelves come from useShelves in main.tsx.
export function MyProfile(shelves: Shelves) {
  const { user, isLoading } = useCurrentUser();
  const { profile, save } = useProfile(user?.username);

  if (profile instanceof Error) {
    return <p role="alert">{profile.message}</p>;
  }

  return (
    <Profile
      {...shelves}
      profile={profile}
      isOwn
      isLocked={!isLoading && user == null}
      onSaveProfile={save}
    />
  );
}

// Anyone's profile at /profile/:username.
export function PublicProfile() {
  const { username = "" } = useParams();
  const { user } = useCurrentUser();
  const { profile } = useProfile(username);

  if (user && user.username === username) {
    return <Navigate to="/profile" replace />;
  }
  if (profile === null) {
    return <p>Loading profile...</p>;
  }
  if (profile instanceof Error) {
    return <p role="alert">{profile.message}</p>;
  }

  return (
    <Profile
      profile={profile}
      isOwn={false}
      favorites={profile.favorites}
      currentlyReading={profile.currentlyReading}
      completed={profile.completed}
      wantToRead={profile.wantToRead}
    />
  );
}

function Profile({favorites, currentlyReading, completed, wantToRead, profile, isOwn, isLocked = false, onSaveProfile}: ProfileProps) {

  const [activeFilter, setActiveFilter] = useState("all");
  const [books, setBooks] = useState<Book[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const visibleBooks =
    activeFilter === "all" ||
    activeFilter === "favorites" ||
    activeFilter === "currently reading" ||
    activeFilter === "completed" ||
    activeFilter === "new" 
      ? books
      : [];

  useEffect(() => {
    const controller = new AbortController();

    let selectedIsbns: string[] = [];

    if (activeFilter === "all") {
      selectedIsbns = [...new Set([...favorites, ...currentlyReading, ...completed, ...wantToRead])];
    } else if (activeFilter === "favorites") {
      selectedIsbns = favorites;
    } else if (activeFilter === "new") {
      selectedIsbns = wantToRead;
    } else if (activeFilter === "currently reading") {
      selectedIsbns = currentlyReading;
    } else if (activeFilter === "completed") {
      selectedIsbns = completed;
    }
    async function fetchBooks() {
      try {
        setIsLoading(true);
        setError(null);
        const results = await Promise.all(
          selectedIsbns.map(async (isbn) => {
            const response = await fetch(
              `/api/isbn/${encodeURIComponent(isbn)}`,
              { signal: controller.signal }
            );
            if (!response.ok) {
              throw new Error(
                response.status === 404
                  ? `Book with ISBN ${isbn} was not found.`
                  : "Unable to load books."
              );
            }

            const data: unknown = await response.json();
            return Book.fromJSON(data);
          })
        );
        setBooks(results);
      } catch (loadError) {
        if (controller.signal.aborted) return;
        setError(loadError instanceof Error ? loadError.message : "Unable to load books.");
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void fetchBooks();
    return () => controller.abort();
  }, [activeFilter, favorites, currentlyReading, completed, wantToRead]);

  return (
  <div className={styles.profile}>
    {isLocked && (
        <SignInLock text="Login to view your profile"/>
    )}

    <ProfileHeader profile={profile} editable={isOwn} onSave={onSaveProfile} />

    <section>
      <h2>{isOwn ? "My Books" : `${profile?.displayName || profile?.username || "Their"}'s Books`}</h2>

      <div className={styles.filters}>
        <button className={activeFilter === "all" ? styles.active : ""} onClick={() => setActiveFilter("all")}> All Books</button>
        <button className={activeFilter === "favorites" ? styles.active : ""} onClick={() => setActiveFilter("favorites")}> Favorites</button>
        <button className={activeFilter === "new" ? styles.active : ""} onClick={() => setActiveFilter("new")}> Want To Read</button>
        <button className={activeFilter === "currently reading" ? styles.active : ""} onClick={() => setActiveFilter("currently reading")}> Currently Reading</button>
        <button className={activeFilter === "completed" ? styles.active : ""} onClick={() => setActiveFilter("completed")}> Completed</button>
      </div>

      <div className={styles["bookshelf-grid"]}>
        {isLoading && <p>Loading books...</p>}
        {error && <p role="alert">{error}</p>}
        {!isLoading && !error && visibleBooks.length === 0 && <p>Nothing here yet!</p>}

        <BookGrid>
          {!isLoading && !error && visibleBooks.map((book) => (
            <BookCard key={book.isbn} book={book}/>
          ))}
        </BookGrid>
      </div>
    </section>
  </div>
  );
}

export default Profile;