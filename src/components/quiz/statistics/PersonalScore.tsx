import React from "react";
import HeaderW from "../../headers/HeaderW";
import DisplayScore from "./DisplayScore";
import { StudentResult } from "../../../hooks/StartQuiz";

type PersonalScoreProps = {
    studentResult?: StudentResult | null;
};

const PersonalScore = ({ studentResult }: PersonalScoreProps) => {
    return (
        <>
            <HeaderW />
            <DisplayScore studentResult={studentResult} />
        </>
    );
};

export default PersonalScore;