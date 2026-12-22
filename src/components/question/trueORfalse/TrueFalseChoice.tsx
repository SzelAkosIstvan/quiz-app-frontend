import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import "../../../styleSheets/questionStyle.css";

interface TrueFalseChoiceProps {
    possibleAnswers?: string[];
    onSelect: (selectedOption: string) => void;
    correctOption?: string | null;
    selected?: boolean;
}

const TrueFalseChoice: React.FC<TrueFalseChoiceProps> = ({
    possibleAnswers = ["True", "False"],
    onSelect,
    correctOption = null,
    selected = false,
}) => {
    const [pickedOption, setPickedOption] = useState<string | null>(null);
    const answersKey = JSON.stringify(possibleAnswers);

    useEffect(() => {
        setPickedOption(null);
    }, [answersKey]);

    const options = possibleAnswers.length === 2 ? possibleAnswers : ["True", "False"];
    const revealed = correctOption !== null && correctOption !== undefined;

    const handleClick = (option: string) => {
        if (selected || revealed) return;
        setPickedOption(option);
        onSelect(option);
    };

    const getCardClass = (option: string) => {
        const lower = option.trim().toLowerCase();
        const isTrue = lower === "true";
        const isPicked = pickedOption?.trim().toLowerCase() === lower;
        const isCorrect = revealed && correctOption!.trim().toLowerCase() === lower;

        const classes = ["student-tf-btn", isTrue ? "student-tf-true" : "student-tf-false"];
        if (isPicked) classes.push("selected");
        if (revealed) {
            if (isCorrect) classes.push("correct");
            else if (isPicked) classes.push("incorrect");
        }
        return classes.join(" ");
    };

    return (
        <div className="student-tf-grid">
            {options.map((option) => {
                const isTrue = option.trim().toLowerCase() === "true";
                return (
                    <button
                        key={option}
                        type="button"
                        className={getCardClass(option)}
                        onClick={() => handleClick(option)}
                        disabled={selected || revealed}
                    >
                        <span className="student-tf-icon">
                            <FontAwesomeIcon icon={isTrue ? faCheck : faXmark} />
                        </span>
                        <span>{option}</span>
                    </button>
                );
            })}
        </div>
    );
};

export default TrueFalseChoice;