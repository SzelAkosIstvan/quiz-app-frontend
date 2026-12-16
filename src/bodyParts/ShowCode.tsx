import React, { useEffect } from "react";

type StorageWarning = {
    quizCode: string;
    message: string;
};

type InformationToShow = {
    QuizTitle: string;
    QuizCode: string;
    statusMessage?: string | null;
    onClearStatus?: () => void;
    storageWarning?: StorageWarning | null;
    onConfirmWithoutStorage?: () => void;
    onCancelPendingQuiz?: () => void;
    isStarting?: boolean;
};

const ShowCode = ({
    QuizTitle,
    QuizCode,
    statusMessage,
    onClearStatus,
    storageWarning,
    onConfirmWithoutStorage,
    onCancelPendingQuiz,
    isStarting = false,
}: InformationToShow) => {
    // Auto-hide transient status/error popup after 4 seconds
    useEffect(() => {
        if (!statusMessage || !onClearStatus) return;
        const timer = setTimeout(() => {
            onClearStatus();
        }, 4000);
        return () => clearTimeout(timer);
    }, [statusMessage, onClearStatus]);

    return (
        <div className="quiz-code" style={{ position: "relative" }}>
            {/* Small auto-dismissing popup for retry status / timeout errors */}
            {statusMessage && (
                <div
                    className="status-toast"
                    style={{
                        position: "fixed",
                        top: "20px",
                        right: "20px",
                        backgroundColor: "#1f2937",
                        color: "#fff",
                        padding: "12px 18px",
                        borderRadius: "8px",
                        boxShadow: "0 4px 12px rgba(0, 0, 0, 0.25)",
                        zIndex: 1000,
                        fontSize: "0.95rem",
                    }}
                >
                    {statusMessage}
                </div>
            )}

            {/* Interactive popup when PDF storage fails */}
            {storageWarning && (
                <div
                    className="storage-warning-backdrop"
                    style={{
                        position: "fixed",
                        inset: 0,
                        backgroundColor: "rgba(0, 0, 0, 0.55)",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        zIndex: 1100,
                    }}
                >
                    <div
                        className="storage-warning-modal"
                        style={{
                            backgroundColor: "#ffffff",
                            color: "#111827",
                            padding: "24px 28px",
                            borderRadius: "12px",
                            maxWidth: "460px",
                            width: "90%",
                            boxShadow: "0 10px 25px rgba(0, 0, 0, 0.3)",
                            textAlign: "center",
                        }}
                    >
                        <h3 style={{ marginTop: 0, color: "#b45309" }}>Figyelmeztetés</h3>
                        <p style={{ margin: "12px 0 20px", lineHeight: 1.5 }}>
                            {storageWarning.message}
                        </p>
                        <div style={{ display: "flex", gap: "12px", justifyContent: "center" }}>
                            <button
                                type="button"
                                onClick={onConfirmWithoutStorage}
                                style={{
                                    padding: "10px 16px",
                                    borderRadius: "8px",
                                    border: "none",
                                    backgroundColor: "#2563eb",
                                    color: "#fff",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                }}
                            >
                                Folytatás mentés nélkül
                            </button>
                            <button
                                type="button"
                                onClick={onCancelPendingQuiz}
                                style={{
                                    padding: "10px 16px",
                                    borderRadius: "8px",
                                    border: "1px solid #d1d5db",
                                    backgroundColor: "#f3f4f6",
                                    color: "#374151",
                                    fontWeight: 600,
                                    cursor: "pointer",
                                }}
                            >
                                Mégse
                            </button>
                        </div>
                    </div>
                </div>
            )}

            <div className="show-title">
                <h1>{QuizTitle}</h1>
            </div>
            <div className="show-code">
                {QuizCode.slice(0, 4).split("").map((digit, index) => (
                    <div className="code" key={`first-${index}`}>{digit}</div>
                ))}
                -
                {QuizCode.slice(4).split("").map((digit, index) => (
                    <div className="code" key={`second-${index}`}>{digit}</div>
                ))}
            </div>
            <div className="other-info">
                <h5>Join today’s quiz using VDU quiz mobile app or vduquiz.lt in your browser.</h5>
                <h5>The grades doesn’t influance your final grade !</h5>
                {isStarting && <h5>Kvíz indítása folyamatban...</h5>}
            </div>
        </div>
    );
};

export default ShowCode;