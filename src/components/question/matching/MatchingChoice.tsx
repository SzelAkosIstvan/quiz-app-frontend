import React, { useEffect, useMemo, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faRightLeft, faCheck, faXmark } from "@fortawesome/free-solid-svg-icons";
import "../../../styleSheets/questionStyle.css";

interface MatchPair {
    left: string;
    right: string;
}

interface MatchingChoiceProps {
    possibleAnswers: string[];
    onSubmit: (pairsJson: string) => void;
    correctAnswer?: string | null;
    selected?: boolean;
}

const PAIR_COLORS = ["#0284c7", "#7c3aed", "#059669", "#d97706", "#db2777", "#4f46e5"];

const parsePairsFromAnswers = (items: string[]): MatchPair[] =>
    items
        .map((item) => {
            const parts = item.split(" -> ");
            if (parts.length < 2) return null;
            return {
                left: parts[0].trim(),
                right: parts.slice(1).join(" -> ").trim(),
            };
        })
        .filter((p): p is MatchPair => p !== null);

const parseCorrectPairs = (raw?: string | null, fallback?: MatchPair[]): MatchPair[] | null => {
    if (raw === null || raw === undefined) return null;
    try {
        const parsed = JSON.parse(raw);
        if (
            Array.isArray(parsed) &&
            parsed.every((p) => p && typeof p.left === "string" && typeof p.right === "string")
        ) {
            return parsed;
        }
    } catch {
        // fall through to fallback pairs if raw was non-JSON reveal marker
    }
    return fallback ?? null;
};

const shuffleStrings = (items: string[]): string[] => {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
};

const MatchingChoice: React.FC<MatchingChoiceProps> = ({
    possibleAnswers,
    onSubmit,
    correctAnswer = null,
    selected = false,
}) => {
    const answersKey = JSON.stringify(possibleAnswers);
    const sourcePairs = useMemo(
        () => parsePairsFromAnswers(possibleAnswers),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [answersKey]
    );
    const leftItems = useMemo(() => sourcePairs.map((p) => p.left), [sourcePairs]);

    const [shuffledRights, setShuffledRights] = useState<string[]>(() =>
        shuffleStrings(sourcePairs.map((p) => p.right))
    );
    const [selectedLeft, setSelectedLeft] = useState<number | null>(null);
    // Maps leftIndex -> shuffledRightIndex
    const [pairMap, setPairMap] = useState<Record<number, number>>({});

    useEffect(() => {
        setShuffledRights(shuffleStrings(sourcePairs.map((p) => p.right)));
        setSelectedLeft(null);
        setPairMap({});
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [answersKey]);

    const correctPairs = useMemo(
        () => parseCorrectPairs(correctAnswer, sourcePairs),
        [correctAnswer, sourcePairs]
    );
    const revealed = correctAnswer !== null && correctAnswer !== undefined && correctPairs !== null;
    const locked = selected || revealed;

    const correctMap = useMemo(() => {
        const map: Record<string, string> = {};
        (correctPairs ?? []).forEach((p) => {
            map[p.left.trim().toLowerCase()] = p.right.trim();
        });
        return map;
    }, [correctPairs]);

    const handleLeftClick = (lIdx: number) => {
        if (locked) return;
        setSelectedLeft((prev) => (prev === lIdx ? null : lIdx));
    };

    const handleRightClick = (rIdx: number) => {
        if (locked) return;
        if (selectedLeft !== null) {
            setPairMap((prev) => {
                const next = { ...prev };
                // Ensure 1-to-1 pairing by unassigning previous owner of rIdx
                Object.keys(next).forEach((key) => {
                    const numericKey = Number(key);
                    if (next[numericKey] === rIdx) {
                        delete next[numericKey];
                    }
                });
                next[selectedLeft] = rIdx;
                return next;
            });
            setSelectedLeft(null);
        } else {
            // Tapping a paired right item without a left selection unpairs it
            setPairMap((prev) => {
                const next = { ...prev };
                Object.keys(next).forEach((key) => {
                    const numericKey = Number(key);
                    if (next[numericKey] === rIdx) {
                        delete next[numericKey];
                    }
                });
                return next;
            });
        }
    };

    const findLeftForRight = (rIdx: number): number | null => {
        const found = Object.entries(pairMap).find(([, val]) => val === rIdx);
        return found ? Number(found[0]) : null;
    };

    const allMatched = leftItems.length > 0 && Object.keys(pairMap).length === leftItems.length;

    const handleSubmit = () => {
        if (locked || !allMatched) return;
        const result: MatchPair[] = leftItems.map((left, lIdx) => ({
            left,
            right: shuffledRights[pairMap[lIdx]],
        }));
        onSubmit(JSON.stringify(result));
    };

    return (
        <div className="student-matching-wrapper">
            <div className="student-matching-hint">
                {locked
                    ? revealed
                        ? "Results shown below"
                        : "Pairs submitted!"
                    : "Tap an item on the left, then tap its match on the right"}
            </div>

            <div className="student-matching-columns">
                <div className="student-matching-col">
                    {leftItems.map((left, lIdx) => {
                        const pairedRightIdx = pairMap[lIdx];
                        const isPaired = pairedRightIdx !== undefined;
                        const color = PAIR_COLORS[lIdx % PAIR_COLORS.length];
                        const chosenRight = isPaired ? shuffledRights[pairedRightIdx] : "";
                        const expectedRight = correctMap[left.trim().toLowerCase()];
                        const isCorrect =
                            revealed &&
                            expectedRight !== undefined &&
                            chosenRight.trim().toLowerCase() === expectedRight.toLowerCase();

                        return (
                            <button
                                key={`left-${lIdx}`}
                                type="button"
                                className={`student-match-card ${
                                    selectedLeft === lIdx ? "is-active" : ""
                                } ${
                                    revealed
                                        ? isCorrect
                                            ? "correct"
                                            : "incorrect"
                                        : isPaired
                                        ? "is-paired"
                                        : ""
                                }`}
                                style={
                                    !revealed && isPaired
                                        ? { borderColor: color }
                                        : undefined
                                }
                                onClick={() => handleLeftClick(lIdx)}
                                disabled={locked}
                            >
                                <span
                                    className="match-badge"
                                    style={{ backgroundColor: color }}
                                >
                                    {lIdx + 1}
                                </span>
                                <span className="match-card-text">
                                    <span>{left}</span>
                                    {revealed && !isCorrect && expectedRight && (
                                        <small className="match-expected">
                                            <FontAwesomeIcon icon={faRightLeft} /> {expectedRight}
                                        </small>
                                    )}
                                </span>
                                {revealed && (
                                    <FontAwesomeIcon icon={isCorrect ? faCheck : faXmark} />
                                )}
                            </button>
                        );
                    })}
                </div>

                <div className="student-matching-col">
                    {shuffledRights.map((right, rIdx) => {
                        const ownerLeftIdx = findLeftForRight(rIdx);
                        const isPaired = ownerLeftIdx !== null;
                        const color = isPaired
                            ? PAIR_COLORS[ownerLeftIdx % PAIR_COLORS.length]
                            : undefined;

                        return (
                            <button
                                key={`right-${rIdx}`}
                                type="button"
                                className={`student-match-card ${
                                    isPaired && !revealed ? "is-paired" : ""
                                }`}
                                style={
                                    !revealed && isPaired && color
                                        ? { borderColor: color }
                                        : undefined
                                }
                                onClick={() => handleRightClick(rIdx)}
                                disabled={locked}
                            >
                                {isPaired && color && (
                                    <span
                                        className="match-badge"
                                        style={{ backgroundColor: color }}
                                    >
                                        {ownerLeftIdx + 1}
                                    </span>
                                )}
                                <span className="match-card-text">{right}</span>
                            </button>
                        );
                    })}
                </div>
            </div>

            <div className="student-matching-actions">
                {!locked && Object.keys(pairMap).length > 0 && (
                    <button
                        type="button"
                        className="student-reset-btn"
                        onClick={() => {
                            setPairMap({});
                            setSelectedLeft(null);
                        }}
                    >
                        Reset
                    </button>
                )}
                <button
                    type="button"
                    className="student-submit-btn"
                    onClick={handleSubmit}
                    disabled={locked || !allMatched}
                >
                    {selected && !revealed ? "Pairs Submitted!" : "Submit Pairs"}
                </button>
            </div>
        </div>
    );
};

export default MatchingChoice;