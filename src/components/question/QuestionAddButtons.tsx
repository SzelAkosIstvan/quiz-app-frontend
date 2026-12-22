import React, { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faPlus,
    faListOl,
    faLink,
    faPenToSquare,
    faCircleHalfStroke,
} from "@fortawesome/free-solid-svg-icons";

interface QuestionAddButtonsProps {
    addOpenQuestion: () => void;
    addClosedQuestion: () => void;
    addOrderQuestion?: () => void;
    addMatchingQuestion?: () => void;
    addFillBlankQuestion?: () => void;
    addTrueFalseQuestion?: () => void;
}

const QuestionAddButtons: React.FC<QuestionAddButtonsProps> = ({
    addOpenQuestion,
    addClosedQuestion,
    addOrderQuestion,
    addMatchingQuestion,
    addFillBlankQuestion,
    addTrueFalseQuestion,
}) => {
    const [isOpen, setIsOpen] = useState(false);

    const extraQuestionTypes = [
        {
            id: "order",
            label: "Order Answers",
            subtitle: "Arrange items in sequence",
            icon: faListOl,
            accent: "#0ea5e9",
            onClick: addOrderQuestion,
        },
        {
            id: "matching",
            label: "Pairing / Matching",
            subtitle: "Connect related pairs",
            icon: faLink,
            accent: "#8b5cf6",
            onClick: addMatchingQuestion,
        },
        {
            id: "filltheblanks",
            label: "Fill in the Blank",
            subtitle: "Complete missing words",
            icon: faPenToSquare,
            accent: "#f59e0b",
            onClick: addFillBlankQuestion,
        },
        {
            id: "truefalse",
            label: "True or False",
            subtitle: "Quick binary choice",
            icon: faCircleHalfStroke,
            accent: "#10b981",
            onClick: addTrueFalseQuestion,
        },
    ];

    const handleSelectType = (callback?: () => void) => {
        callback?.();
        setIsOpen(false);
    };

    return (
        <div className="quiz-buttons">
            <button type="button" className="add-new-question" onClick={addOpenQuestion}>
                Add Open-ended question
            </button>
            <button type="button" className="add-new-question" onClick={addClosedQuestion}>
                Add Closed-ended question
            </button>

            <div
                className={`question-bubble-menu ${isOpen ? "is-open" : ""}`}
                onMouseEnter={() => setIsOpen(true)}
                onMouseLeave={() => setIsOpen(false)}
            >
                {/* Hover / Tap Popover with the 4 New Question Types */}
                <div className="question-bubble-popover" role="menu">
                    <div className="question-bubble-popover-title">More Question Types</div>
                    {extraQuestionTypes.map((type, idx) => (
                        <button
                            key={type.id}
                            type="button"
                            role="menuitem"
                            className="question-type-option"
                            style={{ transitionDelay: isOpen ? `${idx * 35}ms` : "0ms" }}
                            onClick={() => handleSelectType(type.onClick)}
                        >
                            <span
                                className="question-type-icon"
                                style={{ backgroundColor: type.accent }}
                            >
                                <FontAwesomeIcon icon={type.icon} />
                            </span>
                            <span className="question-type-text">
                                <strong>{type.label}</strong>
                                <small>{type.subtitle}</small>
                            </span>
                        </button>
                    ))}
                </div>

                {/* 3D Winter Trigger Bubble */}
                <button
                    type="button"
                    className="question-type-bubble"
                    aria-label="More question types"
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen((prev) => !prev)}
                >
                    <span className="question-type-bubble-gloss" aria-hidden="true" />
                    <FontAwesomeIcon icon={faPlus} className="question-type-bubble-plus" />
                </button>
            </div>
        </div>
    );
};

export default QuestionAddButtons;