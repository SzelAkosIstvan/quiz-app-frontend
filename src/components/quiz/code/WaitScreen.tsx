import React from "react";
import HeaderW from "../../headers/HeaderW";

type WaitScreenProps = {
    message: string;
}

const WaitScreen = ({message}: WaitScreenProps) => {
    return (
        <>
            <HeaderW/>
            <h1 style={{ color: '#003973'}}>{message}</h1>
        </>
    );
};

export default WaitScreen;