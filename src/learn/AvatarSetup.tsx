import React from "react";
import AvatarCreator from "../bodyParts/AvatarCreator";
import Header from "../bodyParts/Header";

const AvatarSetup: React.FC = () =>{
    return (
        <div className="min-h-screen bg-surface">
            <Header />
            <AvatarCreator />
        </div>
    );
}

export default AvatarSetup;
