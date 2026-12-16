import React, {useState} from "react";
import '../styleSheets/quiz.css';

const TestInfos = () => {
    const [isExpanded, setIsExpanded] = useState(false);

    // Görgetésre is kinyílik (felfelé görgetésnél a kis sávon)
    const handleScroll = (e: { deltaY: number; }) => {
        if (!isExpanded && e.deltaY < 0) {
            setIsExpanded(true);
        }
    };

    return (
        <div
            className={`teacher-log-popup ${isExpanded ? 'expanded' : ''}`}
            onClick={() => setIsExpanded(true)}
            onWheel={handleScroll}
        >
            <div className="popup-header">
                <h1>Past quizzes logs</h1>
                {isExpanded && (
                    <button className="close-btn" onClick={(e) => {
                        e.stopPropagation(); // Hogy ne nyíljon vissza rögtön
                        setIsExpanded(false);
                    }}>✕</button>
                )}
            </div>

            <div className="logs-data-table">
                {/* Itt lesznek az adatok, amik csak kinyitott állapotban látszanak jól */}
                <div className="logs-data-rows">
                    {/* Táblázat tartalom */}
                </div>
            </div>
        </div>
    );
};

export default TestInfos;