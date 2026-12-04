import type { ButtonHTMLAttributes, ReactNode } from "react";
import { Link, type LinkProps } from "react-router";
import styles from "./Button.module.css";

type Variant = "default" | "primary" | "danger";

function classes(variant: Variant, extra?: string) {
  return [styles.button, variant !== "default" && styles[variant], extra].filter(Boolean).join(" ");
}

export function Button({
  variant = "default",
  className,
  type = "button",
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type={type} className={classes(variant, className)} {...props} />;
}

/** A link styled as a button. `disabled` renders it inert. */
export function ButtonLink({
  variant = "default",
  className,
  disabled,
  ...props
}: LinkProps & { variant?: Variant; disabled?: boolean }) {
  if (disabled) {
    return (
      <span className={classes(variant, className)} aria-disabled="true" role="link">
        {props.children as ReactNode}
      </span>
    );
  }
  return <Link className={classes(variant, className)} {...props} />;
}
