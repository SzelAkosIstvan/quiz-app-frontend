import React, { useEffect, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
    faArrowUp,
    faArrowDown,
    faGripVertical,
    faCheck,
    faXmark,
} from "@fortawesome/free-solid-svg-icons";
import "../../../styleSheets/questionStyle.css";

interface OrderChoiceProps {
    possibleAnswers: string[];
    onSubmit: (orderedAnswer: string) => void;
    correctOrder?: string | null;
    selected?: boolean;
}

const shuffleArray = (arr: string[]): string[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

const parseStringArray = (raw?: string | null): string[] | null => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        return Array.isArray(parsed) ? parsed.map(String) : null;
    } catch {
        return null;
    }
};

const OrderChoice: React.FC<OrderChoiceProps> = ({
    possibleAnswers,
    onSubmit,
    correctOrder = null,
    selected = false,
}) => {
    const answersKey = JSON.stringify(possibleAnswers);
    const [items, setItems] = useState<string[]>(() =>
        shuffleArray(possibleAnswers.filter((a) => a.trim() !== ""))
    );
    const [draggedIdx, setDraggedIdx] = useState<number | null>(null);
    const [dragOverIdx, setDragOverIdx] = useState<number | null>(null);

    useEffect(() => {
        setItems(shuffleArray(possibleAnswers.filter((a) => a.trim() !== "")));
        setDraggedIdx(null);
        setDragOverIdx(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [answersKey]);

    const expectedOrder = parseStringArray(correctOrder);
    const revealed = expectedOrder !== null;
    const locked = selected || revealed;

    const moveItem = (fromIndex: number, toIndex: number) => {
        if (locked || toIndex < 0 || toIndex >= items.length || fromIndex === toIndex) return;
        setItems((prev) => {
            const next = [...prev];
            const [moved] = next.splice(fromIndex, 1);
            next.splice(toIndex, 0, moved);
            return next;
        });
    };

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        if (locked) {
            e.preventDefault();
            return;
        }
        setDraggedIdx(index);
        e.dataTransfer.effectAllowed = "move";
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>, index: number) => {
        if (locked) return;
        e.preventDefault();
        if (dragOverIdx !== index) setDragOverIdx(index);
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, dropIndex: number) => {
        if (locked) return;
        e.preventDefault();
        if (draggedIdx !== null && draggedIdx !== dropIndex) {
            moveItem(draggedIdx, dropIndex);
        }
        setDraggedIdx(null);
        setDragOverIdx(null);
    };

    const handleSubmit = () => {
        if (locked) return;
        onSubmit(JSON.stringify(items));
    };

    return (
        <div className="student-order-wrapper">
            <div className="student-order-list">
                {items.map((item, index) => {
                    const isSlotCorrect = revealed
                        ? expectedOrder![index]?.trim().toLowerCase() === item.trim().toLowerCase()
                        : null;
                    const actualPos = revealed
                        ? expectedOrder!.findIndex(
                              (val) => val.trim().toLowerCase() === item.trim().toLowerCase()
                          )
                        : -1;

                    return (
                        <div
                            key={`${item}-${index}`}
                            draggable={!locked}
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDrop={(e) => handleDrop(e, index)}
                            onDragEnd={() => {
                                setDraggedIdx(null);
                                setDragOverIdx(null);
                            }}
                            className={`student-order-item ${
                                draggedIdx === index ? "is-dragging" : ""
                            } ${dragOverIdx === index && draggedIdx !== index ? "drag-over" : ""} ${
                                isSlotCorrect === true
                                    ? "correct"
                                    : isSlotCorrect === false
                                    ? "incorrect"
                                    : ""
                            }`}
                        >
                            {!locked && (
                                <span className="order-drag-handle" aria-hidden="true">
                                    <FontAwesomeIcon icon={faGripVertical} />
                                </span>
                            )}

                            <span className="order-rank-badge">{index + 1}</span>
                            <span className="student-order-text">{item}</span>

                            {revealed ? (
                                <span className="student-order-feedback">
                                    <FontAwesomeIcon icon={isSlotCorrect ? faCheck : faXmark} />
                                    {!isSlotCorrect && actualPos !== -1 && (
                                        <small>#{actualPos + 1}</small>
                                    )}
                                </span>
                            ) : (
                                <div className="order-controls">
                                    <button
                                        type="button"
                                        className="order-move-btn"
                                        onClick={() => moveItem(index, index - 1)}
                                        disabled={locked || index === 0}
                                        aria-label="Move up"
                                    >
                                        <FontAwesomeIcon icon={faArrowUp} />
                                    </button>
                                    <button
                                        type="button"
                                        className="order-move-btn"
                                        onClick={() => moveItem(index, index + 1)}
                                        disabled={locked || index === items.length - 1}
                                        aria-label="Move down"
                                    >
                                        <FontAwesomeIcon icon={faArrowDown} />
                                    </button>
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {revealed && (
                <div className="student-reveal-note">
                    <strong>Correct order:</strong> {expectedOrder!.join(" → ")}
                </div>
            )}

            <button
                type="button"
                className="student-submit-btn"
                onClick={handleSubmit}
                disabled={locked || items.length === 0}
            >
                {selected && !revealed ? "Order Submitted!" : "Submit Order"}
            </button>
        </div>
    );
};

export default OrderChoice;