import React, {useEffect} from "react";
import Bubble from "./Bubble";
import {getUserImage, searchStyle} from "../styleSheets/userData";
import BackButton from "./BackButton";
import {faHouseLock} from "@fortawesome/free-solid-svg-icons";

const StudyOptions = () => {
    const [seed, setSeed] = React.useState("");
    const [style, setStyle] = React.useState("personas");

    useEffect(() => {
        const imageVal = getUserImage();
        if (imageVal) {
            const userImage = imageVal.split('.')[0];
            const userStyle = searchStyle(imageVal.split('.')[1]);
            setSeed(userImage);
            setStyle(userStyle);
        }
    }, []);

    return (
        <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
            <div className="flex items-end justify-between gap-3">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Student</p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">What do you want to do?</h1>
                </div>
                <BackButton icon={faHouseLock} text={"Logout"}/>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Bubble background={"#1A1C1E"} content={null} linkTo={"quiz"} text={"Join a live quiz"} />
                <Bubble background={"#007BC0"} content={null} linkTo={"learn"} text={"Train your knowledge"} />
                <Bubble background={"#F4F5F6"} content={`https://api.dicebear.com/9.x/${style}/svg?seed=${seed}`} linkTo={"avatar"} text={"Your avatar"} />
            </div>
        </main>
    );
}

export default StudyOptions;
