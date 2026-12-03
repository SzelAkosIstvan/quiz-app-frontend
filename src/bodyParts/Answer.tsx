import React, {useEffect, useState} from "react";

interface AnswerProps {
    answer: string;
    onClick?: () => void;
    isSelected: boolean;
    isCorrect: boolean | null;
    clicked?: boolean;
}

const Answer: React.FC<AnswerProps> = ({answer, onClick, isSelected, isCorrect, clicked}: AnswerProps) => {
    const [slcted, setSlcted] = useState<boolean>(isSelected);

    const click = () => {
        onClick?.();
        setSlcted(true);
    }

    useEffect(() => {
        if(!clicked) {
            setSlcted(false);
        }
    }, [clicked]);

    useEffect(() => {
        setSlcted(false);
    }, [answer]);

    const tone = slcted && isCorrect === true
        ? "border-success bg-success text-paper"
        : slcted && isCorrect === false
            ? "border-primary bg-primary text-paper"
            : slcted
                ? "border-ink bg-ink text-paper"
                : "border-line bg-paper text-ink hover:border-info";

    return (
        <button
            className={`min-h-16 w-full rounded-xl border px-4 py-3 text-left text-base font-semibold transition disabled:cursor-not-allowed sm:min-h-20 sm:text-lg ${tone}`}
            onClick={click}
            disabled={clicked}
        >
            {answer}
        </button>
    );
};

export default Answer;
