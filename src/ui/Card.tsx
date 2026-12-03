import React from "react";

type CardProps = React.HTMLAttributes<HTMLDivElement>;

const Card: React.FC<CardProps> = ({className = "", children, ...rest}) => {
    return (
        <div className={`rounded-2xl border border-line bg-paper shadow-card ${className}`} {...rest}>
            {children}
        </div>
    );
};

export default Card;
