import React, { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import "../../../styleSheets/questionStyle.css";

interface FillTheBlankProps {
    questionString: string;
    onSubmit: (answer: string) => void;
    correctAnswer?: string | null;
    selected?: boolean;
}

const parseExpectedBlanks = (raw?: string | null): string[] | null => {
    if (raw === null || raw === undefined) return null;
    try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
        // plain single-string answer
    }
    return [String(raw)];
};

const FillTheBlank: React.FC<FillTheBlankProps> = ({
    questionString,
    onSubmit,
    correctAnswer = null,
    selected = false,
}) => {
    const parts = useMemo(() => questionString.split(/(_{3,})/g), [questionString]);
    const blankCount = useMemo(
        () => Math.max(parts.filter((part) => /^_{3,}$/.test(part)).length, 1),
        [parts]
    );

    const [values, setValues] = useState<string[]>(() => Array(blankCount).fill(""));

    useEffect(() => {
        setValues(Array(blankCount).fill(""));
    }, [questionString, blankCount]);

    const expected = parseExpectedBlanks(correctAnswer);
    const revealed = expected !== null;
    const locked = selected || revealed;

    const handleChange = (index: number, nextValue: string) => {
        setValues((prev) => prev.map((v, i) => (i === index ? nextValue : v)));
    };

    const allFilled = values.every((v) => v.trim().length > 0);

    const handleSubmit = (e?: React.FormEvent) => {
        e?.preventDefault();
        if (locked || !allFilled) return;
        onSubmit(JSON.stringify(values.map((v) => v.trim())));
    };

    const hasInlineMarker = parts.some((part) => /^_{3,}$/.test(part));
    let blankCursor = 0;

    return (
        <form className="student-blank-wrapper" onSubmit={handleSubmit}>
            <div className="student-blank-sentence">
                {hasInlineMarker ? (
                    parts.map((part, idx) => {
                        if (!/^_{3,}$/.test(part)) {
                            return <span key={idx}>{part}</span>;
                        }
                        const currentIdx = blankCursor++;
                        const expectedWord = expected?.[currentIdx] ?? "";
                        const isCorrect =
                            revealed &&
                            values[currentIdx].trim().toLowerCase() ===
                                expectedWord.trim().toLowerCase();

                        return (
                            <span key={idx} className="student-blank-slot">
                                <input
                                    type="text"
                                    className={`student-blank-input ${
                                        revealed ? (isCorrect ? "correct" : "incorrect") : ""
                                    }`}
                                    value={values[currentIdx] ?? ""}
                                    onChange={(e) => handleChange(currentIdx, e.target.value)}
                                    placeholder={`Blank #${currentIdx + 1}`}
                                    disabled={locked}
                                />
                                {revealed && (
                                    <span
                                        className={`student-blank-badge ${
                                            isCorrect ? "correct" : "incorrect"
                                        }`}
                                    >
                                        <FontAwesomeIcon icon={isCorrect ? faCheck : faXmark} />
                                        {!isCorrect && expectedWord && ` ${expectedWord}`}
                                    </span>
                                )}
                            </span>
                        );
                    })
                ) : (
                    <>
                        <p>{questionString}</p>
                        <input
                            type="text"
                            className={`student-blank-input ${
                                revealed
                                    ? values[0].trim().toLowerCase() ===
                                      (expected?.[0] ?? "").trim().toLowerCase()
                                        ? "correct"
                                        : "incorrect"
                                    : ""
                            }`}
                            value={values[0] ?? ""}
                            onChange={(e) => handleChange(0, e.target.value)}
                            placeholder="Type the missing word"
                            disabled={locked}
                        />
                    </>
                )}
            </div>

            <button
                type="submit"
                className="student-submit-btn"
                disabled={locked || !allFilled}
            >
                {selected && !revealed ? "Answer Submitted!" : "Submit Answer"}
            </button>
        </form>
    );
};

export default FillTheBlank;