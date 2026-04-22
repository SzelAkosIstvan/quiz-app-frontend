import React, {useEffect, useState} from "react";
import '../styleSheets/questionStyle.css'

type GuessTheAnswerProps = {
    onSubmit: (answer: string) => void;
    selected?: boolean;
}

const GuessTheAnswer = ({ onSubmit, selected }: GuessTheAnswerProps) => {
    const [inputSent, setInputSent] = useState(false);
    const [answer, setAnswer] = useState("");

    useEffect(() => {
        if (!selected) {
            setInputSent(false);
            setAnswer("");
        }
    }, [selected]);

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter') {
            const trimmedAnswer = answer.trim();
            if (!trimmedAnswer) {
                return;
            }

            onSubmit(trimmedAnswer);
            setInputSent(true);
        }
    }

    return (
        <div className="multiple-choice" style={{ display: "flex", justifyContent: "space-around"}}>
            <input
                type={"text"}
                className="student-guess"
                onKeyDown={handleKeyDown}
                onChange={(e) => setAnswer(e.target.value)}
                value={answer}
                disabled={inputSent || selected}
            />
        </div>
    );
}

export default GuessTheAnswer;