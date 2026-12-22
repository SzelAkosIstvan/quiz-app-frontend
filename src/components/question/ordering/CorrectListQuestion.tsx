import React, { useState } from "react";
import ImageUpload from "../ImageUpload";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowUp,
    faArrowDown,
    faGripVertical,
    faPlus,
    faXmark,
    faDeleteLeft,
} from "@fortawesome/free-solid-svg-icons";

interface OrderQuestionProps {
    question: string;
    possibleAns?: string[];
    imageURL: string | null;
    setQuestion: (question: string) => void;
    setAnswer: (ansIndex: number, answer: string) => void;
    setAnswers?: (answers: string[]) => void;
    setCorrectAns?: (correctAns: string) => void;
    setImage: (image: string | null) => void;
    deleteQuestion: () => void;
}

const CorrectListQuestion: React.FC<OrderQuestionProps> = ({
    question,
    possibleAns = ["", "", "", ""],
    imageURL = null,
    setQuestion,
    setAnswer,
    setAnswers,
    setCorrectAns,
    setImage,
    deleteQuestion,
}) => {
    const [isLeaving, setIsLeaving] = useState(false);
    const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
    const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

    const handleExit = () => {
        setIsLeaving(true);
        setTimeout(() => {
            deleteQuestion();
        }, 400);
    };

    // Syncs updated array to parent whether parent uses setAnswers or per-index setAnswer
    const applyOrderUpdate = (nextAnswers: string[]) => {
        if (setAnswers) {
            setAnswers(nextAnswers);
        } else {
            nextAnswers.forEach((val, idx) => {
                if (possibleAns[idx] !== val) {
                    setAnswer(idx, val);
                }
            });
        }
        setCorrectAns?.(JSON.stringify(nextAnswers));
    };

    const handleTextChange = (index: number, value: string) => {
        const nextAnswers = [...possibleAns];
        nextAnswers[index] = value;
        setAnswer(index, value);
        setCorrectAns?.(JSON.stringify(nextAnswers));
    };

    const moveItem = (fromIndex: number, toIndex: number) => {
        if (toIndex < 0 || toIndex >= possibleAns.length || fromIndex === toIndex) return;
        const nextAnswers = [...possibleAns];
        const [moved] = nextAnswers.splice(fromIndex, 1);
        nextAnswers.splice(toIndex, 0, moved);
        applyOrderUpdate(nextAnswers);
    };

    const addStep = () => {
        if (possibleAns.length >= 6) return;
        const nextAnswers = [...possibleAns, ""];
        if (setAnswers) {
            setAnswers(nextAnswers);
        } else {
            setAnswer(possibleAns.length, "");
        }
        setCorrectAns?.(JSON.stringify(nextAnswers));
    };

    const removeStep = (index: number) => {
        if (possibleAns.length <= 2 || !setAnswers) return;
        const nextAnswers = possibleAns.filter((_, i) => i !== index);
        setAnswers(nextAnswers);
        setCorrectAns?.(JSON.stringify(nextAnswers));
    };

    // Drag-and-drop handlers
    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        // Don't hijack text selection inside an active input
        if (document.activeElement?.tagName === "INPUT") {
            e.preventDefault();
            return;
        }
        setDraggedIdx(index);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        e.preventDefault();
        if (dragOverIdx !== index) {
            setDragOverIdx(index);
        }
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
        e.preventDefault();
        if (draggedIdx !== null && draggedIdx !== dropIndex) {
            moveItem(draggedIdx, dropIndex);
        }
        setDraggedIdx(null);
        setDragOverIdx(null);
    };

    const handleDragEnd = () => {
        setDraggedIdx(null);
        setDragOverIdx(null);
    };

    return (
        <div className={`new-question ${isLeaving ? "disappear-animation" : "appear-animation"}`}>
            <div className="question-answer-container">
                <input
                    type="text"
                    className="new-question-title"
                    onChange={(e) => setQuestion(e.target.value)}
                    value={question}
                    placeholder="Enter your ordering question (arrange in correct order)"
                />

                <div className="order-hint">
                    Set items in the correct sequence from <strong>1st</strong> to{" "}
                    <strong>{possibleAns.length}th</strong> (shuffled automatically for students)
                </div>

                <div className="order-list">
                    {possibleAns.map((answer, index) => (
                        <div
                            key={index}
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDrop={(e) => handleDrop(e, index)}
                            onDragEnd={handleDragEnd}
                            className={`order-item ${draggedIdx === index ? "is-dragging" : ""} ${
                                dragOverIdx === index && draggedIdx !== index ? "drag-over" : ""
                            }`}
                        >
                            <span className="order-drag-handle" title="Drag to reorder">
                                <FontAwesomeIcon icon={faGripVertical} />
                            </span>

                            <span className="order-rank-badge">{index + 1}</span>

                            <input
                                type="text"
                                className="new-question-answer order-input"
                                onChange={(e) => handleTextChange(index, e.target.value)}
                                value={answer}
                                placeholder={`Step ${index + 1}`}
                            />

                            <div className="order-controls">
                                <button
                                    type="button"
                                    className="order-move-btn"
                                    onClick={() => moveItem(index, index - 1)}
                                    disabled={index === 0}
                                    title="Move up"
                                >
                                    <FontAwesomeIcon icon={faArrowUp} />
                                </button>
                                <button
                                    type="button"
                                    className="order-move-btn"
                                    onClick={() => moveItem(index, index + 1)}
                                    disabled={index === possibleAns.length - 1}
                                    title="Move down"
                                >
                                    <FontAwesomeIcon icon={faArrowDown} />
                                </button>
                                {setAnswers && possibleAns.length > 2 && (
                                    <button
                                        type="button"
                                        className="order-move-btn order-remove-step"
                                        onClick={() => removeStep(index)}
                                        title="Remove step"
                                    >
                                        <FontAwesomeIcon icon={faXmark} />
                                    </button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>

                {setAnswers && possibleAns.length < 6 && (
                    <button type="button" className="add-order-step" onClick={addStep}>
                        <FontAwesomeIcon icon={faPlus} /> Add step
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

export default CorrectListQuestion;