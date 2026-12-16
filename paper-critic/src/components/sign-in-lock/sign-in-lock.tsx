import { Link } from "react-router";
import BlurOverlay from "../blur-overlay/blur-overlay";

import styles from "./sign-in-lock.module.css";

export default function SignInLock({text}:{text:string}) {
    return (<BlurOverlay>
                <p className={styles["locked-text"]}>{text}</p>
                <Link className={styles.button} to="/login">Log in</Link>
            </BlurOverlay>)
    
}
