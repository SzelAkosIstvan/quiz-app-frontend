import React from "react";
import { useNavigate } from 'react-router-dom';
import AppHeader from "../ui/AppHeader";

const Header: React.FC = () => {
    const navigate = useNavigate();

    return <AppHeader onLogoClick={() => navigate(-1)} />;
};

export default Header;
