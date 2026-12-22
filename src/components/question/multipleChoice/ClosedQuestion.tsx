import React from "react";
import ImageUpload from "../ImageUpload";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faCircleCheck, faDeleteLeft} from "@fortawesome/free-solid-svg-icons";

interface CloedQuestionProps {
    question: string,
    possibleAns?: string[],
    imageURL: string | null,
    setQuestion: (question: string) => void,
    setAnswer: (ansIndex: number, answers: string) => void,
    setCorrectAns: (correctAns: string) => void,
    correctAnsIndex: number,
    setImage: (image: string | null) => void,
    deleteQuestion: () => void
}

const ClosedQuestion: React.FC<CloedQuestionProps> = ({
                                                          question,
                                                          possibleAns = ['', '', '', ''],
                                                          imageURL = null,
                                                          setQuestion,
                                                          setAnswer,
                                                          setCorrectAns,
                                                          correctAnsIndex,
                                                          setImage,
                                                          deleteQuestion
                                                      }: CloedQuestionProps) => {
    const [isLeaving, setIsLeaving] = React.useState(false);
    const handleExit = () => {
        setIsLeaving(true);
        setTimeout(() => {
            deleteQuestion();
        }, 400);
    }

    return (
        <div className={`new-question ${isLeaving ? 'disappear-animation' : 'appear-animation'}`}>
            <div className="question-answer-container">
                <input
                    type="text"
                    className="new-question-title"
                    onChange={(e) => setQuestion(e.target.value)}
                    value={question}
                    placeholder="Enter your question"
                />
                <div className="asd">
                    {possibleAns.map((answer, index) => (
                        <div className="asdd" key={index}>
                            <input
                                key={index}
                                type="text"
                                className="new-question-answer"
                                onChange={(e) => setAnswer(index, e.target.value)}
                                value={answer}
                                placeholder={`Option ${index + 1}`}
                            />
                            <button
                                type="button"
                                className="set-as-correct"
                                onClick={() => setCorrectAns(answer)}
                                id={(index === correctAnsIndex) ? "correct-answer" : ""}
                            >
                                <FontAwesomeIcon icon={faCircleCheck}/>
                            </button>
                        </div>
                    ))}
                </div>
            </div>
            <ImageUpload url={imageURL} setUrl={setImage}/>
            <button type="button" className="remove-question" onClick={handleExit}>
                <FontAwesomeIcon icon={faDeleteLeft} className="remove-button-icon"/>
            </button>
        </div>
    );
};

export default ClosedQuestion;