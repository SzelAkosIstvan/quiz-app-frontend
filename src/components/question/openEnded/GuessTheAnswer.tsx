import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import "../../../styleSheets/questionStyle.css";

interface GuessTheAnswerProps {
    onSubmit: (answer: string) => void;
    selected?: boolean;
    correctAnswer?: string | null;
    questionKey?: string;
}

const normalizeOpenText = (value: string): string =>
    value.trim().replace(/\s+/g, " ");

const parseOpenAnswers = (raw: string | null | undefined): string[] => {
    if (!raw) return [];
    return raw
        .split(",")
        .map(normalizeOpenText)
        .filter((item) => item.length > 0);
};

// Exported so other views (e.g. teacher review/results) can reuse the exact same check
export const matchesOpenAnswer = (
    correctRaw: string | null | undefined,
    submitted: string
): boolean => {
    const cleanedSubmitted = normalizeOpenText(submitted).toLowerCase();
    if (!cleanedSubmitted) return false;

    return parseOpenAnswers(correctRaw).some(
        (accepted) => accepted.toLowerCase() === cleanedSubmitted
    );
};

const GuessTheAnswer: React.FC<GuessTheAnswerProps> = ({
    onSubmit,
    selected = false,
    correctAnswer = null,
    questionKey = "",
}) => {
    const [answer, setAnswer] = useState("");
    const [submittedAnswer, setSubmittedAnswer] = useState("");

    useEffect(() => {
        setAnswer("");
        setSubmittedAnswer("");
    }, [questionKey]);

    const revealed = correctAnswer !== null && correctAnswer !== undefined;
    const locked = selected || revealed;
    const acceptedAnswers = parseOpenAnswers(correctAnswer);
    const hasSubmitted = submittedAnswer.length > 0;
    const isCorrect =
        revealed && hasSubmitted && matchesOpenAnswer(correctAnswer, submittedAnswer);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const cleaned = normalizeOpenText(answer);
        if (locked || !cleaned) return;

        setSubmittedAnswer(cleaned);
        onSubmit(cleaned);
    };

    const inputStateClass = revealed
        ? isCorrect
            ? "correct"
            : "incorrect"
        : "";

    return (
        <form className="student-guess-wrapper" onSubmit={handleSubmit}>
            <input
                type="text"
                className={`student-guess ${inputStateClass}`}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
                placeholder="Type your answer..."
                disabled={locked}
            />

            {revealed && (
                <div
                    className={`student-guess-feedback ${
                        isCorrect ? "correct" : "incorrect"
                    }`}
                >
                    <FontAwesomeIcon icon={isCorrect ? faCheck : faXmark} />{" "}
                    {isCorrect ? (
                        <span>Correct!</span>
                    ) : acceptedAnswers.length > 0 ? (
                        <span>
                            {hasSubmitted ? "Not quite." : "No answer submitted."}{" "}
                            Accepted answer{acceptedAnswers.length > 1 ? "s" : ""}:{" "}
                            <strong>{acceptedAnswers.join(", ")}</strong>
                        </span>
                    ) : (
                        <span>No expected answer was set for this question.</span>
                    )}
                </div>
            )}

            <button
                type="submit"
                className="student-submit-btn"
                disabled={locked || normalizeOpenText(answer).length === 0}
            >
                {selected && !revealed ? "Answer Submitted!" : "Submit Answer"}
            </button>
        </form>
    );
};

export default GuessTheAnswer;