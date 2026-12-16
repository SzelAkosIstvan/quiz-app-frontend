import React from "react";
import HeaderW from "../bodyParts/HeaderW";
import DisplayScore from "../bodyParts/DisplayScore";
import { StudentResult } from "../styleSheets/StartQuiz";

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