import React from "react";
import AvatarCreator from "../../components/profile/AvatarCreator";
import Header from "../../components/headers/Header";

const AvatarSetup: React.FC = () =>{
    return (
        <>
            <div className="background" />
            <Header />
            <AvatarCreator />
        </>
    );
}

export default AvatarSetup;