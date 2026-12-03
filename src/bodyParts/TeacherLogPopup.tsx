import React, {useState} from "react";
import {readReports} from "../api/client";
import StatusBanner from "../ui/StatusBanner";

const TeacherLogPopup = () => {
    const [isExpanded, setIsExpanded] = useState(false);
    const reports = readReports();

    const handleScroll = (e: React.WheelEvent) => {
        if (!isExpanded && e.deltaY < 0) {
            setIsExpanded(true);
        }
    };

    return (
        <div
            className={`fixed z-40 flex flex-col overflow-hidden border border-line bg-paper shadow-card transition-all duration-500 ${isExpanded ? "inset-0 h-full w-full rounded-none" : "bottom-0 left-1/2 h-16 w-[min(92%,42rem)] -translate-x-1/2 cursor-pointer rounded-t-2xl border-b-0 hover:h-20"}`}
            onClick={() => setIsExpanded(true)}
            onWheel={handleScroll}
        >
            <div className="flex h-16 shrink-0 items-center justify-between px-5">
                <h2 className="text-base font-semibold">Session reports</h2>
                {isExpanded && (
                    <button className="rounded-md px-3 py-2 text-lg" onClick={(e) => {
                        e.stopPropagation();
                        setIsExpanded(false);
                    }} aria-label="Close reports">✕</button>
                )}
            </div>

            {isExpanded && (
                <div className="flex-1 overflow-y-auto px-5 pb-8">
                    {reports.length === 0 ? (
                        <StatusBanner tone="empty">
                            No session reports yet. When a live quiz finishes with PDF export, the download link is listed here.
                        </StatusBanner>
                    ) : (
                        <ul className="flex flex-col gap-3">
                            {reports.map((report) => (
                                <li key={report.at} className="rounded-xl border border-line p-4">
                                    <p className="text-xs uppercase tracking-wide text-muted">{new Date(report.at).toLocaleString()}</p>
                                    <a className="mt-1 block break-all text-sm font-semibold text-info underline" href={report.url} target="_blank" rel="noreferrer">
                                        Open quiz report
                                    </a>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            )}
        </div>
    );
};

export default TeacherLogPopup;
