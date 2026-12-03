import React, {useCallback, useEffect, useState} from 'react';
import {useNavigate} from "react-router-dom";
import BackButton from "../bodyParts/BackButton";
import {faHouseLock} from "@fortawesome/free-solid-svg-icons";
import {getQuizList, QuizListData} from "../styleSheets/userData";
import TeacherLogPopup from "../bodyParts/TeacherLogPopup";
import AppHeader from "../ui/AppHeader";
import Button from "../ui/Button";
import Card from "../ui/Card";
import StatusBanner from "../ui/StatusBanner";
import {deleteQuiz} from "../api/client";

interface TeacherProps {
    setQuizName: (name: string) => void;
    setQuizId: (id: number) => void;
}

const TeacherQuizComponent: React.FC<TeacherProps> = ({setQuizName, setQuizId}: TeacherProps) => {
    const navigate = useNavigate();
    const [options, setOptions] = useState<QuizListData[]>([]);
    const [selectedQuiz, setSelectedQuiz] = useState<QuizListData>();
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const hasQuizzes = options.length > 0 && options[0].id !== -1;

    const loadQuizzes = useCallback(async () => {
        setLoading(true);
        setError("");
        try {
            const quizzes = await getQuizList();
            if (quizzes.length > 0) {
                const formatted = quizzes.map((quiz: object) => {
                    const [name, id] = Object.entries(quiz)[0];
                    return { name, id: Number(id) };
                });
                setOptions(formatted);
                setSelectedQuiz(formatted[0]);
            } else {
                setOptions([]);
                setSelectedQuiz(undefined);
            }
        } catch (loadError) {
            console.error("Failed to fetch quizzes:", loadError);
            setError("Quizzes could not be loaded. Check that the API is running and you are signed in.");
            setOptions([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const startQuiz = () => {
        if (selectedQuiz && selectedQuiz.id !== -1) {
            setQuizName(selectedQuiz.name);
            setQuizId(selectedQuiz.id);
            navigate('/quiz');
        }
    };

    const newQuiz = () => {
        navigate(`/quiz_lab`)
    }

    const handleQuizSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selected = options.find(opt => opt.name === e.target.value);
        if (selected) {
            setSelectedQuiz(selected);
        }
    };

    const removeSelected = async () => {
        if (!selectedQuiz || selectedQuiz.id === -1) {
            return;
        }
        if (!window.confirm(`Delete “${selectedQuiz.name}”?`)) {
            return;
        }
        setNotice("");
        setError("");
        try {
            await deleteQuiz(selectedQuiz.id);
            setNotice(`${selectedQuiz.name} was deleted.`);
            await loadQuizzes();
        } catch (deleteError) {
            setError(deleteError instanceof Error ? deleteError.message : "The quiz could not be deleted.");
        }
    };

    useEffect(() => {
        loadQuizzes();
    }, [loadQuizzes]);

    return (
        <div className="min-h-screen bg-surface pb-24">
            <AppHeader>
                <BackButton icon={faHouseLock} text={"Logout"}/>
            </AppHeader>
            <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Teacher</p>
                    <h1 className="text-2xl font-semibold sm:text-3xl">Run a session</h1>
                </div>
                {error && <StatusBanner tone="error">{error}</StatusBanner>}
                {notice && <StatusBanner tone="success">{notice}</StatusBanner>}
                {loading && <StatusBanner tone="info">Loading your quizzes…</StatusBanner>}
                {!loading && !hasQuizzes && !error && (
                    <StatusBanner tone="empty">You do not have any quizzes yet. Create one to start a live session.</StatusBanner>
                )}
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <Card className="flex flex-col justify-between gap-6 p-6">
                        <div>
                            <p className="text-4xl font-light text-primary">+</p>
                            <h2 className="mt-2 text-xl font-semibold">Create a quiz</h2>
                            <p className="mt-2 text-sm text-muted">Add open and closed questions, attach images, and save them to your account.</p>
                        </div>
                        <Button onClick={newQuiz}>Create new quiz</Button>
                    </Card>
                    <Card className="flex flex-col justify-between gap-6 p-6">
                        <div className="flex flex-col gap-3">
                            <h2 className="text-xl font-semibold">Start a live quiz</h2>
                            <label className="text-sm font-medium" htmlFor="quiz-select">Saved quizzes</label>
                            <select
                                id="quiz-select"
                                className="w-full rounded-md border border-line bg-paper px-3 py-2.5 text-base outline-none ring-info focus:ring-2 disabled:opacity-50"
                                onChange={handleQuizSelect}
                                value={selectedQuiz?.name ?? ""}
                                disabled={!hasQuizzes}
                            >
                                {hasQuizzes ? options.map((option) => (
                                    <option value={option.name} key={option.id}>{option.name}</option>
                                )) : <option value="">No quizzes</option>}
                            </select>
                        </div>
                        <div className="flex flex-col gap-2 sm:flex-row">
                            <Button className="flex-1" onClick={startQuiz} disabled={!hasQuizzes}>Start quiz</Button>
                            <Button variant="danger" className="flex-1" onClick={removeSelected} disabled={!hasQuizzes}>Delete</Button>
                        </div>
                    </Card>
                </div>
            </main>
            <TeacherLogPopup/>
        </div>
    );
};

export default TeacherQuizComponent;
