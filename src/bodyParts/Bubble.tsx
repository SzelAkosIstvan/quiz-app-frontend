import React from "react";
import {useNavigate} from "react-router-dom";

type BubbleProps = {
    background: string;
    content: string | null;
    linkTo: string;
    text: string | null;
};

const Bubble = ({ background, content, linkTo, text }: BubbleProps) => {
    const navigate = useNavigate();
    const light = background.toLowerCase() === "#e4e4e4" || background.toLowerCase() === "#f4f5f6";

    const handleClick = () => {
        navigate(`/${linkTo}`)
    }

    return (
        <button
            type="button"
            className={`flex min-h-40 w-full flex-col items-center justify-center gap-3 rounded-2xl border p-6 text-center shadow-card transition hover:-translate-y-0.5 sm:min-h-56 ${light ? "border-line bg-paper text-ink" : "border-transparent text-paper"}`}
            style={light ? undefined : {backgroundColor: background}}
            onClick={handleClick}
        >
            {content && <img src={content} alt="" className="h-24 w-24 rounded-full bg-paper object-cover sm:h-28 sm:w-28" />}
            {text && <span className="text-lg font-semibold sm:text-xl">{text}</span>}
        </button>
    );
};

export default Bubble;
