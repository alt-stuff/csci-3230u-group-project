import type { ReactNode } from "react";
import { Link } from "react-router";
import style from "./auth-card.module.css";
import logo from "../../assets/paper-critic-logo.png";

/** Centred card with the logo, a title and subtitle. */
export default function AuthCard({ title, subtitle, children }: { title: string; subtitle: string; children: ReactNode }) {
  return (
    <div className={style.page}>
      <div className={style.card}>
        <Link to="/" className={style.logo}>
          <img src={logo} width="150" alt="Papercritic home" />
        </Link>

        <h1 className={style.title}>{title}</h1>
        <p className={style.subtitle}>{subtitle}</p>

        {children}
      </div>
    </div>
  );
}
