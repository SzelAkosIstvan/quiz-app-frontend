import React, { useEffect } from "react";
import Bubble from "../../home/Bubble";
import { getUserImage, getUserName, searchStyle } from "../../../hooks/userData";
import BackButton from "../../home/BackButton";
import { faHouse } from "@fortawesome/free-solid-svg-icons";
import { StudentResult } from "../../../hooks/StartQuiz";

type DisplayScoreProps = {
    studentResult?: StudentResult | null;
};

const formatOrdinal = (rank: number): string => {
    const mod100 = rank % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
    switch (rank % 10) {
        case 1:
            return `${rank}st`;
        case 2:
            return `${rank}nd`;
        case 3:
            return `${rank}rd`;
        default:
            return `${rank}th`;
    }
};

const DisplayScore = ({ studentResult }: DisplayScoreProps) => {
    const [seed, setSeed] = React.useState("");
    const [style, setStyle] = React.useState("personas");
    const [userName, setUserName] = React.useState("");

    useEffect(() => {
        const imageVal = getUserImage();
        if (imageVal) {
            const userImage = imageVal.split(".")[0];
            const userStyle = searchStyle(imageVal.split(".")[1]);
            setSeed(userImage);
            setStyle(userStyle);
        }
        setUserName(getUserName());
    }, []);

    return (
        <div className="student-score">
            <Bubble
                background={"#E4E4E4"}
                content={`https://api.dicebear.com/9.x/${style}/svg?seed=${seed}`}
                linkTo={"/score"}
                text={null}
            />
            <div className="info">
                <h2>Thank you for being part of today's quiz</h2>
                <h1>{userName}</h1>
                {studentResult ? (
                    <>
                        <h2>You placed {formatOrdinal(studentResult.rank)}</h2>
                        <h3>{studentResult.score.toLocaleString()} points</h3>
                    </>
                ) : (
                    <h2>0 points</h2>
                )}
            </div>
            <BackButton icon={faHouse} text={"Back to main page"} />
        </div>
    );
};

export default DisplayScore;