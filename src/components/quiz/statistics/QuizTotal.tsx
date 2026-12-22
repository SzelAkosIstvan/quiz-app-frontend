import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { StudentResult } from "../../../hooks/StartQuiz";

type QuizTotalProps = {
    results?: StudentResult[];
    quizTitle?: string;
};

const PODIUM_CONFIG: Record<
    number,
    {
        height: string;
        gradient: string;
        borderColor: string;
        badgeColor: string;
        label: string;
    }
> = {
    1: {
        height: "190px",
        gradient: "linear-gradient(180deg, #fef3c7 0%, #fde68a 100%)",
        borderColor: "#f59e0b",
        badgeColor: "#d97706",
        label: "1st",
    },
    2: {
        height: "145px",
        gradient: "linear-gradient(180deg, #f1f5f9 0%, #cbd5e1 100%)",
        borderColor: "#94a3b8",
        badgeColor: "#475569",
        label: "2nd",
    },
    3: {
        height: "115px",
        gradient: "linear-gradient(180deg, #ffedd5 0%, #fed7aa 100%)",
        borderColor: "#fb923c",
        badgeColor: "#c2410c",
        label: "3rd",
    },
};

const QuizTotal = ({ results = [], quizTitle }: QuizTotalProps) => {
    const navigate = useNavigate();

    // Keep Enter key navigation to '/'
    useEffect(() => {
        const handleKeyPress = (event: KeyboardEvent) => {
            if (event.key === "Enter") {
                navigate("/");
            }
        };

        window.addEventListener("keydown", handleKeyPress);
        return () => {
            window.removeEventListener("keydown", handleKeyPress);
        };
    }, [navigate]);

    const topThree = results.slice(0, 3);
    const remainingStudents = results.slice(3);

    // Classic podium order: 2nd (left), 1st (center), 3rd (right)
    const podiumSlots = [
        topThree[1] ? { student: topThree[1], slot: 2 } : null,
        topThree[0] ? { student: topThree[0], slot: 1 } : null,
        topThree[2] ? { student: topThree[2], slot: 3 } : null,
    ].filter(Boolean) as { student: StudentResult; slot: number }[];

    return (
        <div
            className="quiz-total"
            style={{
                maxWidth: "880px",
                margin: "24px auto",
                padding: "28px 32px",
                backgroundColor: "#ffffff",
                borderRadius: "24px",
                boxShadow: "0 14px 36px rgba(15, 23, 42, 0.12)",
                fontFamily: "system-ui, -apple-system, sans-serif",
                textAlign: "center",
            }}
        >
            <h1
                style={{
                    margin: "0 0 6px",
                    fontSize: "2rem",
                    fontWeight: 800,
                    color: "#0f172a",
                }}
            >
                Thank you for joining
            </h1>
            {quizTitle && (
                <p
                    style={{
                        margin: "0 0 28px",
                        fontSize: "1.05rem",
                        fontWeight: 600,
                        color: "#64748b",
                    }}
                >
                    {quizTitle}
                </p>
            )}

            {results.length === 0 ? (
                <p style={{ color: "#64748b", padding: "32px 0", fontSize: "1.05rem" }}>
                    No student scores recorded for this quiz.
                </p>
            ) : (
                <>
                    {/* Top 3 Podium Illustration */}
                    <div
                        style={{
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "flex-end",
                            gap: "16px",
                            padding: "16px 12px 0",
                            marginBottom: "24px",
                            borderBottom: "4px solid #e2e8f0",
                        }}
                    >
                        {podiumSlots.map(({ student, slot }) => {
                            const style = PODIUM_CONFIG[slot];
                            return (
                                <div
                                    key={student.studentId}
                                    style={{
                                        flex: "1 1 0",
                                        maxWidth: "240px",
                                        display: "flex",
                                        flexDirection: "column",
                                        alignItems: "center",
                                    }}
                                >
                                    {/* Student ID & Points above the pedestal */}
                                    <div
                                        style={{
                                            width: "100%",
                                            marginBottom: "10px",
                                            padding: "8px 10px",
                                            borderRadius: "12px",
                                            backgroundColor: "#f8fafc",
                                            border: "1px solid #e2e8f0",
                                            boxSizing: "border-box",
                                        }}
                                    >
                                        <div
                                            title={student.studentId}
                                            style={{
                                                fontWeight: 700,
                                                fontSize: slot === 1 ? "0.95rem" : "0.85rem",
                                                color: "#0f172a",
                                                wordBreak: "break-all",
                                                lineHeight: 1.3,
                                            }}
                                        >
                                            {student.studentId}
                                        </div>
                                        <div
                                            style={{
                                                marginTop: "4px",
                                                fontSize: "0.9rem",
                                                fontWeight: 800,
                                                color: style.badgeColor,
                                            }}
                                        >
                                            {student.score.toLocaleString()} pts
                                        </div>
                                    </div>

                                    {/* Podium Block */}
                                    <div
                                        style={{
                                            width: "100%",
                                            height: style.height,
                                            background: style.gradient,
                                            borderTop: `4px solid ${style.borderColor}`,
                                            borderLeft: `1px solid ${style.borderColor}`,
                                            borderRight: `1px solid ${style.borderColor}`,
                                            borderRadius: "14px 14px 0 0",
                                            display: "flex",
                                            flexDirection: "column",
                                            alignItems: "center",
                                            justifyContent: "center",
                                            boxShadow: "0 -4px 14px rgba(15, 23, 42, 0.06)",
                                        }}
                                    >
                                        <span
                                            style={{
                                                width: slot === 1 ? "48px" : "40px",
                                                height: slot === 1 ? "48px" : "40px",
                                                borderRadius: "50%",
                                                backgroundColor: style.badgeColor,
                                                color: "#ffffff",
                                                fontWeight: 800,
                                                fontSize: slot === 1 ? "1.25rem" : "1.05rem",
                                                display: "inline-flex",
                                                alignItems: "center",
                                                justifyContent: "center",
                                            }}
                                        >
                                            #{student.rank}
                                        </span>
                                        <span
                                            style={{
                                                marginTop: "6px",
                                                fontSize: "0.85rem",
                                                fontWeight: 700,
                                                color: "#334155",
                                            }}
                                        >
                                            {style.label}
                                        </span>
                                    </div>
                                </div>
                            );
                        })}
                    </div>

                    {/* Scrollable List for 4th Place and Below */}
                    {remainingStudents.length > 0 && (
                        <div style={{ textAlign: "left", marginBottom: "20px" }}>
                            <div
                                style={{
                                    fontSize: "0.85rem",
                                    fontWeight: 700,
                                    color: "#64748b",
                                    textTransform: "uppercase",
                                    letterSpacing: "0.05em",
                                    marginBottom: "10px",
                                }}
                            >
                                Other Participants ({remainingStudents.length})
                            </div>

                            <div
                                style={{
                                    maxHeight: "260px",
                                    overflowY: "auto",
                                    display: "flex",
                                    flexDirection: "column",
                                    gap: "8px",
                                    paddingRight: "6px",
                                }}
                            >
                                {remainingStudents.map((student) => (
                                    <div
                                        key={student.studentId}
                                        style={{
                                            display: "flex",
                                            alignItems: "center",
                                            justifyContent: "space-between",
                                            gap: "12px",
                                            padding: "12px 16px",
                                            borderRadius: "12px",
                                            backgroundColor: "#f8fafc",
                                            border: "1px solid #e2e8f0",
                                        }}
                                    >
                                        <div
                                            style={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: "12px",
                                                minWidth: 0,
                                            }}
                                        >
                                            <span
                                                style={{
                                                    minWidth: "36px",
                                                    height: "32px",
                                                    borderRadius: "8px",
                                                    backgroundColor: "#e2e8f0",
                                                    color: "#334155",
                                                    fontWeight: 800,
                                                    fontSize: "0.9rem",
                                                    display: "inline-flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                }}
                                            >
                                                #{student.rank}
                                            </span>
                                            <span
                                                style={{
                                                    fontWeight: 600,
                                                    color: "#1e293b",
                                                    fontSize: "0.95rem",
                                                    wordBreak: "break-all",
                                                }}
                                            >
                                                {student.studentId}
                                            </span>
                                        </div>

                                        <span
                                            style={{
                                                fontWeight: 700,
                                                color: "#0f172a",
                                                whiteSpace: "nowrap",
                                            }}
                                        >
                                            {student.score.toLocaleString()} pts
                                        </span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </>
            )}

            {/* Footer Navigation Hint */}
            <div style={{ marginTop: "20px" }}>
                <button
                    type="button"
                    onClick={() => navigate("/")}
                    style={{
                        padding: "10px 22px",
                        borderRadius: "10px",
                        border: "none",
                        backgroundColor: "#0f172a",
                        color: "#ffffff",
                        fontWeight: 600,
                        fontSize: "0.95rem",
                        cursor: "pointer",
                    }}
                >
                    Back to Home (or press Enter)
                </button>
            </div>
        </div>
    );
};

export default QuizTotal;