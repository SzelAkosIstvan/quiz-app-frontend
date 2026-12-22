import React, { useEffect, useState, useRef, useCallback } from "react";
import ShowCode from "../code/ShowCode";
import HeaderW from "../../headers/HeaderW";
import Question from "../../question/Question";
import Statistics, { QuestionType } from "../statistics/Statistics";
import TimeRemaining from "../TimeRemaining";
import SockJS from "sockjs-client";
import { Client, StompSubscription } from "@stomp/stompjs";
import QuizTotal from "../statistics/QuizTotal";
import { StudentResult } from "../../../hooks/StartQuiz";

type ControlQuizProps = {
    QuizName: string;
    teacherId: string;
    quizID: number;
};

type StorageWarning = {
    quizCode: string;
    message: string;
};

const VALID_QUESTION_TYPES: ReadonlySet<QuestionType> = new Set<QuestionType>([
    "open",
    "closed",
    "ordered",
    "matching",
    "filltheblanks",
    "truefalse",
]);

const parseQuestionType = (value: unknown): QuestionType | undefined => {
    if (
        typeof value === "string" &&
        VALID_QUESTION_TYPES.has(value as QuestionType)
    ) {
        return value as QuestionType;
    }
    return undefined;
};

const unwrapRevealPayload = (rawBody: string): string => {
    const trimmed = rawBody.trim();
    if (trimmed.startsWith('"') && trimmed.endsWith('"')) {
        try {
            const parsed = JSON.parse(trimmed);
            if (typeof parsed === "string") {
                return parsed.trim();
            }
        } catch {
            return trimmed.slice(1, -1).trim();
        }
    }
    return trimmed;
};

const getSavedQuizCode = (storageKey: string): string => {
    try {
        const saved = localStorage.getItem(storageKey);
        if (!saved) return "";
        const parsed = JSON.parse(saved);
        return typeof parsed?.quizCode === "string" ? parsed.quizCode : "";
    } catch {
        return "";
    }
};

const ControlQuiz = ({ QuizName, teacherId, quizID }: ControlQuizProps) => {
    const storageKey = `activeQuiz`;

    const [showQuestion, setShowQuestion] = useState(false);
    const [questionORStats, setQuestionORStats] = useState(false);
    const [quizCode, setQuizCode] = useState<string>(() => getSavedQuizCode(storageKey));
    const [question, setQuestion] = useState<string>("");
    const [currentQuestionType, setCurrentQuestionType] = useState<QuestionType | undefined>(undefined);
    const [questionSeq, setQuestionSeq] = useState(0);
    const [possibleAnswers, setPossibleAnswers] = useState<string[]>([]);
    const [votes, setVotes] = useState<Record<string, number>>({});
    const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
    const [imageUrl, setImageUrl] = useState("");
    const [isEnded, setIsEnded] = useState(false);
    const [finalResults, setFinalResults] = useState<StudentResult[]>([]);

    // Storage warning & status popup states
    const [storageWarning, setStorageWarning] = useState<StorageWarning | null>(null);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const [isStarting, setIsStarting] = useState(false);

    const stompClientRef = useRef<Client | null>(null);
    const keydownCount = useRef(0);
    const awaitingSessionStartRef = useRef(false);

    const resetQuestionState = useCallback(() => {
        setQuestion("");
        setCurrentQuestionType(undefined);
        setPossibleAnswers([]);
        setVotes({});
        setCorrectAnswer(null);
        setImageUrl("");
        setShowQuestion(false);
        setQuestionORStats(false);
        setIsEnded(false);
        setFinalResults([]);
    }, []);

    const sendNextQuestion = useCallback(
        (codeOverride?: string) => {
            const activeCode = codeOverride || quizCode;
            if (stompClientRef.current?.connected && activeCode) {
                stompClientRef.current.publish({
                    destination: "/app/next-question",
                    body: activeCode,
                });
            }
        },
        [quizCode]
    );

    const showCurrentCorrect = useCallback(() => {
        if (stompClientRef.current?.connected && quizCode) {
            stompClientRef.current.publish({
                destination: `/app/current-correct`,
                body: quizCode,
            });
        }
    }, [quizCode]);

    const triggerStartQuiz = useCallback(() => {
        if (
            stompClientRef.current?.connected &&
            quizCode &&
            !awaitingSessionStartRef.current
        ) {
            awaitingSessionStartRef.current = true;
            setIsStarting(true);
            stompClientRef.current.publish({
                destination: `/app/start-quiz`,
                body: JSON.stringify({ quizCode }),
            });
        }
    }, [quizCode]);

    const handleConfirmWithoutStorage = useCallback(() => {
        if (!stompClientRef.current?.connected || !storageWarning) return;

        awaitingSessionStartRef.current = true;
        setIsStarting(true);
        stompClientRef.current.publish({
            destination: `/app/confirm-start-without-storage`,
            body: JSON.stringify({
                quizCode: storageWarning.quizCode,
                teacherId,
            }),
        });
        setStorageWarning(null);
    }, [storageWarning, teacherId]);

    const handleCancelPendingQuiz = useCallback(() => {
        if (stompClientRef.current?.connected && storageWarning) {
            stompClientRef.current.publish({
                destination: `/app/cancel-pending-quiz`,
                body: JSON.stringify({
                    quizCode: storageWarning.quizCode,
                    teacherId,
                }),
            });
        }
        localStorage.removeItem(storageKey);
        setStorageWarning(null);
        setIsStarting(false);
        awaitingSessionStartRef.current = false;
        keydownCount.current = 0;
        resetQuestionState();
        setQuizCode("");
    }, [storageWarning, teacherId, storageKey, resetQuestionState]);

    const startQuiz = useCallback(() => {
        let isActive = true;
        let hasRequestedLobby = false;
        let subscribedCode: string | null = null;
        let quizSubscriptions: StompSubscription[] = [];
        const teacherSubscriptions: StompSubscription[] = [];

        const unsubscribeQuizTopics = () => {
            quizSubscriptions.forEach((sub) => sub.unsubscribe());
            quizSubscriptions = [];
            subscribedCode = null;
        };

        const subscribeToQuizTopics = (client: Client, code: string) => {
            if (!code || subscribedCode === code) return;
            unsubscribeQuizTopics();
            subscribedCode = code;

            quizSubscriptions = [
                client.subscribe(`/topic/quiz/${code}/end`, (msg) => {
                    if (!isActive) return;
                    localStorage.removeItem(storageKey);
                    try {
                        const parsed = msg.body ? JSON.parse(msg.body) : [];
                        setFinalResults(Array.isArray(parsed) ? parsed : []);
                    } catch {
                        setFinalResults([]);
                    }
                    setIsEnded(true);
                }),
                client.subscribe(`/topic/quiz/${code}/question`, (msg) => {
                    if (!isActive) return;
                    const questionData = JSON.parse(msg.body);
                    setQuestion(questionData.questionText ?? "");
                    setCurrentQuestionType(
                        parseQuestionType(questionData.questionType)
                    );
                    setPossibleAnswers(
                        questionData.answers ?? questionData.possibleAnswers ?? []
                    );
                    setImageUrl(questionData.imageLink ?? "");
                    setVotes({});
                    setCorrectAnswer(null);
                    setQuestionSeq((prev) => prev + 1);
                    setShowQuestion(true);
                    setQuestionORStats(true);
                    keydownCount.current = Math.max(keydownCount.current, 1);
                }),
                client.subscribe(`/topic/quiz/${code}/answers`, (msg) => {
                    if (!isActive) return;
                    setCorrectAnswer(unwrapRevealPayload(msg.body));
                }),
            ];
        };

        const startFreshLobby = (client: Client) => {
            if (!hasRequestedLobby) {
                hasRequestedLobby = true;
                client.publish({
                    destination: `/app/attemp-start-quiz`,
                    body: JSON.stringify({ quizId: String(quizID), teacherId }),
                });
            }
        };

        const client = new Client({
            webSocketFactory: () =>
                new SockJS(`${process.env.REACT_APP_API_URL}/quiz-websocket`),
            onConnect: () => {
                if (!isActive) {
                    client.deactivate();
                    return;
                }

                stompClientRef.current = client;

                // 1. Live student vote counts for the current question
                teacherSubscriptions.push(
                    client.subscribe(
                        `/topic/teacher/${teacherId}/answers`,
                        (message) => {
                            if (!isActive) return;
                            const votesSnapshot: Record<string, number> =
                                JSON.parse(message.body);
                            setVotes(votesSnapshot);
                        }
                    )
                );

                // 2. Receives initial lobby code AND confirmation once QuizManager.startNewQuiz succeeds
                teacherSubscriptions.push(
                    client.subscribe(
                        `/topic/teacher/${teacherId}/quiz-code`,
                        (message) => {
                            if (!isActive) return;

                            const receivedCode = message.body
                                .replace(/^"|"$/g, "")
                                .trim();
                            setQuizCode(receivedCode);
                            localStorage.setItem(
                                storageKey,
                                JSON.stringify({
                                    quizId: quizID,
                                    quizCode: receivedCode,
                                })
                            );
                            subscribeToQuizTopics(client, receivedCode);

                            if (awaitingSessionStartRef.current) {
                                awaitingSessionStartRef.current = false;
                                setIsStarting(false);
                                setStorageWarning(null);
                                setShowQuestion(true);
                                setQuestionORStats(true);
                                keydownCount.current = 1;
                                client.publish({
                                    destination: "/app/next-question",
                                    body: receivedCode,
                                });
                            }
                        }
                    )
                );

                // 3. Storage warning (PDF directory failed after retries)
                teacherSubscriptions.push(
                    client.subscribe(
                        `/topic/teacher/${teacherId}/storage-warning`,
                        (message) => {
                            if (!isActive) return;
                            const warning: StorageWarning = JSON.parse(
                                message.body
                            );
                            awaitingSessionStartRef.current = false;
                            setIsStarting(false);
                            setStorageWarning(warning);
                        }
                    )
                );

                // 4. Retry status updates
                teacherSubscriptions.push(
                    client.subscribe(
                        `/topic/teacher/${teacherId}/status`,
                        (message) => {
                            if (!isActive) return;
                            setStatusMessage(message.body);
                        }
                    )
                );

                // 5. Fatal/timeout errors
                teacherSubscriptions.push(
                    client.subscribe(
                        `/topic/teacher/${teacherId}/error`,
                        (message) => {
                            if (!isActive) return;
                            awaitingSessionStartRef.current = false;
                            setIsStarting(false);
                            setStorageWarning(null);
                            setStatusMessage(message.body);
                            localStorage.removeItem(storageKey);
                        }
                    )
                );

                // 6. Reconnect fallback if saved code is no longer valid on server
                teacherSubscriptions.push(
                    client.subscribe(
                        `/topic/teacher/${teacherId}/quiz-invalid`,
                        () => {
                            if (!isActive) return;
                            localStorage.removeItem(storageKey);
                            unsubscribeQuizTopics();
                            setQuizCode("");
                            resetQuestionState();
                            keydownCount.current = 0;
                            hasRequestedLobby = false;
                            startFreshLobby(client);
                        }
                    )
                );

                const existingCode = getSavedQuizCode(storageKey);
                if (existingCode) {
                    setQuizCode(existingCode);
                    subscribeToQuizTopics(client, existingCode);
                    client.publish({
                        destination: `/app/reconnect-quiz`,
                        body: JSON.stringify({
                            quizCode: existingCode,
                            teacherId,
                        }),
                    });
                } else {
                    startFreshLobby(client);
                }
            },
        });

        client.activate();

        return () => {
            isActive = false;
            unsubscribeQuizTopics();
            teacherSubscriptions.forEach((sub) => sub.unsubscribe());
            client.deactivate();
        };
    }, [quizID, teacherId, storageKey, resetQuestionState]);

    useEffect(() => {
        const cleanup = startQuiz();
        return cleanup;
    }, [startQuiz]);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (
                e.repeat ||
                !quizCode ||
                storageWarning ||
                awaitingSessionStartRef.current ||
                isEnded
            ) {
                return;
            }

            if (keydownCount.current === 0) {
                triggerStartQuiz();
                return;
            }
            if (keydownCount.current > 0 && e.code === "Space") {
                e.preventDefault();
                setQuestionORStats((prev) => !prev);
            }
            if (keydownCount.current > 0 && e.code === "Enter") {
                e.preventDefault();
                setQuestionORStats(true);
                sendNextQuestion();
            }
            if (keydownCount.current > 0 && e.code === "KeyV") {
                showCurrentCorrect();
            }
            keydownCount.current++;
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => {
            window.removeEventListener("keydown", handleKeyDown);
        };
    }, [
        quizCode,
        storageWarning,
        isEnded,
        triggerStartQuiz,
        sendNextQuestion,
        showCurrentCorrect,
    ]);

    return (
        <>
            <HeaderW />
            {!showQuestion ? (
                <ShowCode
                    QuizTitle={QuizName}
                    QuizCode={quizCode}
                    statusMessage={statusMessage}
                    onClearStatus={() => setStatusMessage(null)}
                    storageWarning={storageWarning}
                    onConfirmWithoutStorage={handleConfirmWithoutStorage}
                    onCancelPendingQuiz={handleCancelPendingQuiz}
                    isStarting={isStarting}
                />
            ) : (
                <>
                    {!isEnded ? (
                        <>
                            {questionORStats ? (
                                <div className="cQiz">
                                    <Question
                                        question={question}
                                        visualUrl={imageUrl}
                                    />
                                </div>
                            ) : (
                                <Statistics
                                    question={question}
                                    options={possibleAnswers}
                                    votes={votes}
                                    correctAnswer={correctAnswer}
                                    questionType={currentQuestionType}
                                />
                            )}
                            <TimeRemaining key={`${questionSeq}-${question}`} />
                        </>
                    ) : (
                        <QuizTotal results={finalResults} quizTitle={QuizName} />
                    )}
                </>
            )}
        </>
    );
};

export default ControlQuiz;