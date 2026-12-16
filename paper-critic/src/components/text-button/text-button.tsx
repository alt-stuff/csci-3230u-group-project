import type { ComponentProps } from "react";
import style from "./text-button.module.css";

/** A button that looks like a green text link. */
export default function TextButton({ className = "", ...props }: ComponentProps<"button">) {
  return <button type="button" className={`${style["text-button"]} ${className}`} {...props} />;
}
