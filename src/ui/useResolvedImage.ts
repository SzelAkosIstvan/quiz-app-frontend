import {useEffect, useState} from "react";
import {loadFileObjectUrl} from "../api/client";

const isDirectSource = (src: string) =>
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:") ||
    src.startsWith("blob:") ||
    src.startsWith("/");

export const useResolvedImage = (src?: string | null) => {
    const [url, setUrl] = useState<string | null>(null);
    const [failed, setFailed] = useState(false);

    useEffect(() => {
        if (!src || src === "null") {
            setUrl(null);
            setFailed(false);
            return;
        }
        if (isDirectSource(src)) {
            setUrl(src);
            setFailed(false);
            return;
        }

        let active = true;
        let objectUrl: string | null = null;
        setFailed(false);
        setUrl(null);
        loadFileObjectUrl(src)
            .then((next) => {
                if (!active) {
                    URL.revokeObjectURL(next);
                    return;
                }
                objectUrl = next;
                setUrl(next);
            })
            .catch(() => {
                if (active) {
                    setFailed(true);
                }
            });

        return () => {
            active = false;
            if (objectUrl) {
                URL.revokeObjectURL(objectUrl);
            }
        };
    }, [src]);

    return {url, failed, loading: Boolean(src && src !== "null" && !url && !failed)};
};
