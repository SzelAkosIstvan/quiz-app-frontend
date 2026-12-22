import React, { useRef, useState } from "react";
import ImageUpload from "../ImageUpload";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faPenToSquare, faDeleteLeft } from "@fortawesome/free-solid-svg-icons";

interface FillBlankQuestionProps {
    question: string;
    blanks?: string[];
    imageURL: string | null;
    setQuestion: (question: string) => void;
    setBlanks: (blanks: string[]) => void;
    setImage: (image: string | null) => void;
    deleteQuestion: () => void;
}

const countBlanks = (text: string): number => {
    const matches = text.match(/_{3,}/g);
    return Math.max(matches ? matches.length : 0, 1);
};

const FillBlankQuestion: React.FC<FillBlankQuestionProps> = ({
    question,
    blanks = [""],
    imageURL = null,
    setQuestion,
    setBlanks,
    setImage,
    deleteQuestion,
}) => {
    const [isLeaving, setIsLeaving] = useState(false);
    const titleInputRef = useRef<HTMLInputElement>(null);

    const handleExit = () => {
        setIsLeaving(true);
        setTimeout(() => {
            deleteQuestion();
        }, 400);
    };

    const syncBlanksWithText = (nextText: string) => {
        setQuestion(nextText);
        const requiredCount = countBlanks(nextText);
        if (requiredCount !== blanks.length) {
            const resized = Array.from({ length: requiredCount }, (_, i) => blanks[i] ?? "");
            setBlanks(resized);
        }
    };

    const insertBlankAtCursor = () => {
        const input = titleInputRef.current;
        if (!input) {
            const appended = question ? `${question.trimEnd()} ___` : "___";
            syncBlanksWithText(appended);
            return;
        }

        const start = input.selectionStart ?? question.length;
        const end = input.selectionEnd ?? question.length;
        const prefix = question.slice(0, start);
        const suffix = question.slice(end);
        const needsLeadingSpace = prefix.length > 0 && !/\s$/.test(prefix);
        const needsTrailingSpace = suffix.length > 0 && !/^\s/.test(suffix);
        const insertion = `${needsLeadingSpace ? " " : ""}___${needsTrailingSpace ? " " : ""}`;

        const nextText = `${prefix}${insertion}${suffix}`;
        syncBlanksWithText(nextText);

        requestAnimationFrame(() => {
            input.focus();
            const cursorPos = start + insertion.length;
            input.setSelectionRange(cursorPos, cursorPos);
        });
    };

    const handleBlankChange = (index: number, value: string) => {
        const updated = [...blanks];
        updated[index] = value;
        setBlanks(updated);
    };

    const detectedBlanks = (question.match(/_{3,}/g) || []).length;

    return (
        <div className={`new-question ${isLeaving ? "disappear-animation" : "appear-animation"}`}>
            <div className="question-answer-container">
                <div className="fill-blank-header">
                    <input
                        ref={titleInputRef}
                        type="text"
                        className="new-question-title"
                        onChange={(e) => syncBlanksWithText(e.target.value)}
                        value={question}
                        placeholder="Type a sentence using ___ for each blank (e.g. Water boils at ___ °C)"
                    />
                    <button
                        type="button"
                        className="insert-blank-btn"
                        onClick={insertBlankAtCursor}
                        title="Insert a blank (___) at cursor"
                    >
                        <FontAwesomeIcon icon={faPenToSquare} /> Insert Blank
                    </button>
                </div>

                <div className="order-hint">
                    {detectedBlanks === 0
                        ? "Tip: Add ___ in your sentence where the student should type the missing word"
                        : `${detectedBlanks} blank${detectedBlanks > 1 ? "s" : ""} detected — enter the expected answer${detectedBlanks > 1 ? "s" : ""} in order`}
                </div>

                <div className="fill-blank-answers">
                    {blanks.map((answer, index) => (
                        <div className="fill-blank-row" key={index}>
                            <span className="order-rank-badge">#{index + 1}</span>
                            <input
                                type="text"
                                className="new-question-answer"
                                value={answer}
                                onChange={(e) => handleBlankChange(index, e.target.value)}
                                placeholder={`Correct word/phrase for blank #${index + 1}`}
                            />
                        </div>
                    ))}
                </div>
            </div>

            <ImageUpload url={imageURL} setUrl={setImage} />

            <button type="button" className="remove-question" onClick={handleExit}>
                <FontAwesomeIcon icon={faDeleteLeft} className="remove-button-icon" />
            </button>
        </div>
    );
};

export default FillBlankQuestion;