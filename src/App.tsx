import React, {useEffect, useState} from 'react';
import {Route, Routes, Navigate, useNavigate, useLocation} from 'react-router-dom';
import './styleSheets/App.css';
import {getCookie ,decodeJwt} from "./hooks/userData";
import StudentQuizComponent from "./pages/quiz/StudentQuizComponent";
import TeacherQuizComponent from "./pages/home/TeacherQuizComponent";
import LoginPage from './pages/login/LoginPage';
import LearnFromGPT from './pages/learn/LearnFromGPT'
import AvatarSetup from "./pages/profile/AvatarSetup";
import CreateNewQuiz from "./pages/workspace/CreateNewQuiz";
import StudentMain from "./pages/home/StudentMain";
import ControlQuiz from "./components/quiz/controller/ControlQuiz";
import PersonalScore from "./components/quiz/statistics/PersonalScore";
import QuizTotal from "./components/quiz/statistics/QuizTotal";


function App() {
    //const [id, setId] = useState('');
    const [isAuthenticated, setIsAuthenticated] = React.useState(false);
    const [isTeacher, setIsTeacher] = React.useState(false);
    const [teacherId, setTeacherId] = useState<string>('');
    const [quizName, setQuizName] = useState<string>('');
    const [quizId, setQuizId] = useState<number>(1);
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {//on loading, it detects if user is logged in or not and sends to '/'
        const token = getCookie('token');//localStorage.getItem("token");
        console.log(token);
        if (token) {
            const decoded = decodeJwt(token);
            console.log(decoded);
            if(decoded) {
                //setId(decoded.id);
                setIsTeacher(decoded.teacherRole);
                    setTeacherId(decoded.id);

                // console.log(decoded.id);
                // console.log(decoded.username);
                // console.log(decoded.teacherRole);
                setIsAuthenticated(true);
            }
        }
    }, []);

    useEffect(() => {
        if (isAuthenticated) {
            if(location.pathname==='/login')
                navigate('/');
            else
                navigate(location.pathname, { replace: true });
        } else {
            navigate('/login');
        }
    }, [isAuthenticated, isTeacher, navigate, location.pathname]);

    return (
    <div className="App">
            <Routes>
                <Route path="/login" element={<LoginPage setIsAuthenticated={setIsAuthenticated} setIsTeacher={setIsTeacher} />}/>
                <Route
                    path="/"
                    element={
                        isAuthenticated ? (
                            isTeacher ? (
                                <TeacherQuizComponent setQuizName={setQuizName} setQuizId={setQuizId}/>
                            ) : (
                                <StudentMain/>
                                // <StudentQuizComponent />
                            )
                        ) : (
                            <Navigate to="/login" replace />
                        )
                    }
                />
                <Route
                    path="/quiz"
                    element={
                        isAuthenticated? (
                            isTeacher? (
                                <ControlQuiz QuizName={quizName} teacherId={teacherId} quizID={quizId} />
                            ) : (
                                <StudentQuizComponent />
                            )
                        ):(
                            <Navigate to="/login" replace />
                        )}
                />
                <Route
                    path="/learn"
                    element={
                        isAuthenticated? (
                            <LearnFromGPT />
                        ) : (
                            <Navigate to="/login" replace />
                        )}
                />
                <Route
                    path="/avatar"
                    element={
                        isAuthenticated? (
                            <AvatarSetup />
                        ) : (
                            <Navigate to="/login" replace />
                        )}
                />
                <Route
                    path="/quiz_lab"
                    element={
                        isTeacher? (
                                <CreateNewQuiz />
                        ) : (
                            <Navigate to="/login" replace />
                        )}
                />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
    </div>
  );
}

export default App;
