const DB_NAME = "StudentQuizDB";
const STORE_NAME = "responses";

// Az interface-t érdemes kint hagyni
export interface QuizResponse {
    quizId: string;
    studentId: string;
    questionId: string;
    studentAnswer: string;
    timestamp: number;
}

export const initStudentDB = (): Promise<IDBDatabase> => {
    return new Promise((resolve, reject) => {
        // Verziót csak akkor emelj, ha tényleg változtatod a struktúrát
        const request = indexedDB.open(DB_NAME, 1);

        request.onupgradeneeded = (event) => {
            const db = (event.target as IDBOpenDBRequest).result;
            if (!db.objectStoreNames.contains(STORE_NAME)) {
                // Egyszerűsítés: Nincs auto-increment ID.
                // A kulcs legyen a quizId, studentId és questionId kombinációja.
                // Így egy kérdésre egy válasz marad meg, nincs duplikáció.
                db.createObjectStore(STORE_NAME, {
                    keyPath: ["quizId", "studentId", "questionId"]
                });
                console.log("Store created with compound key");
            }
        };

        request.onsuccess = () => resolve(request.result);
        request.onerror = () => reject(request.error);
    });
};

export const saveResponse = async (db: IDBDatabase, response: QuizResponse) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    // A put felülírja a régit, ha ugyanaz a kérdés-diák-kvíz hármas
    tx.objectStore(STORE_NAME).put(response);
    return new Promise<void>((res, rej) => {
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
    });
};

export const clearAllForStudent = async (db: IDBDatabase, quizId: string, studentId: string) => {
    const tx = db.transaction(STORE_NAME, "readwrite");
    const store = tx.objectStore(STORE_NAME);

    // Mivel a kulcsunk ["quizId", "studentId", "questionId"],
    // lekérhetünk egy tartományt (Range), ami csak az adott kvízre/diákra vonatkozik.
    const range = IDBKeyRange.bound([quizId, studentId, ""], [quizId, studentId, "\uffff"]);
    store.delete(range);

    return new Promise<void>((res, rej) => {
        tx.oncomplete = () => res();
        tx.onerror = () => rej(tx.error);
    });
};