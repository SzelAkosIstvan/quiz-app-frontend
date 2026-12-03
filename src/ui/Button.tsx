import React from "react";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
    variant?: "primary" | "secondary" | "ghost" | "dark" | "danger";
};

const variants: Record<NonNullable<ButtonProps["variant"]>, string> = {
    primary: "bg-primary text-paper hover:opacity-90",
    secondary: "bg-info text-paper hover:opacity-90",
    ghost: "bg-transparent text-ink hover:bg-surface",
    dark: "bg-ink text-paper hover:opacity-90",
    danger: "bg-paper text-primary border border-primary hover:bg-primary hover:text-paper",
};

const Button: React.FC<ButtonProps> = ({variant = "primary", className = "", type = "button", children, ...rest}) => {
    return (
        <button
            type={type}
            className={`inline-flex items-center justify-center gap-2 rounded-md px-4 py-2.5 text-sm font-semibold tracking-wide transition disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
            {...rest}
        >
            {children}
        </button>
    );
};

export default Button;
