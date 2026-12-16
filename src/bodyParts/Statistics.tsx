import React from "react";

export type QuestionType =
    | "open"
    | "closed"
    | "ordered"
    | "matching"
    | "filltheblanks"
    | "truefalse";

type MatchPair = {
    left: string;
    right: string;
};

type StatisticsProps = {
    question: string;
    options?: string[];
    votes: Record<string, number>;
    correctAnswer?: string | null;
    questionType?: QuestionType;
};

type OptionTheme = {
    letter: string;
    bg: string;
    light: string;
    border: string;
};

const OPTION_THEMES: OptionTheme[] = [
    { letter: "A", bg: "#ef4444", light: "rgba(239, 68, 68, 0.14)", border: "#dc2626" },
    { letter: "B", bg: "#3b82f6", light: "rgba(59, 130, 246, 0.14)", border: "#2563eb" },
    { letter: "C", bg: "#f59e0b", light: "rgba(245, 158, 11, 0.14)", border: "#d97706" },
    { letter: "D", bg: "#10b981", light: "rgba(16, 185, 129, 0.14)", border: "#059669" },
];

const TRUE_THEME: OptionTheme = {
    letter: "T",
    bg: "#10b981",
    light: "rgba(16, 185, 129, 0.14)",
    border: "#059669",
};

const FALSE_THEME: OptionTheme = {
    letter: "F",
    bg: "#ef4444",
    light: "rgba(239, 68, 68, 0.14)",
    border: "#dc2626",
};

const TYPE_LABELS: Record<QuestionType, string> = {
    closed: "Feleletválasztós",
    truefalse: "Igaz / Hamis",
    open: "Nyitott kérdés",
    ordered: "Sorrendbe állítás",
    matching: "Párosítás",
    filltheblanks: "Hiányos szöveg",
};

const normalizeText = (value: string): string =>
    value.trim().replace(/\s+/g, " ");

const parseOpenAnswers = (raw: string | null | undefined): string[] => {
    if (!raw) return [];
    return raw
        .split(",")
        .map(normalizeText)
        .filter((item) => item.length > 0);
};

const parseStringArray = (raw: string | null | undefined): string[] | null => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) return null;
        if (
            !parsed.every(
                (item) => typeof item === "string" || typeof item === "number"
            )
        ) {
            return null;
        }
        return parsed.map((item) => String(item));
    } catch {
        return null;
    }
};

const parsePairList = (raw: string | null | undefined): MatchPair[] | null => {
    if (!raw) return null;
    try {
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed) || parsed.length === 0) return null;
        const pairs: MatchPair[] = [];
        for (const entry of parsed) {
            if (
                !entry ||
                typeof entry !== "object" ||
                entry.left == null ||
                entry.right == null
            ) {
                return null;
            }
            const left = normalizeText(String(entry.left));
            const right = normalizeText(String(entry.right));
            if (!left || !right) return null;
            pairs.push({ left, right });
        }
        return pairs;
    } catch {
        return null;
    }
};

const pairListToMap = (pairs: MatchPair[]): Map<string, string> | null => {
    const map = new Map<string, string>();
    for (const pair of pairs) {
        const leftKey = normalizeText(pair.left).toLowerCase();
        const rightVal = normalizeText(pair.right).toLowerCase();
        if (!leftKey || !rightVal || map.has(leftKey)) return null;
        map.set(leftKey, rightVal);
    }
    return map;
};

const parseFormattedMatchingPairs = (rawKey: string): MatchPair[] | null => {
    const fromJson = parsePairList(rawKey);
    if (fromJson) return fromJson;

    const segments = rawKey
        .split(" | ")
        .map((s) => s.trim())
        .filter((s) => s.length > 0);
    if (segments.length === 0) return null;

    const pairs: MatchPair[] = [];
    for (const seg of segments) {
        const sepIdx = seg.indexOf(" ↔ ");
        if (sepIdx === -1) return null;
        const left = normalizeText(seg.slice(0, sepIdx));
        const right = normalizeText(seg.slice(sepIdx + 3));
        if (!left || !right) return null;
        pairs.push({ left, right });
    }
    return pairs;
};

const mapsEqual = (
    a: Map<string, string> | null,
    b: Map<string, string> | null
): boolean => {
    if (!a || !b || a.size !== b.size) return false;
    let equal = true;
    a.forEach((value, key) => {
        if (b.get(key) !== value) {
            equal = false;
        }
    });
    return equal;
};

const detectQuestionType = (
    question: string,
    options: string[],
    votes: Record<string, number>,
    correctAnswer: string | null,
    explicitType?: QuestionType
): QuestionType => {
    if (explicitType) return explicitType;
    if (/_{3,}/.test(question)) return "filltheblanks";

    if (
        options.length >= 2 &&
        options.every((opt) => opt && opt.includes(" -> "))
    ) {
        return "matching";
    }
    if (
        options.length === 2 &&
        options.every(
            (opt) =>
                opt && ["true", "false"].includes(opt.trim().toLowerCase())
        )
    ) {
        return "truefalse";
    }
    if (options.length === 1) return "open";

    if (parsePairList(correctAnswer)) return "matching";
    if (parseStringArray(correctAnswer)) return "ordered";

    const voteKeys = Object.keys(votes);
    if (voteKeys.some((k) => k.includes(" ↔ ") || k.includes(" | "))) {
        return "matching";
    }
    if (voteKeys.some((k) => k.includes(" → "))) {
        return "ordered";
    }
    if (options.length === 3 || options.length >= 5) return "ordered";

    return "closed";
};

const isSubmissionCorrect = (
    type: QuestionType,
    correctAnswer: string | null,
    submittedKey: string
): boolean => {
    if (correctAnswer === null || correctAnswer === undefined) return false;

    switch (type) {
        case "open": {
            const cleaned = normalizeText(submittedKey).toLowerCase();
            if (!cleaned) return false;
            return parseOpenAnswers(correctAnswer).some(
                (accepted) => accepted.toLowerCase() === cleaned
            );
        }
        case "ordered": {
            const expected = parseStringArray(correctAnswer);
            if (!expected) return false;
            const submitted =
                parseStringArray(submittedKey) ?? submittedKey.split(" → ");
            if (expected.length !== submitted.length) return false;
            return expected.every(
                (item, idx) =>
                    normalizeText(item).toLowerCase() ===
                    normalizeText(submitted[idx]).toLowerCase()
            );
        }
        case "filltheblanks": {
            const expected = parseStringArray(correctAnswer) ?? [correctAnswer];
            const parsedSubmitted = parseStringArray(submittedKey);
            if (expected.length === 1) {
                const candidate =
                    parsedSubmitted && parsedSubmitted.length === 1
                        ? parsedSubmitted[0]
                        : submittedKey;
                return (
                    normalizeText(candidate).toLowerCase() ===
                    normalizeText(expected[0]).toLowerCase()
                );
            }
            const submitted = parsedSubmitted ?? submittedKey.split(",");
            if (expected.length !== submitted.length) return false;
            return expected.every(
                (item, idx) =>
                    normalizeText(item).toLowerCase() ===
                    normalizeText(submitted[idx]).toLowerCase()
            );
        }
        case "matching": {
            const expectedPairs = parsePairList(correctAnswer);
            const submittedPairs = parseFormattedMatchingPairs(submittedKey);
            if (!expectedPairs || !submittedPairs) return false;
            return mapsEqual(
                pairListToMap(expectedPairs),
                pairListToMap(submittedPairs)
            );
        }
        default:
            return (
                normalizeText(submittedKey).toLowerCase() ===
                normalizeText(correctAnswer).toLowerCase()
            );
    }
};

const canonicalVoteKey = (type: QuestionType, rawKey: string): string => {
    if (type === "matching") {
        const pairs = parseFormattedMatchingPairs(rawKey);
        const map = pairs ? pairListToMap(pairs) : null;
        if (map) {
            return Array.from(map.entries())
                .sort((a, b) => a[0].localeCompare(b[0]))
                .map(([l, r]) => `${l}↔${r}`)
                .join("|");
        }
    }
    if (type === "ordered") {
        const items = parseStringArray(rawKey) ?? rawKey.split(" → ");
        return items.map((s) => normalizeText(s).toLowerCase()).join(" → ");
    }
    if (type === "filltheblanks") {
        const items = parseStringArray(rawKey);
        if (items) {
            return items.map((s) => normalizeText(s).toLowerCase()).join(", ");
        }
        return normalizeText(rawKey)
            .split(",")
            .map((s) => normalizeText(s).toLowerCase())
            .join(", ");
    }
    return normalizeText(rawKey).toLowerCase();
};

const getChoiceTheme = (
    type: QuestionType,
    label: string,
    index: number
): OptionTheme => {
    if (type === "truefalse") {
        const lower = label.trim().toLowerCase();
        if (lower === "true") return TRUE_THEME;
        if (lower === "false") return FALSE_THEME;
    }
    return OPTION_THEMES[index % OPTION_THEMES.length];
};

const Statistics = ({
    question,
    options = [],
    votes = {},
    correctAnswer = null,
    questionType,
}: StatisticsProps) => {
    const resolvedType = detectQuestionType(
        question,
        options,
        votes,
        correctAnswer,
        questionType
    );
    const hasRevealedCorrect =
        correctAnswer !== null && correctAnswer !== undefined;
    const isChoiceType =
        resolvedType === "closed" || resolvedType === "truefalse";

    // Build question title (renders inline blank badges for filltheblanks)
    const blankExpected =
        resolvedType === "filltheblanks"
            ? parseStringArray(correctAnswer) ??
              (hasRevealedCorrect && correctAnswer.trim()
                  ? [correctAnswer.trim()]
                  : [])
            : [];

    const renderQuestionHeading = () => {
        if (resolvedType !== "filltheblanks") {
            return question;
        }
        const parts = question.split(/(_{3,})/g);
        let blankIndex = 0;

        return parts.map((part, idx) => {
            if (/^_{3,}$/.test(part)) {
                const value = hasRevealedCorrect
                    ? blankExpected[blankIndex]
                    : undefined;
                blankIndex++;
                return (
                    <span
                        key={`blank-${idx}`}
                        style={{
                            display: "inline-block",
                            minWidth: "76px",
                            padding: "2px 12px",
                            margin: "0 4px",
                            borderRadius: "8px",
                            textAlign: "center",
                            fontSize: "1.3rem",
                            backgroundColor: value ? "#d1fae5" : "#f1f5f9",
                            color: value ? "#065f46" : "#64748b",
                            border: value
                                ? "2px solid #059669"
                                : "2px dashed #94a3b8",
                            verticalAlign: "baseline",
                        }}
                    >
                        {value || "____"}
                    </span>
                );
            }
            return <React.Fragment key={`txt-${idx}`}>{part}</React.Fragment>;
        });
    };

    // --- Choice view data (closed / truefalse) ---
    const choiceOptions =
        options.length > 0
            ? options.filter((opt) => opt && opt.trim().length > 0)
            : Object.keys(votes);

    const choiceItems = choiceOptions.map((label, index) => {
        const normalizedKey = label.trim().toLowerCase();
        const count = votes[normalizedKey] ?? 0;
        const isCorrect =
            hasRevealedCorrect &&
            isSubmissionCorrect(resolvedType, correctAnswer, label);
        const theme = getChoiceTheme(resolvedType, label, index);
        return { label, count, isCorrect, theme };
    });

    // --- Non-choice view data (open / ordered / matching / filltheblanks) ---
    const groupedMap = new Map<
        string,
        {
            label: string;
            count: number;
            isCorrect: boolean;
            matchingPairs: MatchPair[] | null;
        }
    >();

    if (!isChoiceType) {
        Object.entries(votes).forEach(([rawKey, rawCount]) => {
            const count = Number(rawCount) || 0;
            if (count <= 0) return;
            const groupKey = canonicalVoteKey(resolvedType, rawKey);
            const existing = groupedMap.get(groupKey);
            if (existing) {
                existing.count += count;
            } else {
                const orderedParsed =
                    resolvedType === "ordered"
                        ? parseStringArray(rawKey)
                        : null;
                const fillParsed =
                    resolvedType === "filltheblanks"
                        ? parseStringArray(rawKey)
                        : null;
                const matchingPairs =
                    resolvedType === "matching"
                        ? parseFormattedMatchingPairs(rawKey)
                        : null;
                const displayLabel = orderedParsed
                    ? orderedParsed.join(" → ")
                    : fillParsed
                    ? fillParsed.join(", ")
                    : rawKey.trim();

                groupedMap.set(groupKey, {
                    label: displayLabel || "(üres)",
                    count,
                    isCorrect:
                        hasRevealedCorrect &&
                        isSubmissionCorrect(
                            resolvedType,
                            correctAnswer,
                            rawKey
                        ),
                    matchingPairs,
                });
            }
        });
    }

    const responseItems = Array.from(groupedMap.values()).sort((a, b) => {
        if (hasRevealedCorrect && a.isCorrect !== b.isCorrect) {
            return a.isCorrect ? -1 : 1;
        }
        if (b.count !== a.count) return b.count - a.count;
        return a.label.localeCompare(b.label);
    });

    const totalVotes = isChoiceType
        ? choiceItems.reduce((sum, item) => sum + item.count, 0)
        : responseItems.reduce((sum, item) => sum + item.count, 0);
    const correctCount = isChoiceType
        ? choiceItems.reduce(
              (sum, item) => sum + (item.isCorrect ? item.count : 0),
              0
          )
        : responseItems.reduce(
              (sum, item) => sum + (item.isCorrect ? item.count : 0),
              0
          );
    const maxVotes = isChoiceType
        ? Math.max(...choiceItems.map((item) => item.count), 1)
        : Math.max(...responseItems.map((item) => item.count), 1);
    const accuracyPct =
        totalVotes > 0 ? Math.round((correctCount / totalVotes) * 100) : 0;

    // --- Expected answer banner for non-choice types ---
    const renderExpectedAnswerCard = () => {
        if (!hasRevealedCorrect || isChoiceType) return null;

        let content: React.ReactNode = null;

        if (resolvedType === "open") {
            const accepted = parseOpenAnswers(correctAnswer);
            content =
                accepted.length > 0 ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        {accepted.map((ans, idx) => (
                            <span
                                key={`${ans}-${idx}`}
                                style={{
                                    padding: "6px 12px",
                                    borderRadius: "999px",
                                    backgroundColor: "#ffffff",
                                    border: "1.5px solid #10b981",
                                    color: "#065f46",
                                    fontWeight: 700,
                                    fontSize: "0.95rem",
                                }}
                            >
                                {ans}
                            </span>
                        ))}
                    </div>
                ) : (
                    <span style={{ color: "#64748b", fontWeight: 500 }}>
                        Nincs elvárt válasz beállítva ehhez a kérdéshez.
                    </span>
                );
        } else if (resolvedType === "ordered") {
            const orderedItems = parseStringArray(correctAnswer);
            content = orderedItems ? (
                <div
                    style={{
                        display: "flex",
                        flexWrap: "wrap",
                        alignItems: "center",
                        gap: "8px",
                    }}
                >
                    {orderedItems.map((item, idx) => (
                        <React.Fragment key={`${item}-${idx}`}>
                            <span
                                style={{
                                    padding: "6px 12px",
                                    borderRadius: "10px",
                                    backgroundColor: "#ffffff",
                                    border: "1.5px solid #10b981",
                                    color: "#065f46",
                                    fontWeight: 700,
                                    fontSize: "0.95rem",
                                }}
                            >
                                {item}
                            </span>
                            {idx < orderedItems.length - 1 && (
                                <span
                                    style={{
                                        color: "#059669",
                                        fontWeight: 800,
                                        fontSize: "1.1rem",
                                    }}
                                >
                                    →
                                </span>
                            )}
                        </React.Fragment>
                    ))}
                </div>
            ) : (
                <span style={{ color: "#065f46", fontWeight: 700 }}>
                    {correctAnswer}
                </span>
            );
        } else if (resolvedType === "matching") {
            const pairs = parsePairList(correctAnswer);
            content = pairs ? (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns:
                            "repeat(auto-fit, minmax(220px, 1fr))",
                        gap: "10px",
                    }}
                >
                    {pairs.map((pair, idx) => (
                        <div
                            key={`${pair.left}-${idx}`}
                            style={{
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "space-between",
                                gap: "8px",
                                padding: "8px 12px",
                                borderRadius: "10px",
                                backgroundColor: "#ffffff",
                                border: "1.5px solid #10b981",
                                color: "#065f46",
                                fontWeight: 700,
                                fontSize: "0.95rem",
                            }}
                        >
                            <span>{pair.left}</span>
                            <span style={{ color: "#059669" }}>↔</span>
                            <span>{pair.right}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <span style={{ color: "#065f46", fontWeight: 700 }}>
                    {correctAnswer}
                </span>
            );
        } else if (resolvedType === "filltheblanks") {
            content =
                blankExpected.length > 0 ? (
                    <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                        {blankExpected.map((ans, idx) => (
                            <span
                                key={`${ans}-${idx}`}
                                style={{
                                    padding: "6px 12px",
                                    borderRadius: "999px",
                                    backgroundColor: "#ffffff",
                                    border: "1.5px solid #10b981",
                                    color: "#065f46",
                                    fontWeight: 700,
                                    fontSize: "0.95rem",
                                }}
                            >
                                {blankExpected.length > 1
                                    ? `${idx + 1}. ${ans}`
                                    : ans}
                            </span>
                        ))}
                    </div>
                ) : (
                    <span style={{ color: "#64748b", fontWeight: 500 }}>
                        Nincs elvárt válasz beállítva ehhez a kérdéshez.
                    </span>
                );
        }

        return (
            <div
                style={{
                    marginBottom: "22px",
                    padding: "16px 18px",
                    borderRadius: "14px",
                    backgroundColor: "rgba(16, 185, 129, 0.1)",
                    border: "1.5px solid #10b981",
                }}
            >
                <div
                    style={{
                        fontSize: "0.85rem",
                        fontWeight: 800,
                        textTransform: "uppercase",
                        letterSpacing: "0.04em",
                        color: "#047857",
                        marginBottom: "10px",
                    }}
                >
                    ✓{" "}
                    {resolvedType === "open"
                        ? "Elfogadott válaszok"
                        : "Helyes válasz"}
                </div>
                {content}
            </div>
        );
    };

    // Subtle non-leaking hint when waiting for answers on complex types
    const renderWaitingHint = () => {
        if (resolvedType === "ordered" && options.length > 0) {
            return (
                <div
                    style={{
                        marginTop: "14px",
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "center",
                        gap: "8px",
                    }}
                >
                    {options
                        .filter((opt) => opt && opt.trim().length > 0)
                        .map((opt, idx) => (
                            <span
                                key={`${opt}-${idx}`}
                                style={{
                                    padding: "6px 12px",
                                    borderRadius: "999px",
                                    backgroundColor: "#f1f5f9",
                                    color: "#334155",
                                    fontSize: "0.9rem",
                                    fontWeight: 600,
                                }}
                            >
                                {opt}
                            </span>
                        ))}
                </div>
            );
        }
        if (resolvedType === "matching" && options.length > 0) {
            return (
                <div
                    style={{
                        marginTop: "8px",
                        fontSize: "0.9rem",
                        color: "#64748b",
                        fontWeight: 600,
                    }}
                >
                    Párosítandó elemek: {options.length} pár
                </div>
            );
        }
        return null;
    };

    return (
        <div
            className="question-statistics"
            style={{
                maxWidth: "960px",
                margin: "24px auto",
                padding: "28px 32px",
                backgroundColor: "#ffffff",
                borderRadius: "20px",
                boxShadow: "0 12px 32px rgba(15, 23, 42, 0.1)",
                fontFamily: "system-ui, -apple-system, sans-serif",
            }}
        >
            {/* Header & Live Response Counter */}
            <div
                style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                    gap: "16px",
                    marginBottom: "24px",
                    flexWrap: "wrap",
                }}
            >
                <div style={{ flex: 1, minWidth: "240px" }}>
                    <span
                        style={{
                            display: "inline-block",
                            padding: "4px 10px",
                            borderRadius: "999px",
                            backgroundColor: "#e2e8f0",
                            color: "#334155",
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            letterSpacing: "0.02em",
                            marginBottom: "10px",
                        }}
                    >
                        {TYPE_LABELS[resolvedType]}
                    </span>
                    <h2
                        style={{
                            margin: 0,
                            fontSize: "1.65rem",
                            fontWeight: 700,
                            color: "#0f172a",
                            lineHeight: 1.4,
                        }}
                    >
                        {renderQuestionHeading()}
                    </h2>
                </div>

                <div
                    style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        flexWrap: "wrap",
                    }}
                >
                    {hasRevealedCorrect && totalVotes > 0 && (
                        <div
                            style={{
                                display: "inline-flex",
                                alignItems: "center",
                                gap: "6px",
                                padding: "8px 16px",
                                borderRadius: "999px",
                                backgroundColor: "rgba(16, 185, 129, 0.14)",
                                color: "#065f46",
                                fontWeight: 700,
                                fontSize: "0.95rem",
                                whiteSpace: "nowrap",
                            }}
                        >
                            Helyes: {correctCount}/{totalVotes} ({accuracyPct}%)
                        </div>
                    )}

                    <div
                        style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: "8px",
                            padding: "8px 16px",
                            borderRadius: "999px",
                            backgroundColor: "#f1f5f9",
                            color: "#1e293b",
                            fontWeight: 600,
                            fontSize: "0.95rem",
                            whiteSpace: "nowrap",
                        }}
                    >
                        <span
                            style={{
                                width: "10px",
                                height: "10px",
                                borderRadius: "50%",
                                backgroundColor: "#10b981",
                                display: "inline-block",
                            }}
                        />
                        Válaszok: {totalVotes}
                    </div>
                </div>
            </div>

            {renderExpectedAnswerCard()}

            {/* Vertical animated columns for closed & truefalse */}
            {isChoiceType ? (
                <div
                    style={{
                        display: "grid",
                        gridTemplateColumns: `repeat(${Math.max(
                            choiceItems.length,
                            1
                        )}, minmax(0, 1fr))`,
                        gap: "20px",
                        alignItems: "end",
                        paddingTop: "12px",
                    }}
                >
                    {choiceItems.map((item, idx) => {
                        const percentage =
                            totalVotes > 0
                                ? Math.round((item.count / totalVotes) * 100)
                                : 0;
                        const barHeightPercent =
                            item.count > 0
                                ? Math.max((item.count / maxVotes) * 100, 10)
                                : 4;
                        const dimmed = hasRevealedCorrect && !item.isCorrect;

                        return (
                            <div
                                key={`${item.label}-${idx}`}
                                style={{
                                    display: "flex",
                                    flexDirection: "column",
                                    alignItems: "center",
                                    opacity: dimmed ? 0.45 : 1,
                                    transition:
                                        "opacity 0.35s ease, transform 0.35s ease",
                                    transform: item.isCorrect
                                        ? "translateY(-4px)"
                                        : "none",
                                }}
                            >
                                {/* Count + Percentage Label */}
                                <div
                                    style={{
                                        marginBottom: "10px",
                                        textAlign: "center",
                                        fontWeight: 700,
                                        color: "#0f172a",
                                    }}
                                >
                                    <span style={{ fontSize: "1.35rem" }}>
                                        {item.count}
                                    </span>
                                    <span
                                        style={{
                                            display: "block",
                                            fontSize: "0.85rem",
                                            fontWeight: 600,
                                            color: "#64748b",
                                        }}
                                    >
                                        {percentage}%
                                    </span>
                                </div>

                                {/* Bar Track */}
                                <div
                                    style={{
                                        width: "100%",
                                        height: "230px",
                                        backgroundColor: item.theme.light,
                                        borderRadius: "14px",
                                        padding: "6px",
                                        display: "flex",
                                        alignItems: "flex-end",
                                        boxSizing: "border-box",
                                        border: item.isCorrect
                                            ? `2px solid ${item.theme.border}`
                                            : "2px solid transparent",
                                    }}
                                >
                                    {/* Animated Fill Bar */}
                                    <div
                                        style={{
                                            width: "100%",
                                            height: `${barHeightPercent}%`,
                                            backgroundColor: item.theme.bg,
                                            borderRadius: "10px",
                                            transition:
                                                "height 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                                            display: "flex",
                                            alignItems: "flex-start",
                                            justifyContent: "center",
                                            paddingTop: "8px",
                                            color: "#ffffff",
                                            fontWeight: 800,
                                            fontSize: "1.1rem",
                                        }}
                                    >
                                        {item.isCorrect ? "✓" : ""}
                                    </div>
                                </div>

                                {/* Option Pill + Answer Text */}
                                <div
                                    style={{
                                        marginTop: "14px",
                                        width: "100%",
                                        padding: "10px 12px",
                                        borderRadius: "12px",
                                        backgroundColor: item.isCorrect
                                            ? item.theme.light
                                            : "#f8fafc",
                                        border: item.isCorrect
                                            ? `2px solid ${item.theme.bg}`
                                            : "1px solid #e2e8f0",
                                        display: "flex",
                                        alignItems: "center",
                                        gap: "10px",
                                        boxSizing: "border-box",
                                    }}
                                >
                                    <span
                                        style={{
                                            minWidth: "28px",
                                            height: "28px",
                                            borderRadius: "8px",
                                            backgroundColor: item.theme.bg,
                                            color: "#ffffff",
                                            fontWeight: 800,
                                            fontSize: "0.9rem",
                                            display: "inline-flex",
                                            alignItems: "center",
                                            justifyContent: "center",
                                        }}
                                    >
                                        {item.theme.letter}
                                    </span>
                                    <span
                                        style={{
                                            fontSize: "0.95rem",
                                            fontWeight: 600,
                                            color: "#1e293b",
                                            wordBreak: "break-word",
                                            textAlign: "left",
                                        }}
                                    >
                                        {item.label}
                                    </span>
                                </div>
                            </div>
                        );
                    })}
                </div>
            ) : responseItems.length === 0 ? (
                /* Empty state for open / ordered / matching / filltheblanks */
                <div
                    style={{
                        padding: "36px 20px",
                        textAlign: "center",
                        borderRadius: "14px",
                        backgroundColor: "#f8fafc",
                        border: "1.5px dashed #cbd5e1",
                        color: "#475569",
                        fontWeight: 600,
                        fontSize: "1.05rem",
                    }}
                >
                    <div>
                        {hasRevealedCorrect
                            ? "Nem érkezett válasz erre a kérdésre."
                            : "Még nem érkezett válasz..."}
                    </div>
                    {!hasRevealedCorrect && renderWaitingHint()}
                </div>
            ) : (
                /* Horizontal distribution bars for non-choice responses */
                <div
                    style={{
                        display: "flex",
                        flexDirection: "column",
                        gap: "12px",
                    }}
                >
                    {responseItems.map((item, idx) => {
                        const percentage =
                            totalVotes > 0
                                ? Math.round((item.count / totalVotes) * 100)
                                : 0;
                        const barWidthPercent = Math.max(
                            (item.count / maxVotes) * 100,
                            4
                        );
                        const barColor = !hasRevealedCorrect
                            ? "#3b82f6"
                            : item.isCorrect
                            ? "#10b981"
                            : "#ef4444";
                        const trackBg = !hasRevealedCorrect
                            ? "rgba(59, 130, 246, 0.12)"
                            : item.isCorrect
                            ? "rgba(16, 185, 129, 0.14)"
                            : "rgba(239, 68, 68, 0.1)";
                        const dimmed = hasRevealedCorrect && !item.isCorrect;

                        return (
                            <div
                                key={`${item.label}-${idx}`}
                                style={{
                                    padding: "12px 16px",
                                    borderRadius: "14px",
                                    backgroundColor: item.isCorrect
                                        ? "rgba(16, 185, 129, 0.08)"
                                        : "#f8fafc",
                                    border: item.isCorrect
                                        ? "2px solid #10b981"
                                        : "1px solid #e2e8f0",
                                    opacity: dimmed ? 0.72 : 1,
                                    transition: "opacity 0.35s ease",
                                }}
                            >
                                <div
                                    style={{
                                        display: "flex",
                                        justifyContent: "space-between",
                                        alignItems: "center",
                                        gap: "12px",
                                        marginBottom: "8px",
                                        flexWrap: "wrap",
                                    }}
                                >
                                    <div
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            flexWrap: "wrap",
                                            gap: "8px",
                                            flex: 1,
                                            minWidth: "180px",
                                        }}
                                    >
                                        {hasRevealedCorrect && (
                                            <span
                                                style={{
                                                    minWidth: "24px",
                                                    height: "24px",
                                                    borderRadius: "999px",
                                                    backgroundColor: barColor,
                                                    color: "#ffffff",
                                                    fontWeight: 800,
                                                    fontSize: "0.8rem",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                {item.isCorrect ? "✓" : "✗"}
                                            </span>
                                        )}

                                        {item.matchingPairs ? (
                                            <div
                                                style={{
                                                    display: "flex",
                                                    flexWrap: "wrap",
                                                    gap: "6px",
                                                }}
                                            >
                                                {item.matchingPairs.map(
                                                    (pair, pIdx) => (
                                                        <span
                                                            key={`${pair.left}-${pIdx}`}
                                                            style={{
                                                                padding:
                                                                    "4px 10px",
                                                                borderRadius:
                                                                    "8px",
                                                                backgroundColor:
                                                                    "#ffffff",
                                                                border: "1px solid #cbd5e1",
                                                                fontSize:
                                                                    "0.9rem",
                                                                fontWeight: 600,
                                                                color: "#1e293b",
                                                            }}
                                                        >
                                                            {pair.left} ↔{" "}
                                                            {pair.right}
                                                        </span>
                                                    )
                                                )}
                                            </div>
                                        ) : (
                                            <span
                                                style={{
                                                    fontSize: "1rem",
                                                    fontWeight: 600,
                                                    color: "#1e293b",
                                                    wordBreak: "break-word",
                                                }}
                                            >
                                                {item.label}
                                            </span>
                                        )}
                                    </div>

                                    <div
                                        style={{
                                            fontWeight: 700,
                                            color: "#0f172a",
                                            fontSize: "0.95rem",
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {item.count}{" "}
                                        <span
                                            style={{
                                                color: "#64748b",
                                                fontWeight: 600,
                                            }}
                                        >
                                            ({percentage}%)
                                        </span>
                                    </div>
                                </div>

                                {/* Animated horizontal fill bar */}
                                <div
                                    style={{
                                        width: "100%",
                                        height: "12px",
                                        backgroundColor: trackBg,
                                        borderRadius: "999px",
                                        overflow: "hidden",
                                    }}
                                >
                                    <div
                                        style={{
                                            width: `${barWidthPercent}%`,
                                            height: "100%",
                                            backgroundColor: barColor,
                                            borderRadius: "999px",
                                            transition:
                                                "width 0.45s cubic-bezier(0.22, 1, 0.36, 1)",
                                        }}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default Statistics;