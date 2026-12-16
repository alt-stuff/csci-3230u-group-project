import { useState, type FormEvent } from "react";
import { Link } from "react-router";
import type { ProfileChanges, UserProfile } from "../../concept/profile";
import style from "./profile-header.module.css";

type ProfileHeaderProps = {
  // null while loading, or when logged out on your own page.
  profile: UserProfile | null;
  // Your own profile: shows the edit pencil and your public link.
  editable?: boolean;
  onSave?: (changes: ProfileChanges) => Promise<void>;
};

export default function ProfileHeader({ profile, editable = false, onSave }: ProfileHeaderProps) {
  const [isEditing, setIsEditing] = useState(false);

  const name = profile?.displayName || profile?.username || "Reader";

  return (
    <section className={style.header} aria-label="Profile">
      <div className={style.identity}>
        <span className={style.avatar} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6z" />
          </svg>
        </span>

        {!isEditing && (
          <>
            <div className={style["name-row"]}>
              <h1 className={style.name}>{name}</h1>
              {editable && profile && (
                <button
                  type="button"
                  className={style.edit}
                  onClick={() => setIsEditing(true)}
                  aria-label="Edit profile"
                  title="Edit profile"
                >
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 20h9" />
                    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
                  </svg>
                </button>
              )}
            </div>
            {profile && <p className={style.username}>@{profile.username}</p>}
            <p className={style.description}>{profile?.description || "No description yet."}</p>
            {editable && profile && (
              <Link className={style["public-link"]} to={`/profile/${encodeURIComponent(profile.username)}`}>
                View your public profile
              </Link>
            )}
          </>
        )}
      </div>

      {isEditing && profile && onSave ? (
        <EditForm profile={profile} onSave={onSave} onDone={() => setIsEditing(false)} />
      ) : (
        <div className={style.preferences}>
          <div className={style.field}>
            <span>My favourite genres are...</span>
            <p className={style.value}>{profile?.favouriteGenres || "Not shared yet."}</p>
          </div>
          <div className={style.field}>
            <span>I want to get into...</span>
            <p className={style.value}>{profile?.wantToGetInto || "Not shared yet."}</p>
          </div>
        </div>
      )}
    </section>
  );
}

function EditForm({ profile, onSave, onDone }: {
  profile: UserProfile;
  onSave: (changes: ProfileChanges) => Promise<void>;
  onDone: () => void;
}) {
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const text = (key: string) => String(form.get(key) ?? "");

    setIsSaving(true);
    setError("");
    try {
      await onSave({
        displayName: text("displayName"),
        description: text("description"),
        favouriteGenres: text("favouriteGenres"),
        wantToGetInto: text("wantToGetInto"),
      });
      onDone();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Unable to save profile.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <form className={style.preferences} onSubmit={(event) => void handleSubmit(event)}>
      <label className={style.field}>
        <span>Display name</span>
        <input name="displayName" type="text" maxLength={50} placeholder={profile.username} defaultValue={profile.displayName} />
      </label>

      <label className={style.field}>
        <span>About you</span>
        <textarea name="description" maxLength={500} rows={3} placeholder="A few words about what you read" defaultValue={profile.description} />
      </label>

      <label className={style.field}>
        <span>My favourite genres are...</span>
        <input name="favouriteGenres" type="text" maxLength={200} placeholder="Fantasy, mystery, sci-fi" defaultValue={profile.favouriteGenres} />
      </label>

      <label className={style.field}>
        <span>I want to get into...</span>
        <input name="wantToGetInto" type="text" maxLength={200} placeholder="Poetry, classics" defaultValue={profile.wantToGetInto} />
      </label>

      {error && <p role="alert" className={style.error}>{error}</p>}

      <div className={style.buttons}>
        <button className={style.save} type="submit" disabled={isSaving}>
          {isSaving ? "Saving…" : "Save profile"}
        </button>
        <button className={style.cancel} type="button" disabled={isSaving} onClick={onDone}>
          Cancel
        </button>
      </div>
    </form>
  );
}
