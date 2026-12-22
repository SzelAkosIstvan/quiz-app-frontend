import React, { useState, useEffect, useRef } from "react";
import OpenQuestion from "./openEnded/OpenQuestion";
import ClosedQuestion from "./multipleChoice/ClosedQuestion";
import QuestionAddButtons from "./QuestionAddButtons";
import CorrectListQuestion from "./ordering/CorrectListQuestion";
import MatchingQuestion, { MatchPair } from "./matching/MatchingQuestion";
import FillBlankQuestion from "./fillBlanks/FillBlankQuestion";
import TrueFalseQuestion from "./trueORfalse/TrueFalseQuestion";

interface Question {
    type: "open" | "closed" | "ordered" | "matching" | "filltheblanks" | "truefalse";
    question: string;
    possibleAns: string[];
    correctAnswer?: string;
    correctOrder?: string[];
    pairs?: MatchPair[];
    questionImage: string | null;
}

const NewQuizContent: React.FC = () => {
    const [questions, setQuestions] = useState<Question[]>(() => {
        const savedQuestions = localStorage.getItem("questions");
        return savedQuestions ? JSON.parse(savedQuestions) : [];
    });

    const bottomRef = useRef<HTMLDivElement>(null);
    const [lastAction, setLastAction] = useState<"add" | "delete" | null>(null);

    useEffect(() => {
        if (lastAction === "add" && questions.length > 0) {
            bottomRef.current?.scrollIntoView({ behavior: "smooth" });
            setLastAction(null);
        }
    }, [questions.length, lastAction]);

    useEffect(() => {
        localStorage.setItem("questions", JSON.stringify(questions));
    }, [questions]);

    const addOpenQuestion = () => {
        setQuestions((prev) => [
            ...prev,
            { type: "open", question: "", possibleAns: [], correctAnswer: "", questionImage: null },
        ]);
        setLastAction("add");
    };

    const addClosedQuestion = () => {
        setQuestions((prev) => [
            ...prev,
            { type: "closed", question: "", possibleAns: ["", "", "", ""], correctAnswer: "", questionImage: null },
        ]);
        setLastAction("add");
    };

    const addOrderQuestion = () => {
        const initialOrder = ["", "", "", ""];
        setQuestions((prev) => [
            ...prev,
            {
                type: "ordered",
                question: "",
                possibleAns: initialOrder,
                correctOrder: initialOrder,
                correctAnswer: JSON.stringify(initialOrder),
                questionImage: null,
            },
        ]);
        setLastAction("add");
    };

    const addMatchingQuestion = () => {
        const initialPairs: MatchPair[] = [
            { left: "", right: "" },
            { left: "", right: "" },
            { left: "", right: "" },
        ];
        setQuestions((prev) => [
            ...prev,
            {
                type: "matching",
                question: "",
                possibleAns: initialPairs.map((p) => `${p.left} -> ${p.right}`),
                pairs: initialPairs,
                correctAnswer: JSON.stringify(initialPairs),
                questionImage: null,
            },
        ]);
        setLastAction("add");
    };

    const addFillBlankQuestion = () => {
        setQuestions((prev) => [
            ...prev,
            {
                type: "filltheblanks",
                question: "",
                possibleAns: [""],
                correctAnswer: JSON.stringify([""]),
                questionImage: null,
            },
        ]);
        setLastAction("add");
    };

    const addTrueFalseQuestion = () => {
        setQuestions((prev) => [
            ...prev,
            {
                type: "truefalse",
                question: "",
                possibleAns: ["True", "False"],
                correctAnswer: "True",
                questionImage: null,
            },
        ]);
        setLastAction("add");
    };

    const setNewQuestion = (index: number, newQuestion: string) => {
        setQuestions((prev) =>
            prev.map((q, i) => (i === index ? { ...q, question: newQuestion } : q))
        );
    };

    const setCorrectAns = (index: number, correctAns: string) => {
        setQuestions((prev) =>
            prev.map((q, i) => (i === index ? { ...q, correctAnswer: correctAns } : q))
        );
    };

    const setCorrectOrdering = (index: number, correctOrder: string[]) => {
        setQuestions((prev) =>
            prev.map((q, i) =>
                i === index
                    ? {
                          ...q,
                          possibleAns: correctOrder,
                          correctOrder,
                          correctAnswer: JSON.stringify(correctOrder),
                      }
                    : q
            )
        );
    };

    const setQuestionImage = (index: number, questionImg: string | null) => {
        setQuestions((prev) =>
            prev.map((q, i) => (i === index ? { ...q, questionImage: questionImg } : q))
        );
    };

    const setPossibleAns = (index: number, ansIndex: number, value: string) => {
        setQuestions((prev) =>
            prev.map((q, i) => {
                if (i !== index) return q;
                const updatedAns = [...(q.possibleAns || [])];
                updatedAns[ansIndex] = value;

                if (q.type === "ordered") {
                    return {
                        ...q,
                        possibleAns: updatedAns,
                        correctOrder: updatedAns,
                        correctAnswer: JSON.stringify(updatedAns),
                    };
                }

                return {
                    ...q,
                    possibleAns: updatedAns,
                };
            })
        );
    };

    const setQuestionPairs = (index: number, pairs: MatchPair[]) => {
        setQuestions((prev) =>
            prev.map((q, i) =>
                i === index
                    ? {
                          ...q,
                          pairs,
                          possibleAns: pairs.map((p) => `${p.left} -> ${p.right}`),
                          correctAnswer: JSON.stringify(pairs),
                      }
                    : q
            )
        );
    };

    const setFillBlanks = (index: number, blanks: string[]) => {
        setQuestions((prev) =>
            prev.map((q, i) =>
                i === index
                    ? {
                          ...q,
                          possibleAns: blanks,
                          correctAnswer: JSON.stringify(blanks),
                      }
                    : q
            )
        );
    };

    const deleteQuestion = (index: number) => {
        setQuestions((prev) => prev.filter((_, i) => i !== index));
        setLastAction("delete");
    };

    return (
        <div className="new-quiz-body">
            {questions.map((question, index) => (
                <div key={index}>
                    {question.type === "open" ? (
                        <OpenQuestion
                            question={question.question}
                            possibleAns={question.correctAnswer ?? ""}
                            imageURL={question.questionImage}
                            setQuestion={(newQuestion) => setNewQuestion(index, newQuestion)}
                            setAnswer={(correctAns) => {
                                setPossibleAns(index, 0, correctAns);
                                setCorrectAns(index, correctAns);
                            }}
                            setImage={(newImage) => setQuestionImage(index, newImage)}
                            deleteQuestion={() => deleteQuestion(index)}
                        />
                    ) : question.type === "closed" ? (
                        <ClosedQuestion
                            question={question.question}
                            possibleAns={question.possibleAns}
                            imageURL={question.questionImage}
                            setQuestion={(newQuestion) => setNewQuestion(index, newQuestion)}
                            setAnswer={(ansIndex, possibleAns) =>
                                setPossibleAns(index, ansIndex, possibleAns)
                            }
                            setCorrectAns={(correctAns) => setCorrectAns(index, correctAns)}
                            correctAnsIndex={question.possibleAns.indexOf(
                                question.correctAnswer ?? ""
                            )}
                            setImage={(newImage) => setQuestionImage(index, newImage)}
                            deleteQuestion={() => deleteQuestion(index)}
                        />
                    ) : question.type === "ordered" ? (
                        <CorrectListQuestion
                            question={question.question}
                            possibleAns={question.possibleAns}
                            imageURL={question.questionImage}
                            setQuestion={(newQuestion) => setNewQuestion(index, newQuestion)}
                            setAnswer={(ansIndex, possibleAns) =>
                                setPossibleAns(index, ansIndex, possibleAns)
                            }
                            setAnswers={(newOrder) => setCorrectOrdering(index, newOrder)}
                            setCorrectAns={(correctAns) => setCorrectAns(index, correctAns)}
                            setImage={(newImage) => setQuestionImage(index, newImage)}
                            deleteQuestion={() => deleteQuestion(index)}
                        />
                    ) : question.type === "matching" ? (
                        <MatchingQuestion
                            question={question.question}
                            pairs={question.pairs}
                            imageURL={question.questionImage}
                            setQuestion={(newQuestion) => setNewQuestion(index, newQuestion)}
                            setPairs={(pairs) => setQuestionPairs(index, pairs)}
                            setImage={(newImage) => setQuestionImage(index, newImage)}
                            deleteQuestion={() => deleteQuestion(index)}
                        />
                    ) : question.type === "filltheblanks" ? (
                        <FillBlankQuestion
                            question={question.question}
                            blanks={question.possibleAns.length > 0 ? question.possibleAns : [""]}
                            imageURL={question.questionImage}
                            setQuestion={(newQuestion) => setNewQuestion(index, newQuestion)}
                            setBlanks={(blanks) => setFillBlanks(index, blanks)}
                            setImage={(newImage) => setQuestionImage(index, newImage)}
                            deleteQuestion={() => deleteQuestion(index)}
                        />
                    ) : question.type === "truefalse" ? (
                        <TrueFalseQuestion
                            question={question.question}
                            correctAnswer={question.correctAnswer}
                            imageURL={question.questionImage}
                            setQuestion={(newQuestion) => setNewQuestion(index, newQuestion)}
                            setCorrectAns={(ans) => setCorrectAns(index, ans)}
                            setImage={(newImage) => setQuestionImage(index, newImage)}
                            deleteQuestion={() => deleteQuestion(index)}
                        />
                    ) : null}
                </div>
            ))}
            <div ref={bottomRef} />
            <QuestionAddButtons
                addOpenQuestion={addOpenQuestion}
                addClosedQuestion={addClosedQuestion}
                addOrderQuestion={addOrderQuestion}
                addMatchingQuestion={addMatchingQuestion}
                addFillBlankQuestion={addFillBlankQuestion}
                addTrueFalseQuestion={addTrueFalseQuestion}
            />
        </div>
    );
};

export default NewQuizContent;