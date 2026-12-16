import style from "./auth-tabs.module.css";

type Tab = "sign-in" | "sign-up";

/** The Sign in / Sign up switch at the top of the card. */
export default function AuthTabs({ active, onChange }: { active: Tab; onChange(tab: Tab): void }) {
  const tab = (value: Tab, label: string) => (
    <button
      type="button"
      role="tab"
      aria-selected={active === value}
      className={active === value ? style["tab-active"] : ""}
      onClick={() => onChange(value)}
    >
      {label}
    </button>
  );

  return (
    <div className={style.tabs} role="tablist" aria-label="Account">
      {tab("sign-in", "Sign in")}
      {tab("sign-up", "Sign up")}
    </div>
  );
}
