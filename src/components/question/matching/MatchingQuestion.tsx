import React, { useState } from "react";
import ImageUpload from "../ImageUpload";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faRightLeft,
    faPlus,
    faXmark,
    faDeleteLeft,
} from "@fortawesome/free-solid-svg-icons";

export interface MatchPair {
    left: string;
    right: string;
}

interface MatchingQuestionProps {
    question: string;
    pairs?: MatchPair[];
    imageURL: string | null;
    setQuestion: (question: string) => void;
    setPairs: (pairs: MatchPair[]) => void;
    setImage: (image: string | null) => void;
    deleteQuestion: () => void;
}

const MatchingQuestion: React.FC<MatchingQuestionProps> = ({
    question,
    pairs = [
        { left: "", right: "" },
        { left: "", right: "" },
        { left: "", right: "" },
    ],
    imageURL = null,
    setQuestion,
    setPairs,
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

    const handlePairChange = (index: number, side: "left" | "right", value: string) => {
        const updated = pairs.map((pair, i) =>
            i === index ? { ...pair, [side]: value } : pair
        );
        setPairs(updated);
    };

    const addPair = () => {
        if (pairs.length >= 6) return;
        setPairs([...pairs, { left: "", right: "" }]);
    };

    const removePair = (index: number) => {
        if (pairs.length <= 2) return;
        setPairs(pairs.filter((_, i) => i !== index));
    };

    return (
        <div className={`new-question ${isLeaving ? "disappear-animation" : "appear-animation"}`}>
            <div className="question-answer-container">
                <input
                    type="text"
                    className="new-question-title"
                    onChange={(e) => setQuestion(e.target.value)}
                    value={question}
                    placeholder="Enter prompt (e.g. Match each term with its definition)"
                />

                <div className="order-hint">
                    Enter matching pairs side-by-side (shuffled automatically for students)
                </div>

                <div className="matching-list">
                    {pairs.map((pair, index) => (
                        <div className="matching-row" key={index}>
                            <span className="order-rank-badge">{index + 1}</span>

                            <input
                                type="text"
                                className="new-question-answer matching-input"
                                value={pair.left}
                                onChange={(e) => handlePairChange(index, "left", e.target.value)}
                                placeholder={`Item ${index + 1}`}
                            />

                            <span className="matching-link-icon" aria-hidden="true">
                                <FontAwesomeIcon icon={faRightLeft} />
                            </span>

                            <input
                                type="text"
                                className="new-question-answer matching-input"
                                value={pair.right}
                                onChange={(e) => handlePairChange(index, "right", e.target.value)}
                                placeholder={`Match ${index + 1}`}
                            />

                            {pairs.length > 2 && (
                                <button
                                    type="button"
                                    className="order-move-btn order-remove-step"
                                    onClick={() => removePair(index)}
                                    title="Remove pair"
                                >
                                    <FontAwesomeIcon icon={faXmark} />
                                </button>
                            )}
                        </div>
                    ))}
                </div>

                {pairs.length < 6 && (
                    <button type="button" className="add-order-step" onClick={addPair}>
                        <FontAwesomeIcon icon={faPlus} /> Add pair
                    </button>
                )}
            </div>

            <ImageUpload url={imageURL} setUrl={setImage} />

            <button type="button" className="remove-question" onClick={handleExit}>
                <FontAwesomeIcon icon={faDeleteLeft} className="remove-button-icon" />
            </button>
        </div>
    );
};

export default MatchingQuestion;