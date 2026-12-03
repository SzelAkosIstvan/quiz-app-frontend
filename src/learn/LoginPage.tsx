import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {handleLogin} from '../styleSheets/userData';
import Button from '../ui/Button';
import StatusBanner from '../ui/StatusBanner';
import TextField from '../ui/TextField';

interface LoginPageProps {
    setIsAuthenticated: (isAuthenticated: boolean) => void;
    setIsTeacher: (isTeacher: boolean) => void;
}

export var studentId: string;

const LoginPage: React.FC<LoginPageProps> = ({ setIsAuthenticated , setIsTeacher}) => {
    const [id, setId] = useState('');
    const [error, setError] = useState('');
    const [pending, setPending] = useState(false);
    const navigate = useNavigate();

    const submit = async () => {
        setError('');
        setPending(true);
        try {
            const userData = await handleLogin(id);

            if (userData) {
                studentId = id;
                setIsTeacher(userData.isTeacher);
                setIsAuthenticated(true);
                navigate('/');
            }
        } catch (loginError) {
            setError('That ID was not recognized. Check it and try again.');
        } finally {
            setPending(false);
        }
    };

    return (
        <div className="flex min-h-screen flex-col bg-ink">
            <div className="flex flex-1 flex-col items-center justify-center px-4 py-10">
                <div className="mb-8 rounded-xl bg-paper px-4 py-3 shadow-card">
                    <img src="/brand/vdu-quiz-logo.svg" alt="VDU Quiz" className="h-12 w-auto sm:h-14" />
                </div>
                <form
                    className="w-full max-w-md rounded-2xl bg-paper p-6 shadow-card sm:p-8"
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                >
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">Campus access</p>
                    <h1 className="mt-2 text-2xl font-semibold text-ink">Sign in</h1>
                    <p className="mt-2 text-sm text-muted">Enter the ID you use for quizzes. Teachers and students land on different home screens.</p>
                    <div className="mt-6">
                        <TextField
                            label="User ID"
                            type="text"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            autoFocus
                            maxLength={10}
                            autoComplete="username"
                            placeholder="Your ID"
                        />
                    </div>
                    {error && <div className="mt-4"><StatusBanner tone="error">{error}</StatusBanner></div>}
                    <Button type="submit" className="mt-6 w-full" disabled={pending || id.trim() === ''}>
                        {pending ? 'Signing in…' : 'Continue'}
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default LoginPage;
