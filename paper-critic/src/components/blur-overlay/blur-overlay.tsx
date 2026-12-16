import type { PropsWithChildren } from "react";
import style from "./blur-overlay.module.css";

// Covers its nearest positioned parent with a frosted blur, and centres
// whatever is passed in (a message, a button) on top of it.
export default function BlurOverlay({ children }: PropsWithChildren) {
    return (
        <div className={style["blur-overlay"]}>
            <div className={style.content}>{children}</div>
        </div>
    );
}
