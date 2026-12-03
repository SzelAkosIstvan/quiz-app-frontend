import React from "react";
import {FontAwesomeIcon} from "@fortawesome/react-fontawesome";
import {IconDefinition} from "@fortawesome/free-solid-svg-icons";
import {useLocation, useNavigate} from "react-router-dom";
import {handleLogout} from "../styleSheets/userData";

type BackProps = {
    icon: IconDefinition;
    text: string;
}

const BackButton = ({icon, text}: BackProps) => {
    const navigate = useNavigate();
    const location = useLocation();

    const handleClick = () => {
        if (location.pathname === "/") {
            handleLogout();
            window.location.reload();
        } else {
            navigate("/");
        }
    };

    return (
        <button
            className="inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold text-ink hover:bg-paper"
            onClick={handleClick}
        >
            <FontAwesomeIcon icon={icon} />
            <span>{text}</span>
        </button>
    );
};

export default BackButton;
