import React from "react";

type AppHeaderProps = {
    onLogoClick?: () => void;
    children?: React.ReactNode;
    dark?: boolean;
};

const AppHeader: React.FC<AppHeaderProps> = ({onLogoClick, children, dark = false}) => {
    return (
        <header className={`sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b px-3 sm:h-20 sm:px-6 ${dark ? "border-ink bg-ink" : "border-line bg-paper"}`}>
            <button type="button" onClick={onLogoClick} className="flex shrink-0 items-center" aria-label="VDU Quiz home">
                <img src="/brand/vdu-quiz-mark.svg" alt="" className="h-9 w-9 sm:hidden" />
                <img src="/brand/vdu-quiz-logo.svg" alt="VDU Quiz" className="hidden h-11 w-auto sm:block" />
            </button>
            <div className="flex min-w-0 flex-1 items-center justify-end gap-2">{children}</div>
        </header>
    );
};

export default AppHeader;
