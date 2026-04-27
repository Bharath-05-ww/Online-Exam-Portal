import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { FaClipboardList, FaClock, FaPlay, FaRedo, FaEye } from "react-icons/fa";
import API from "../services/api";
import "../css/dashboard.css";
import Navbar from "../Components/Navbar";
import { getStoredUser } from "../auth/auth";

const PREP_SECONDS = 30;

export default function StudentDashboard() {
    const navigate = useNavigate();
    const user = getStoredUser();
    const [exams, setExams] = useState([]);
    const [examAttempts, setExamAttempts] = useState({});
    const [examResults, setExamResults] = useState({});
    const [startModalExam, setStartModalExam] = useState(null);
    const [prepCountdown, setPrepCountdown] = useState(null);

    useEffect(() => {
        fetchExamsAndAttempts();
    }, []);

    const fetchExamsAndAttempts = async () => {
        try {
            // Check if user is logged in
            if (!user || !user.id) {
                console.error("User not logged in - cannot fetch exams");
                return;
            }
            
            try {
                // First fetch exams
                console.log("Fetching exams from:", "/exams");
                const examsResponse = await API.get("/exams");
                console.log("Exams fetched successfully:", examsResponse.data);
                setExams(examsResponse.data);
                console.log("Fetching attempts for student:", user.id);
                console.log("User object:", user);
                console.log("API URL:", `/exams/attempts/student/${user.id}`);
                
                const attemptsResponse = await API.get(`/exams/attempts/student/${user.id}`);
                console.log("✅ API SUCCESS!");
                console.log("Raw API response:", attemptsResponse);
                console.log("Response data:", attemptsResponse.data);
                console.log("Response data type:", typeof attemptsResponse.data);
                console.log("Is array?:", Array.isArray(attemptsResponse.data));
                console.log("Length:", attemptsResponse.data?.length);
                console.log("==================");
                
                // Process attempts and results
                const attempts = {};
                const results = {};
                
                if (Array.isArray(attemptsResponse.data)) {
                    attemptsResponse.data.forEach(attempt => {
                        console.log("Processing attempt:", attempt);
                        console.log("attempt.examId type:", typeof attempt.examId);
                        console.log("attempt.examId value:", attempt.examId);
                        
                        if (attempt.examId) {
                            attempts[String(attempt.examId)] = true; // Convert to string to match exam.id
                            if (attempt.published) {
                                results[String(attempt.examId)] = attempt;
                            }
                        }
                    });
                }
                
                console.log("Final attempts:", attempts);
                console.log("Final results:", results);
                
                setExamAttempts(attempts);
                setExamResults(results);
            } catch (attemptsError) {
                console.error("=== ATTEMPTS API ERROR ===");
                console.error("Attempts endpoint error:", attemptsError);
                console.error("Response status:", attemptsError.response?.status);
                console.error("Response data:", attemptsError.response?.data);
                console.error("Error message:", attemptsError.message);
                console.error("Full error:", attemptsError);
                console.error("========================");
                
                // Set empty attempts/results if endpoint doesn't exist
                setExamAttempts({});
                setExamResults({});
                
                // Show user-friendly error
                if (attemptsError.response?.status === 404) {
                    console.warn("Exam attempts endpoint not found - backend may need to be restarted");
                } else if (attemptsError.response?.status === 500) {
                    console.error("🔥 SERVER ERROR 500 - Backend issue detected!");
                    console.error("Check backend logs for:");
                    console.error("- Database connection issues");
                    console.error("- Missing API endpoint implementation");
                    console.error("- Server code errors");
                    alert("Server error (500): The backend server encountered an error. Please check the backend console for details.");
                } else if (attemptsError.response?.status === 401) {
                    console.warn("Authentication error - user may need to log in again");
                } else if (attemptsError.code === "NETWORK_ERROR" || attemptsError.code === "ERR_NETWORK") {
                    console.error("Network error - backend server may not be running");
                    alert("Network error: Cannot connect to backend server. Please ensure the backend is running on http://localhost:8080");
                }
            }
        } catch (error) {
            console.error("=== EXAMS API ERROR ===");
            console.error("Error fetching exams:", error);
            console.error("Response status:", error.response?.status);
            console.error("Response data:", error.response?.data);
            console.error("Error message:", error.message);
            console.error("Full error:", error);
            console.error("======================");
            
            if (error.response?.status === 500) {
                console.error("🔥 EXAMS SERVER ERROR 500 - Backend issue detected!");
                alert("Server error (500): Cannot fetch exams. The backend server encountered an error. Please check the backend console.");
            } else if (error.response?.status === 401) {
                console.error("Authentication error fetching exams");
            } else if (error.code === "NETWORK_ERROR" || error.code === "ERR_NETWORK") {
                console.error("Network error - backend server may not be running");
                alert("Network error: Cannot connect to backend server. Please ensure the backend is running on http://localhost:8080");
            }
        }
    };

    const closeModal = useCallback(() => {
        setStartModalExam(null);
        setPrepCountdown(null);
    }, []);

    useEffect(() => {
        if (prepCountdown === null) return;
        if (prepCountdown <= 0) {
            const ex = startModalExam;
            if (ex) {
                navigate(`/exam/${ex.id}`, {
                    state: {
                        title: ex.title,
                        durationMinutes: ex.duration,
                    },
                });
            }
            setStartModalExam(null);
            setPrepCountdown(null);
            return;
        }
        const t = setTimeout(() => setPrepCountdown((s) => s - 1), 1000);
        return () => clearTimeout(t);
    }, [prepCountdown, startModalExam, navigate]);

    const openStartModal = (exam) => {
        setStartModalExam(exam);
        setPrepCountdown(null);
    };

    const beginPrepCountdown = () => {
        setPrepCountdown(PREP_SECONDS);
    };

    const skipPrepAndStart = () => {
        setPrepCountdown(0);
    };

    const prepElapsed = prepCountdown == null ? 0 : PREP_SECONDS - prepCountdown;
    const prepProgressPct = Math.min(
        100,
        (prepElapsed / PREP_SECONDS) * 100,
    );

    const firstName = user?.name?.trim()?.split(/\s+/)[0];

    return (
        <>
            <Navbar />
            <div className="dashboard-container dashboard-student">
                <header className="dashboard-hero">
                    <span className="dashboard-eyebrow">Student</span>
                    <h1 className="dashboard-title">
                        {firstName
                            ? `Welcome back, ${firstName}`
                            : "Welcome to your dashboard"}
                    </h1>
                    <p className="dashboard-subtitle">
                        Choose an exam to start. You&apos;ll confirm before the
                        timer begins.
                    </p>
                </header>

                <section className="dashboard-section" aria-labelledby="exams-heading">
                    <div className="dashboard-section-head">
                        <FaClipboardList className="dashboard-section-icon" aria-hidden />
                        <div>
                            <h2 id="exams-heading" className="dashboard-section-title">
                                Available exams
                            </h2>
                            <p className="dashboard-section-desc">
                                {exams === undefined
                                    ? "Loading exams…"
                                    : exams.length === 0
                                      ? "No exams are available yet"
                                      : `${exams.length} exam${exams.length === 1 ? "" : "s"} available`}
                            </p>
                        </div>
                    </div>

                    <div className="exam-grid">
                        {exams === undefined && (
                            <div className="dashboard-loading">
                                <div
                                    className="dashboard-loading-dots"
                                    aria-hidden
                                >
                                    <span className="dashboard-loading-dot" />
                                    <span className="dashboard-loading-dot" />
                                    <span className="dashboard-loading-dot" />
                                </div>
                                <p>Fetching your exams…</p>
                            </div>
                        )}
                        {exams?.length === 0 && (
                            <div className="dashboard-empty">
                                <FaClipboardList className="dashboard-empty-icon" aria-hidden />
                                <p className="dashboard-empty-title">No exams yet</p>
                                <p className="dashboard-empty-text">
                                    Check back later when your instructor publishes
                                    an exam.
                                </p>
                            </div>
                        )}
                        {exams?.map((exam) => {
                            console.log("=== EXAM DEBUG ===");
                            console.log("Checking exam:", exam);
                            console.log("exam.id type:", typeof exam.id);
                            console.log("exam.id value:", exam.id);
                            console.log("examAttempts object:", examAttempts);
                            console.log("examResults object:", examResults);
                            console.log("examAttempts keys:", Object.keys(examAttempts));
                            console.log("examResults keys:", Object.keys(examResults));
                            
                            const examIdStr = String(exam.id);
                            console.log("Looking for key:", examIdStr);
                            console.log("examAttempts[examIdStr]:", examAttempts[examIdStr]);
                            console.log("examResults[examIdStr]:", examResults[examIdStr]);
                            
                            const hasAttempt = (examAttempts || {})[examIdStr];
                            const hasResult = (examResults || {})[examIdStr];
                            
                            // Check if result exists and is published
                            const hasPublishedResult = hasResult && hasResult.published;
                            
                            console.log("hasAttempt:", hasAttempt);
                            console.log("hasResult:", hasResult);
                            console.log("==================");
                            
                            return (
                                <article className={`exam-card ${hasAttempt ? 'completed' : ''}`} key={exam.id}>
                                    <div className="exam-card-top">
                                        <span className="exam-card-icon-wrap" aria-hidden>
                                            {hasAttempt ? <FaRedo /> : <FaClipboardList />}
                                        </span>
                                        <h3 className="exam-card-title">{exam.title}</h3>
                                        {/* {hasAttempt && (
                                            <span className="completion-badge">
                                                Completed
                                            </span>
                                        )} */}
                                    </div>
                                    <div className="exam-card-meta">
                                        <span className="exam-duration-pill">
                                            <FaClock aria-hidden />
                                            {exam.duration != null
                                                ? `${exam.duration} min`
                                                : "Duration TBD"}
                                        </span>
                                    </div>
                                    <div className="exam-card-actions">
                                        <button
                                            type="button"
                                            className={`start-btn ${hasAttempt ? 'retake' : ''}`}
                                            onClick={() => openStartModal(exam)}
                                        >
                                            {hasAttempt ? <FaRedo aria-hidden /> : <FaPlay aria-hidden />}
                                            {hasAttempt ? 'Retake exam' : 'Start exam'}
                                        </button>
                                        {hasAttempt && (
                                            <button
                                                type="button"
                                                className="result-btn"
                                                onClick={() => navigate(`/results/${exam.id}`)}
                                                disabled={!hasPublishedResult}
                                                title={hasPublishedResult ? 'View your results' : 'Results not published yet'}
                                            >
                                                <FaEye aria-hidden />
                                                View result
                                            </button>
                                        )}
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                </section>
            </div>

            {startModalExam && (
                <div
                    className="start-modal-overlay"
                    role="dialog"
                    aria-modal="true"
                    aria-labelledby="start-modal-title"
                >
                    <div className="start-modal-card">
                        <h2 id="start-modal-title">Start assessment</h2>
                        <p className="start-modal-exam-title">
                            {startModalExam.title}
                        </p>
                        <p className="start-modal-duration">
                            Allotted time:{" "}
                            <strong>
                                {startModalExam.duration != null
                                    ? `${startModalExam.duration} minutes`
                                    : "Not set"}
                            </strong>
                        </p>

                        {prepCountdown === null ? (
                            <>
                                <p className="start-modal-copy">
                                    After you confirm, a {PREP_SECONDS}-second
                                    countdown will run, then the assessment
                                    opens. Each question appears on its own
                                    screen. The assessment submits automatically
                                    when time runs out.
                                </p>
                                <div className="start-modal-actions">
                                    <button
                                        type="button"
                                        className="start-modal-btn secondary"
                                        onClick={closeModal}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="button"
                                        className="start-modal-btn primary"
                                        onClick={beginPrepCountdown}
                                    >
                                        Confirm &amp; start
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <p className="start-modal-countdown-label">
                                    Starting in{" "}
                                    <strong>{prepCountdown}</strong>s…
                                </p>
                                <div
                                    className="start-modal-progress-track"
                                    aria-hidden
                                >
                                    <div
                                        className="start-modal-progress-fill"
                                        style={{ width: `${prepProgressPct}%` }}
                                    />
                                </div>
                                <button
                                    type="button"
                                    className="start-modal-btn linkish"
                                    onClick={skipPrepAndStart}
                                >
                                    Start now
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
}
