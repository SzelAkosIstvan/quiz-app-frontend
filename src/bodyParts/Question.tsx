import React from "react";
import {useResolvedImage} from "../ui/useResolvedImage";
import StatusBanner from "../ui/StatusBanner";

interface QuestionProps {
    question: string;
    visualUrl?: string | null;
}

const Question: React.FC<QuestionProps> = ({question, visualUrl}) => {
    const {url, failed, loading} = useResolvedImage(visualUrl);

    return (
        <div className="mx-auto flex w-full max-w-4xl flex-col items-center gap-4 px-4 py-6 text-center sm:py-10">
            <h1 className="text-2xl font-semibold leading-tight sm:text-4xl">{question}</h1>
            {loading && <StatusBanner tone="info">Loading question image…</StatusBanner>}
            {failed && <StatusBanner tone="error">The question image could not be loaded.</StatusBanner>}
            {url && (
                <img src={url} alt="Question related" className="max-h-72 w-full rounded-xl border border-line object-contain bg-paper" />
            )}
        </div>
    );
};

export default Question;
