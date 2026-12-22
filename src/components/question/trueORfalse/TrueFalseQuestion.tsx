import React, { useState } from "react";
import ImageUpload from "../ImageUpload";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark, faDeleteLeft } from "@fortawesome/free-solid-svg-icons";

interface TrueFalseQuestionProps {
    question: string;
    correctAnswer?: string;
    imageURL: string | null;
    setQuestion: (question: string) => void;
    setCorrectAns: (correctAns: "True" | "False") => void;
    setImage: (image: string | null) => void;
    deleteQuestion: () => void;
}

const TrueFalseQuestion: React.FC<TrueFalseQuestionProps> = ({
    question,
    correctAnswer = "",
    imageURL = null,
    setQuestion,
    setCorrectAns,
    setImage,
    deleteQuestion,
}) => {
    const [isLeaving, setIsLeaving] = useState(false);

    const handleExit = () => {
        setIsLeaving(true);
        setTimeout(() => {
            deleteQuestion();
        }, 400);
    };

    return (
        <div className={`new-question ${isLeaving ? "disappear-animation" : "appear-animation"}`}>
            <div className="question-answer-container">
                <input
                    type="text"
                    className="new-question-title"
                    onChange={(e) => setQuestion(e.target.value)}
                    value={question}
                    placeholder="Enter a statement (e.g. The Earth revolves around the Sun)"
                />

                <div className="tf-options">
                    <button
                        type="button"
                        className={`tf-choice-btn tf-true ${correctAnswer === "True" ? "is-selected" : ""}`}
                        onClick={() => setCorrectAns("True")}
                    >
                        <span className="tf-choice-icon">
                            <FontAwesomeIcon icon={faCheck} />
                        </span>
                        <span>True</span>
                    </button>

                    <button
                        type="button"
                        className={`tf-choice-btn tf-false ${correctAnswer === "False" ? "is-selected" : ""}`}
                        onClick={() => setCorrectAns("False")}
                    >
                        <span className="tf-choice-icon">
                            <FontAwesomeIcon icon={faXmark} />
                        </span>
                        <span>False</span>
                    </button>
                </div>
            </div>

            <ImageUpload url={imageURL} setUrl={setImage} />

            <button type="button" className="remove-question" onClick={handleExit}>
                <FontAwesomeIcon icon={faDeleteLeft} className="remove-button-icon" />
            </button>
        </div>
    );
};

export default TrueFalseQuestion;