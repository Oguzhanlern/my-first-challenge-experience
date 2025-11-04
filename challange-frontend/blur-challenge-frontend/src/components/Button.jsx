import React from "react";

/**
 * Props:
 * - variant: "blue" | "white" | "green" (default: "blue")
 * - icon: ReactNode (optional)
 * - iconPosition: "left" | "right" (default: "left")
 * - fullWidth: boolean
 * - as: element/component (örn: Link) — default "button"
 * - className, disabled, type, onClick, title, children, ...rest
 */
export default function Button({
    variant = "blue",
    icon,
    iconPosition = "left",
    fullWidth = false,
    className = "",
    disabled = false,
    type = "button",
    as: Component = "button",
    onClick,
    title,
    children,
    ...rest
}) {
    const base =
        "btn group transition-colors duration-200 border focus:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2";
    const width = fullWidth ? "w-full" : "";
    const disabledCls = disabled
        ? "!bg-base-200 !text-base-content/70 !border-base-300 opacity-100 cursor-not-allowed"
        : "";

    const theme =
        variant === "white"
            ? "bg-base-100 text-primary border-primary hover:bg-primary hover:text-primary-content"
            : variant === "green"
                ? "bg-success text-success-content border-success hover:bg-base-100 hover:text-success"
                : // blue (default)
                "bg-primary text-primary-content border-primary hover:bg-base-100 hover:text-primary";

    const cls = [base, theme, width, disabledCls, className]
        .filter(Boolean)
        .join(" ");

    const IconWrap = icon ? (
        <span
            className={`inline-flex items-center ${children ? (iconPosition === "right" ? "ml-2" : "mr-2") : ""
                } transition-transform duration-200 group-hover:scale-110`}
            aria-hidden="true"
        >
            {icon}
        </span>
    ) : null;

    return (
        <Component
            type={Component === "button" ? type : undefined}
            className={cls}
            onClick={onClick}
            disabled={Component === "button" ? disabled : undefined}
            title={title}
            {...rest}
        >
            {iconPosition === "left" && IconWrap}
            {children}
            {iconPosition === "right" && IconWrap}
        </Component>
    );
}
