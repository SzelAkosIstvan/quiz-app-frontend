import React, {useEffect, useState} from "react";
import TextField from "../ui/TextField";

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

    const submit = () => {
        const trimmedAnswer = answer.trim();
        if (!trimmedAnswer || inputSent || selected) {
            return;
        }
        onSubmit(trimmedAnswer);
        setInputSent(true);
    };

    return (
        <form
            className="mx-auto flex w-full max-w-xl flex-col gap-3 px-4 pb-24"
            onSubmit={(event) => {
                event.preventDefault();
                submit();
            }}
        >
            <TextField
                label="Your answer"
                type="text"
                onChange={(e) => setAnswer(e.target.value)}
                value={answer}
                disabled={inputSent || selected}
                placeholder="Type your answer"
            />
            <button type="submit" className="rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-paper disabled:opacity-50" disabled={inputSent || selected || answer.trim() === ""}>
                {inputSent || selected ? "Answer sent" : "Submit answer"}
            </button>
        </form>
    );
}

export default GuessTheAnswer;
