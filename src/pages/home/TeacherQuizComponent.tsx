import React, {useEffect, useState} from 'react';
import '../../styleSheets/quiz.css';
import {useNavigate} from "react-router-dom";
import BackButton from "../../components/home/BackButton";
import {faHouseLock} from "@fortawesome/free-solid-svg-icons";
import {getQuizList, QuizListData} from "../../hooks/userData";

interface TeacherProps {
    setQuizName: (name: string) => void;
    setQuizId: (id: number) => void;
}

const TeacherQuizComponent: React.FC<TeacherProps> = ({setQuizName, setQuizId}: TeacherProps) => {
    const navigate = useNavigate();
    const [options, setOptions] = useState<QuizListData[]>([]);
    const [selectedQuiz, setSelectedQuiz] = useState<QuizListData>();
    const [quizCode, setquizCode] = useState<string | null>(null);

    const [dragX, setDragX] = useState(0);
    const [isDragging, setIsDragging] = useState(false);
    const [isDismissing, setIsDismissing] = useState(false);
    const startXRef = React.useRef<number | null>(null);
    const bannerRef = React.useRef<HTMLDivElement | null>(null);
    const bannerWidth = bannerRef.current?.offsetWidth || 300;
    const swipeProgress = Math.min(dragX / (bannerWidth * 0.5), 1);

    const startQuiz = () => {
        if (selectedQuiz && selectedQuiz.id !== -1) {
            setQuizName(selectedQuiz.name);
            setQuizId(selectedQuiz.id);
            navigate('/quiz');
        }
    };

    const continueQuiz = () => {
        if (quizCode) {
            navigate(`/quiz`);
        }
    }

    const newQuiz = () => {
        navigate(`/quiz_lab`)
    }

    const handleQuizSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = options.find(opt => opt.name === e.target.value);
        if (selected) {
            setSelectedQuiz(selected);
        }
    };

    // Húzás indítása
    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
        if (isDismissing) return;
        startXRef.current = e.clientX;
        setIsDragging(true);
        e.currentTarget.setPointerCapture(e.pointerId); // Akkor is követi az egeret, ha kimegy a divből
    };

    // Húzás közben
    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging || startXRef.current === null) return;
        const deltaX = e.clientX - startXRef.current;
        // Csak jobbra engedjük húzni (0 vagy pozitív érték)
        setDragX(Math.max(0, deltaX));
    };

    // Húzás elengedése
    const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
        if (!isDragging) return;
        setIsDragging(false);
        e.currentTarget.releasePointerCapture(e.pointerId);

        const width = bannerRef.current?.offsetWidth || 300;
        // Ha legalább a szélesség 45%-áig elhúzta jobbra -> törlés!
        if (dragX > width * 0.45) {
            setIsDismissing(true);
            setDragX(width); // Kicsúszik teljesen jobbra

            setTimeout(() => {
                localStorage.removeItem('activeQuiz');
                setquizCode(null);
                setDragX(0);
                setIsDismissing(false);
                fetchQuizzes(); // Visszatölti a normál kvízlistát
            }, 300);
        } else {
            // Ha nem húzta elég messzire, visszapattan a helyére
            setDragX(0);
        }
        startXRef.current = null;
    };


    const fetchQuizzes = async () => {
        try {
            const quizzes = await getQuizList();
            if (quizzes.length > 0) {
                const formatted = quizzes.map((quiz: object) => {
                    const [name, id] = Object.entries(quiz)[0];
                    return { name, id };
                });
                setOptions(formatted);
                setSelectedQuiz(formatted[0]);
            } else {
                setOptions([{ name: 'You dont have any quizzes', id: -1 }]);
            }
        } catch (error) {
            console.error("Failed to fetch quizzes:", error);
            setOptions([{ name: 'Error loading quizzes', id: -1 }]);
        }
    };

    useEffect(() => {
        console.log(selectedQuiz);
    }, [setQuizName]);

    useEffect(() => {
        const savedValue = localStorage.getItem('activeQuiz');
        if (savedValue && savedValue.trim() !== '') {
            setquizCode(savedValue);
        } else {
            fetchQuizzes();
        }
    }, []);

    return (
        <div className='menu'>
            <header>
                <div className='logo'></div>
            </header>
            <div className="teacher-menu">
                <div className='menu-item' onClick={newQuiz}>
                    <h1>+</h1>
                    <h2>Create new quiz</h2>
                </div>
                <div className="column-wrapper">
                    <div
                        className={`menu-item ${quizCode ? 'has-quiz-code' : ''}`}
                        onClick={() => {
                        if (!quizCode && options.length > 0 && options[0].name !== 'You dont have any quizzes') {
                            startQuiz();
                        } else if (quizCode) {
                            continueQuiz();
                        }
                    }}>
                        {quizCode ? (
                            <div className="active-quiz-info">
                                <span className="status-badge">You have an active session</span>
                                <h3>{selectedQuiz?.name}</h3>
                                <p>Click to continue</p>
                            </div>
                        ) : (
                            <>
                                <select
                                    className="select-quiz"
                                    onClick={(e) => e.stopPropagation()}
                                    onChange={handleQuizSelect}
                                    value={selectedQuiz?.name ?? 'You dont have any quizzes'}
                                    disabled={options.length === 1 && options[0].id === -1}
                                >
                                    {options.map((option) => (
                                        <option value={option.name} key={option.id}>
                                            {option.name}
                                        </option>
                                    ))}
                                </select>
                                <h2>Start Quiz</h2>
                            </>
                        )}
                    </div>

                    {quizCode && (
                        <div
                        ref={bannerRef}
                        className="quiz-code-banner-wrapper"
                        style={{
                            // Ahogy húzod jobbra, egyre erősebb pirosra vált a háttér
                            backgroundColor: `rgba(211, 47, 47, ${0.15 + swipeProgress * 0.85})`
                        }}
                    >
                        {/* Háttérben megjelenő jelzés, amikor elhúzod */}
                        <div className="swipe-delete-hint" style={{ opacity: swipeProgress }}>
                            Release to close quiz
                        </div>
                
                        {/* Maga a húzható kártya */}
                        <div
                            className={`quiz-code-draggable ${!isDragging && dragX === 0 ? 'hint-nudge' : ''}`}
                            onPointerDown={handlePointerDown}
                            onPointerMove={handlePointerMove}
                            onPointerUp={handlePointerUp}
                            onPointerCancel={handlePointerUp}
                            style={{
                                transform: `translateX(${dragX}px)`,
                                // Húzás közben nincs transition (azonnal követi az ujjad/egered), elengedéskor simán visszapattan
                                transition: isDragging ? 'none' : 'transform 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                                // Pirosas árnyalat a kártyán is húzás közben
                                backgroundColor: swipeProgress > 0
                                    ? `rgb(${31 + swipeProgress * 160}, ${34 - swipeProgress * 15}, ${41 - swipeProgress * 20})`
                                    : '#1f2229'
                            }}
                        >
                            <span>Active code: <strong>{quizCode}</strong></span>
                        </div>
                    </div>
                    )}
                </div>
            </div>
            <BackButton icon={faHouseLock} text={"Logout"}/>
        </div>
    );
};

export default TeacherQuizComponent;