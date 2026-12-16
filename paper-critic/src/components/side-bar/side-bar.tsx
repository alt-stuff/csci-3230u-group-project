import { Link, NavLink } from "react-router";
import style from "./side-bar.module.css"
import logo from "../../assets/paper-critic-logo.png"

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `${style["nav-link"]} ${isActive ? style["is-active"] : ""}`
}

export default function Sidebar() {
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
      </aside>
  );
}
