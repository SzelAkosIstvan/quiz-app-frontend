import React, {useEffect, useRef} from "react";
import QuizQuestion from "../bodyParts/QuizQuestion";
import WaitScreen from "../bodyParts/WaitScreen";
import PersonalScore from "./PersonalScore";
import {initStudentDB, saveResponse} from "../db/initStudentDB";
import {studentId} from "./LoginPage";

type playQuizProps = {
    question: any | null;
    answers: string[];
    correctAnswer: string | null;
    imageUrl: string | null;
    handleOptionSelect: (option: string) => void;
    selected?: boolean;
    end: boolean;
    quizId: string;
}

const PlayQuizGame = ({question, answers, correctAnswer, imageUrl, handleOptionSelect, selected, end, quizId}: playQuizProps) => {
    const dbRef = useRef<IDBDatabase | null>(null);
    useEffect(() => {
        const setupDB = async () => {
            try {
                dbRef.current = await initStudentDB();
                console.log("IndexedDb connected");
            } catch (error) {
                console.log(error);
            }
        };

        setupDB().then(r => {});
    }, []);

    const handleOptionSelectAndSave = async (option: string) => {
        handleOptionSelect(option);

        if (dbRef.current) {
            try {
                await saveResponse(dbRef.current, {
                    quizId: quizId,      // Statikus Quiz ID
                    studentId: studentId,
                    questionId: question,
                    studentAnswer: option,
                    timestamp: Date.now()
                });
                console.log("Saving...");
            } catch (error) {
                console.error("Error while saving...", error);
            }
        } else {
            console.warn("The database connection isn't established yet");
        }
    }

    return (
        <>
            { !question ? (
                <>
                    { !end ? (
                        <WaitScreen message="Wait for others to join"/>
                    ) : (
                        <PersonalScore/>
                    )}
                </>
            ) : (
                <QuizQuestion
                    questionString={question}
                    possibleAnswers={answers}
                    imageUrl={imageUrl}
                    handleOptionSelect={handleOptionSelectAndSave}
                    selected={selected}
                    correctAnswer={correctAnswer === null ? null : correctAnswer}
                />
            )}
        </>
    );
};

export default PlayQuizGame;