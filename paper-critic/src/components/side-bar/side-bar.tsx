import { Link, NavLink, useNavigate } from "react-router";
import style from "./side-bar.module.css"
import logo from "../../assets/paper-critic-logo.png"
import { signOut } from "aws-amplify/auth";
import useCurrentUser from "../../hooks/useCurrentUser";

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `${style["nav-link"]} ${isActive ? style["is-active"] : ""}`
}

export default function Sidebar() {
  const navigate = useNavigate();
  const { user, isLoading } = useCurrentUser();

  const UserCard = isLoading ? {
        Name: "...",
        onLogoutClick: undefined
      } : user ? {
        Name: user.username,
        onLogoutClick: () => { void signOut(); navigate("/"); }
      } : undefined;

  const onAccountClick = UserCard? undefined : () => navigate("/login");


  return (
    <aside className={style.sidebar}>
        <Link className={style.logo} to="/">
            <img src={logo} width="150" height="auto" alt="Papercritic Home Page" />
          {/* <span>papercritic</span> */}


        </Link>

        <nav className={style["side-nav"]}>
          <NavLink className={navLinkClass} to="/" end>Discover</NavLink>
          <NavLink className={navLinkClass} to="/profile">Profile</NavLink>
        </nav>

        <div className={style["account-row"]}>
          <button type="button" className={style.account} onClick={onAccountClick}>
            <span className={style.avatar} aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                <circle cx="12" cy="8" r="4" />
                <path d="M4 20c0-4 3.6-6 8-6s8 2 8 6z" />
              </svg>
            </span>
            <span className={style["account-name"]}>
              {UserCard?.Name || "Log in"}
            </span>
          </button>

          {UserCard?.onLogoutClick && (
            <button type="button" className={style.logout} onClick={UserCard.onLogoutClick} aria-label="Log out" title="Log out">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
            </button>
          )}
        </div>
      </aside>
  );
}
