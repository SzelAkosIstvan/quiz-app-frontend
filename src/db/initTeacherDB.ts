const DB_NAME = "TeacherQuizDB";
const DB_VERSION = 1;

export interface QuizInfo {
    quizId: string;
    title: string;
    date: number;
}

export interface StudentResponse {
    quizId: string;
    studentId: string;
    questionId: string;
    studentAnswer: string;
    score: number; // float/double
    timestamp: number;
}

export interface StudentTotal {
    quizId: string;
    studentId: string;
    totalScore: number;
    lastUpdated: number;
}

export const initTeacherDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        const request = indexedDB.open(DB_NAME, DB_VERSION);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;

            // 1. Kvízek táblája
            if (!db.objectStoreNames.contains("quizzes")) {
                db.createObjectStore("quizzes", { keyPath: "quizId" });
            }

            // 2. Válaszok táblája (részletes adatok)
            if (!db.objectStoreNames.contains("responses")) {
                const responseStore = db.createObjectStore("responses", {
                    keyPath: ["quizId", "studentId", "questionId"]
                });
                // Index a statisztikákhoz: melyik kérdésre hány válasz jött
                responseStore.createIndex("questionIdx", ["quizId", "questionId"], { unique: false });
            }

            // 3. Ranglista tábla (összesített pontok)
            if (!db.objectStoreNames.contains("leaderboard")) {
                const leaderboardStore = db.createObjectStore("leaderboard", {
                    keyPath: ["quizId", "studentId"]
                });
                // FONTOS: Index a pontszám alapú rendezéshez
                // A [quizId, totalScore] páros lehetővé teszi, hogy kvízenként rangsoroljunk
                leaderboardStore.createIndex("rankingIdx", ["quizId", "totalScore"], { unique: false });
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const processIncomingResponse = async (db: IDBDatabase, response: StudentResponse) => {
    const tx = db.transaction(["responses", "leaderboard"], "readwrite");

    // 1. Válasz mentése
    const responseStore = tx.objectStore("responses");
    await responseStore.put(response);

    // 2. Összpontszám frissítése a leaderboard táblában
    const leaderboardStore = tx.objectStore("leaderboard");
    const studentKey = [response.quizId, response.studentId];

    // Megnézzük, van-e már rekordja
    const getReq = leaderboardStore.get(studentKey);

    getReq.onsuccess = () => {
        const currentData: StudentTotal = getReq.result || {
            quizId: response.quizId,
            studentId: response.studentId,
            totalScore: 0,
            lastUpdated: 0
        };

        // Itt vigyázz: ha egy már létező választ módosít a diák,
        // akkor a régi pontot le kellene vonni.
        // Feltételezzük, hogy ez egy új válasz (increment).
        currentData.totalScore += response.score;
        currentData.lastUpdated = Date.now();

        leaderboardStore.put(currentData);
    };

    return new Promise<void>((res, rej) => {
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
    });
};

export const getTop5 = (db: IDBDatabase, quizId: string): Promise<StudentTotal[]> => {
    return new Promise((resolve) => {
        const tx = db.transaction("leaderboard", "readonly");
        const index = tx.objectStore("leaderboard").index("rankingIdx");

        // Tartomány: csak az adott kvízhez tartozó pontok, csökkenő sorrendben
        const range = IDBKeyRange.bound([quizId, 0], [quizId, Infinity]);
        const results: StudentTotal[] = [];

        // 'prev' irány = csökkenő (legmagasabb pontszám elöl)
        index.openCursor(range, "prev").onsuccess = (event) => {
            const cursor = (event.target as IDBRequest<IDBCursorWithValue>).result;
            if (cursor && results.length < 5) {
                results.push(cursor.value);
                cursor.continue();
            } else {
                resolve(results);
            }
        };
    });
};