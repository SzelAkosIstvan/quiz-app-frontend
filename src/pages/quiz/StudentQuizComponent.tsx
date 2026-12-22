import React, { useEffect, useState } from 'react';
import Header from "../../components/headers/Header";
import JoinQuiz from "../../components/quiz/code/JoinQuiz";
import StartQuiz from "../../hooks/StartQuiz";
import PlayQuizGame from "../../components/quiz/controller/PlayQuizGame";

const StudentQuizComponent: React.FC = () => {
    const [quizCode, setQuizCode] = useState<string[]>(Array(8).fill(""));

    const {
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
    } = StartQuiz(quizCode);
    
    const submitAnswer = (answer: string) => {
        if (stompClient) {
            const fullQuizCode = quizCode.join("");
            stompClient.publish({
                destination: `/app/submit-answer`,
                body: JSON.stringify({ fullQuizCode, studentId, answer }),
            });
            setSelected(true);
        }
    };

    useEffect(() => {
        return () => {
            if (stompClient) {
                stompClient.deactivate();
            }
        };
    }, [stompClient]);

    return (
        <>
            {message !== "Wait for other people to join" ? (
                <>
                    <div className="background" />
                    <Header />
                    <JoinQuiz quizCode={quizCode} setQuizCode={setQuizCode} start={start} />
                </>
            ) : (
                <PlayQuizGame
                    key={question ? (question.id ?? question.questionText) : 'waiting'}
                    question={question}
                    questionType={questionType}
                    answers={possibleAnswers}
                    correctAnswer={correctAnswer === null ? null : correctAnswer}
                    imageUrl={imageLinks}
                    handleOptionSelect={submitAnswer}
                    selected={selected}
                    end={isEnded}
                    studentResult={studentResult}
                />
            )}
        </>
    );
};

export default StudentQuizComponent;