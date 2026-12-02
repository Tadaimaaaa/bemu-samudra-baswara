import Link from "next/link";
import type { ReactNode } from "react";

type ButtonVariant = "primary" | "secondary" | "secondary-dark";

interface BaseButtonProps {
  children: ReactNode;
  variant?: ButtonVariant;
  className?: string;
}

interface LinkButtonProps extends BaseButtonProps {
  href: string;
  onClick?: never;
  type?: never;
  disabled?: never;
}

interface NativeButtonProps extends BaseButtonProps {
  href?: never;
  onClick?: () => void;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

export type ButtonProps = LinkButtonProps | NativeButtonProps;

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-gold-500 text-navy-950 border border-gold-500 hover:bg-gold-400 hover:border-gold-400 font-semibold",
  secondary:
    "bg-transparent text-navy-800 border border-navy-800 hover:bg-navy-800 hover:text-paper font-medium",
  "secondary-dark":
    "bg-transparent text-paper border border-paper/45 hover:border-gold-500 hover:text-gold-500 font-medium",
};

const BASE_CLASSES =
  "inline-flex min-h-[44px] items-center justify-center gap-2 rounded-sm px-5 py-2.5 text-sm leading-none transition-colors duration-200";

export function Button(props: ButtonProps) {
  const variant = props.variant ?? "primary";
  const classes = `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${props.className ?? ""}`.trim();

  if (typeof props.href === "string") {
    return (
      <Link href={props.href} className={classes}>
        {props.children}
      </Link>
    );
  }

  return (
    <button
      type={props.type ?? "button"}
      onClick={props.onClick}
      disabled={props.disabled}
      className={classes}
    >
      {props.children}
    </button>
  );
}
