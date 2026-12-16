import React from "react";
import QuizQuestion, { QuestionType } from "../bodyParts/QuizQuestion";
import WaitScreen from "../bodyParts/WaitScreen";
import PersonalScore from "./PersonalScore";
import { StudentResult } from "../styleSheets/StartQuiz";


type playQuizProps = {
    question: any | null;
    questionType?: QuestionType;
    answers: string[];
    correctAnswer: string | null;
    imageUrl: string | null;
    handleOptionSelect: (option: string) => void;
    selected?: boolean;
    end: boolean;
    studentResult?: StudentResult | null;
};

const PlayQuizGame = ({
    question,
    questionType,
    answers,
    correctAnswer,
    imageUrl,
    handleOptionSelect,
    selected,
    end,
    studentResult,
}: playQuizProps) => {
    if (end) {
        return <PersonalScore studentResult={studentResult} />;
    }

    if (!question) {
        return <WaitScreen message="Wait for others to join" />;
    }

    return (
        <QuizQuestion
            questionString={question}
            questionType={questionType}
            possibleAnswers={answers}
            imageUrl={imageUrl}
            handleOptionSelect={handleOptionSelect}
            selected={selected}
            correctAnswer={correctAnswer === null ? null : correctAnswer}
        />
    );
};

export default PlayQuizGame;