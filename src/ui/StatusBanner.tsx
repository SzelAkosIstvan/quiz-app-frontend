import React from "react";

type StatusBannerProps = {
    tone?: "error" | "info" | "success" | "empty";
    children: React.ReactNode;
};

const tones: Record<NonNullable<StatusBannerProps["tone"]>, string> = {
    error: "border-primary/30 bg-primary/10 text-primary",
    info: "border-info/30 bg-info/10 text-info",
    success: "border-success/30 bg-success/10 text-success",
    empty: "border-line bg-surface text-muted",
};

const StatusBanner: React.FC<StatusBannerProps> = ({tone = "info", children}) => {
    return (
        <div role="status" className={`rounded-lg border px-4 py-3 text-sm leading-relaxed ${tones[tone]}`}>
            {children}
        </div>
    );
};

export default StatusBanner;
