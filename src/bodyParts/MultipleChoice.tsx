import React from "react";
import Answer from "./Answer";

interface MultipleChoiceProps {
    possibleAnswers: string[];
    onSelect: (selectedOption: string) => void;
    selectedOption: string | null;
    correctOption?: string | null;
    selected?: boolean;
}

const MultipleChoice: React.FC<MultipleChoiceProps> = ({possibleAnswers, onSelect, selectedOption, correctOption, selected}: MultipleChoiceProps) => {

    return (
        <div className="mx-auto grid w-full max-w-4xl grid-cols-1 gap-3 px-4 pb-24 sm:grid-cols-2">
            {possibleAnswers.map((answer, index) => (
                <Answer
                    key={index}
                    answer={answer}
                    onClick={() => onSelect(answer)}
                    isSelected={selectedOption === answer}
                    isCorrect={correctOption === null ? null : answer === correctOption}
                    clicked={selected}
                />
            ))}
        </div>
    );
};

export default MultipleChoice;
