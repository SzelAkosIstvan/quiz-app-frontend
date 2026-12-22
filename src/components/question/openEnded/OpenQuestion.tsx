import React from "react";
import ImageUpload from "../ImageUpload";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {faDeleteLeft, faWandMagicSparkles, faUpRightAndDownLeftFromCenter, faDownLeftAndUpRightToCenter, faParachuteBox} from "@fortawesome/free-solid-svg-icons";

interface OpenQuestionProps {
    question: string,
    possibleAns: string,
    imageURL: string | null,
    setQuestion: (question: string) => void,
    setAnswer: (answers: string) => void,
    setImage: (image: string | null) => void,
    deleteQuestion: () => void
}

const OpenQuestion: React.FC<OpenQuestionProps> = ({
                                                       question,
                                                       possibleAns = "",
                                                       imageURL = null,
                                                       setQuestion,
                                                       setAnswer,
                                                       setImage,
                                                       deleteQuestion
                                                   }) => {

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
                    <div className="asdd">
                        <input
                            type="text"
                            className="new-question-answer"
                            onChange={(e) => setAnswer(e.target.value)}
                            value={possibleAns}
                            placeholder={`Correct answer`}
                        />
                        <button className="set-as-correct">
                            <FontAwesomeIcon icon={faUpRightAndDownLeftFromCenter} className="remove-button-icon"/>
                        </button>
                    </div>
                    <button className="use-ai-comparison">
                        <FontAwesomeIcon icon={faWandMagicSparkles} className="remove-button-icon"/>
                    </button>
                </div>
            </div>
            <ImageUpload url={imageURL} setUrl={setImage}/>
            <button type="button" className="remove-question" onClick={handleExit}>
                <FontAwesomeIcon icon={faDeleteLeft} className="remove-button-icon"/>
            </button>
        </div>
    );
};

export default OpenQuestion;