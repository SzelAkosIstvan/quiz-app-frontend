import React, { useEffect, useState } from "react";
import Question from "./Question";
import MultipleChoice from "./multipleChoice/MultipleChoice";
import GuessTheAnswer from "./openEnded/GuessTheAnswer";
import TrueFalseChoice from "./trueORfalse/TrueFalseChoice";
import OrderChoice from "./ordering/OrderChoice";
import MatchingChoice from "./matching/MatchingChoice";
import FillTheBlank from "./fillBlanks/FillTheBlank";
import HeaderW from "../headers/HeaderW";
import TimeRemaining from "../quiz/TimeRemaining";

export type QuestionType =
    | "open"
    | "closed"
    | "ordered"
    | "matching"
    | "filltheblanks"
    | "truefalse";

type quizQuestionProps = {
    questionString: string;
    possibleAnswers: string[];
    imageUrl?: string | null;
    handleOptionSelect: (option: string) => void;
    selected?: boolean;
    correctAnswer?: string | null;
    questionType?: QuestionType;
};

const detectQuestionType = (
    questionString: string,
    possibleAnswers: string[],
    explicitType?: QuestionType
): QuestionType => {
    if (explicitType) return explicitType;
    if (/_{3,}/.test(questionString)) return "filltheblanks";
    if (
        possibleAnswers.length >= 2 &&
        possibleAnswers.every((ans) => ans.includes(" -> "))
    ) {
        return "matching";
    }
    if (
        possibleAnswers.length === 2 &&
        possibleAnswers.every((ans) =>
            ["true", "false"].includes(ans.trim().toLowerCase())
        )
    ) {
        return "truefalse";
    }
    if (possibleAnswers.length === 1) return "open";
    // Temporary fallback when backend does not broadcast questionType yet:
    // closed questions always have 4 options; ordered commonly has 3, 5, or 6
    if (possibleAnswers.length === 3 || possibleAnswers.length >= 5) {
        return "ordered";
    }
    return "closed";
};

const QuizQuestion = ({
    questionString,
    possibleAnswers,
    imageUrl,
    handleOptionSelect,
    selected,
    correctAnswer,
    questionType,
}: quizQuestionProps) => {
    const [pickedOption, setPickedOption] = useState<string | null>(null);
    const resolvedType = detectQuestionType(questionString, possibleAnswers, questionType);
    const normalizedCorrect = correctAnswer ?? null;

    useEffect(() => {
        setPickedOption(null);
    }, [questionString]);

    const handleMultipleChoiceSelect = (option: string) => {
        setPickedOption(option);
        handleOptionSelect(option);
    };

    return (
        <>
            <HeaderW />
            <Question
                question={
                    resolvedType === "filltheblanks"
                        ? "Fill in the blank(s):"
                        : questionString
                }
                visualUrl={imageUrl}
            />

            {resolvedType === "closed" && (
                <MultipleChoice
                    possibleAnswers={possibleAnswers}
                    onSelect={handleMultipleChoiceSelect}
                    selectedOption={pickedOption}
                    correctOption={normalizedCorrect}
                    selected={selected}
                />
            )}

            {resolvedType === "truefalse" && (
                <TrueFalseChoice
                    possibleAnswers={possibleAnswers}
                    onSelect={handleOptionSelect}
                    correctOption={normalizedCorrect}
                    selected={selected}
                />
            )}

            {resolvedType === "ordered" && (
                <OrderChoice
                    possibleAnswers={possibleAnswers}
                    onSubmit={handleOptionSelect}
                    correctOrder={normalizedCorrect}
                    selected={selected}
                />
            )}

            {resolvedType === "matching" && (
                <MatchingChoice
                    possibleAnswers={possibleAnswers}
                    onSubmit={handleOptionSelect}
                    correctAnswer={normalizedCorrect}
                    selected={selected}
                />
            )}

            {resolvedType === "filltheblanks" && (
                <FillTheBlank
                    questionString={questionString}
                    onSubmit={handleOptionSelect}
                    correctAnswer={normalizedCorrect}
                    selected={selected}
                />
            )}

            {resolvedType === "open" && (
                <GuessTheAnswer
                    onSubmit={handleOptionSelect}
                    selected={selected}
                    correctAnswer={normalizedCorrect}
                    questionKey={questionString}
                />
            )}

            <TimeRemaining />
        </>
    );
};

export default QuizQuestion;