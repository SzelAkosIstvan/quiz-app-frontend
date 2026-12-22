import SockJS from "sockjs-client";
import { Client } from "@stomp/stompjs";
import { useState } from "react";

export type StudentResult = {
    studentId: string;
    score: number;
    rank: number;
};

const getOrCreateStudentId = (): string => {
    let id = sessionStorage.getItem("studentId");
    if (!id) {
        id = `student_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
        sessionStorage.setItem("studentId", id);
    }
    return id;
};

const StartQuiz = (quizCode: string[]) => {
    const [stompClient, setStompClient] = useState<Client | null>(null);
    const [message, setMessage] = useState<string>('');
    const [question, setQuestion] = useState<any | null>(null);
    const [possibleAnswers, setPossibleAnswers] = useState<string[]>([]);
    const [imageLinks, setImageLinks] = useState<string | null>(null);
    const fullQuizCode = quizCode.join("");
    const [selected, setSelected] = useState<boolean>(false);
    const [correctAnswer, setCorrectAnswer] = useState<string | null>(null);
    const [isEnded, setIsEnded] = useState<boolean>(false);
    const [studentId] = useState<string>(() => getOrCreateStudentId());
    const [studentResult, setStudentResult] = useState<StudentResult | null>(null);
    const [questionType, setQuestionType] = useState<
        "open" | "closed" | "ordered" | "matching" | "filltheblanks" | "truefalse" | undefined
    >(undefined);

    const start = () => {
        const socket = new SockJS(`${process.env.REACT_APP_API_URL}/quiz-websocket`);
        const client = new Client({
            webSocketFactory: () => socket,
            onConnect: () => {
                setStompClient(client);

                client.subscribe(`/topic/quiz/${fullQuizCode}/question`, (message) => {
                    const questionData = JSON.parse(message.body);
                    setQuestion(questionData.questionText);
                    setPossibleAnswers(questionData.possibleAnswers);
                    setImageLinks(questionData.imageLink);
                    setQuestionType(questionData.questionType);
                    setSelected(false);
                    setCorrectAnswer(null);
                });

                client.subscribe(`/topic/quiz/${fullQuizCode}/answers`, (message) => {
                    setCorrectAnswer(message.body);
                });

                client.subscribe(`/topic/quiz/${fullQuizCode}/end`, (message) => {
                    try {
                        const parsed = message.body ? JSON.parse(message.body) : [];
                        const results: StudentResult[] = Array.isArray(parsed) ? parsed : [];
                        const mine = results.find((r) => r.studentId === studentId) ?? null;
                        setStudentResult(mine);
                    } catch {
                        setStudentResult(null);
                    }
                    setIsEnded(true);
                });

                client.subscribe(`/topic/quiz/${fullQuizCode}/error`, (message) => {
                    setMessage(message.body);
                });

                client.subscribe(`/topic/quiz/${fullQuizCode}`, (message) => {
                    setMessage(message.body);
                });

                client.publish({ destination: `/app/join-quiz`, body: fullQuizCode });
            },
        });

        client.activate();
        return client;
    };

    return {
        stompClient,
        message,
        question,
        questionType,
        correctAnswer,
        possibleAnswers,
        imageLinks,
        selected,
        isEnded,
        studentId,
        studentResult,
        setSelected,
        start,
    };
};

export default StartQuiz;