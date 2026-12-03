const readCookie = (name: string) => {
    const value = `; ${document.cookie}`;
    const parts = value.split(`; ${name}=`);
    if (parts.length === 2) {
        return parts.pop()?.split(";").shift();
    }
    return undefined;
};

export const apiBase = () => (process.env.REACT_APP_API_URL || "").replace(/\/$/, "");

export const authHeaders = (extra?: HeadersInit): Headers => {
    const headers = new Headers(extra);
    const token = readCookie("token");
    if (token) {
        headers.set("Authorization", `Bearer ${token}`);
    }
    return headers;
};

export const apiFetch = (path: string, init: RequestInit = {}) => {
    return fetch(`${apiBase()}${path}`, {
        ...init,
        headers: authHeaders(init.headers),
    });
};

export const deleteQuiz = async (quizId: number) => {
    const response = await apiFetch("/deleteQuiz", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify(String(quizId)),
    });
    if (!response.ok) {
        throw new Error(await response.text());
    }
};

export const loadFileObjectUrl = async (fileKey: string) => {
    const response = await apiFetch(`/file/load?fileKey=${encodeURIComponent(fileKey)}`);
    if (!response.ok) {
        throw new Error(await response.text());
    }
    const blob = await response.blob();
    return URL.createObjectURL(blob);
};

export type StoredReport = {url: string; at: string};

const REPORTS_KEY = "vdu-quiz-reports";

export const rememberReport = (url: string) => {
    const current = readReports();
    current.unshift({url, at: new Date().toISOString()});
    sessionStorage.setItem(REPORTS_KEY, JSON.stringify(current.slice(0, 20)));
};

export const readReports = (): StoredReport[] => {
    try {
        const raw = sessionStorage.getItem(REPORTS_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
};

export const unwrapStompBody = (body: string) => {
    try {
        const parsed = JSON.parse(body);
        return typeof parsed === "string" ? parsed : body;
    } catch {
        return body;
    }
};
