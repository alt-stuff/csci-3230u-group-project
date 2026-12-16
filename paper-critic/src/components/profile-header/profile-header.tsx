import style from "./profile-header.module.css";

type ProfileHeaderProps = {
  name?: string;
  description?: string;
  favouriteGenres?: string;
  wantToGetInto?: string;
  onEditClick?: () => void;
  onFavouriteGenresChange?: (value: string) => void;
  onWantToGetIntoChange?: (value: string) => void;
};

export default function ProfileHeader({
  name = "Reader",
  description = "No description yet.",
  favouriteGenres,
  wantToGetInto,
  onEditClick,
  onFavouriteGenresChange,
  onWantToGetIntoChange,
}: ProfileHeaderProps) {
  return (
    <section className={style.header} aria-label="Profile">
      <div className={style.identity}>
        <span className={style.avatar} aria-hidden="true">
          <svg viewBox="0 0 24 24" width="64" height="64" fill="currentColor">
            <circle cx="12" cy="8" r="4" />
            <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6z" />
          </svg>
        </span>

        <div className={style["name-row"]}>
          <h1 className={style.name}>{name}</h1>
          <button type="button" className={style.edit} onClick={onEditClick} aria-label="Edit profile" title="Edit profile">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 20h9" />
              <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z" />
            </svg>
          </button>
        </div>

        <p className={style.description}>{description}</p>
      </div>

      <div className={style.preferences}>
        <label className={style.field}>
          <span>My favourite genres are...</span>
          <input
            type="text"
            placeholder="Fantasy, mystery, sci-fi"
            defaultValue={favouriteGenres}
            onChange={(e) => onFavouriteGenresChange?.(e.target.value)}
          />
        </label>

        <label className={style.field}>
          <span>I want to get into...</span>
          <input
            type="text"
            placeholder="Poetry, classics"
            defaultValue={wantToGetInto}
            onChange={(e) => onWantToGetIntoChange?.(e.target.value)}
          />
        </label>
      </div>
    </section>
  );
}
