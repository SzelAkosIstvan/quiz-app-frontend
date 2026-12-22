import React, { useId } from "react";
import { useNavigate } from "react-router-dom";
import "../../styleSheets/questionStyle.css";

type BubbleProps = {
    background: string;
    content: string | null;
    linkTo: string;
    text: string | null;
    hasSnow?: boolean;
    isSnowGlobe?: boolean;
    isSnowball?: boolean;
};

const SNOWFLAKE_COUNT = 14;
const SPARKLE_COUNT = 10;

const Bubble = ({
    background,
    content,
    linkTo,
    text,
    hasSnow = true,
    isSnowGlobe = false,
    isSnowball = false,
}: BubbleProps) => {
    const navigate = useNavigate();
    const rawId = useId();
    const gradId = `snowCapGrad-${rawId.replace(/:/g, "")}`;

    const handleClick = () => {
        const target = linkTo.startsWith("/") ? linkTo : `/${linkTo}`;
        navigate(target);
    };

    return (
        <div
            className={`bubble ${isSnowGlobe ? "snow-globe" : ""} ${isSnowball ? "snowball" : ""}`}
            style={{ backgroundColor: background }}
            onClick={handleClick}
        >
            <span className="bubble-gloss" aria-hidden="true" />

            <div className="snowball-texture" aria-hidden="true">
                {Array.from({ length: SPARKLE_COUNT }).map((_, i) => (
                    <span key={i} className="snow-sparkle" />
                ))}
            </div>

            <div className="snow-globe-interior" aria-hidden="true">
                {Array.from({ length: SNOWFLAKE_COUNT }).map((_, i) => (
                    <span key={i} className="globe-snowflake" />
                ))}
                <div className="snow-globe-ground" />
            </div>

            {hasSnow && (
                <svg
                    className="bubble-snow"
                    viewBox="0 0 200 72"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                    aria-hidden="true"
                >
                    <defs>
                        <linearGradient id={gradId} x1="100" y1="2" x2="100" y2="66" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#ffffff" />
                            <stop offset="68%" stopColor="#f8fafc" />
                            <stop offset="100%" stopColor="#cbd5e1" />
                        </linearGradient>
                    </defs>
                    <path
                        d="M 16 46 C 35 12, 72 2, 100 2 C 128 2, 165 12, 184 46 C 188 53, 179 60, 170 55 C 159 49, 151 62, 138 60 C 125 58, 120 47, 106 50 C 92 53, 86 65, 71 62 C 57 59, 53 48, 40 52 C 28 56, 12 54, 16 46 Z"
                        fill={`url(#${gradId})`}
                    />
                    <path
                        d="M 38 24 C 58 10, 80 6, 100 6 C 120 6, 142 10, 162 24"
                        stroke="#ffffff"
                        strokeWidth="4"
                        strokeLinecap="round"
                        opacity="0.9"
                    />
                </svg>
            )}

            {content && <img src={content} alt="bubble-content" />}
            {text && <h1>{text}</h1>}

            <div className="snow-globe-base" aria-hidden="true" />
        </div>
    );
};

export default Bubble;