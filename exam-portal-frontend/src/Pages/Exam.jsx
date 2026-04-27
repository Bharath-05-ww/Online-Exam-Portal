import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import API, { logProctoringEvent, getViolationCount } from "../services/api";
import "../css/exam.css";
import { getStoredUser } from "../auth/auth";

function formatClock(totalSeconds) {
    const s = Math.max(0, Math.floor(totalSeconds));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function Exam() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const location = useLocation();
    const [questions, setQuestions] = useState([]);
    const [examMeta, setExamMeta] = useState(null);
    const [answers, setAnswers] = useState({});
    const [currentIndex, setCurrentIndex] = useState(0);
    const [timeLeftSec, setTimeLeftSec] = useState(null);
    const [fetchDone, setFetchDone] = useState(false);
    const [bookmarkedQuestions, setBookmarkedQuestions] = useState(new Set());
    const [visitedQuestions, setVisitedQuestions] = useState(new Set());
    const [showSubmitDialog, setShowSubmitDialog] = useState(false);
    const [showSuccessDialog, setShowSuccessDialog] = useState(false);
    const [hasStarted, setHasStarted] = useState(false);
    const [isLocked, setIsLocked] = useState(false);
    const [shouldAutoSubmit, setShouldAutoSubmit] = useState(false);
    const violationCountLocal = useRef(0);
    const submittedRef = useRef(false);

    const user = getStoredUser();
    const violationCheckInterval = useRef(null);
    const [violationCount, setViolationCount] = useState(0);
    const [warnings, setWarnings] = useState([]);
    const [showProctoringWarning, setShowProctoringWarning] = useState(false);
    const sendProctoringEvent = useCallback(async (eventType, description, severity = 1, isViolation = true) => {
        if (!user?.id || !examId) return;
        
        const eventData = {
            studentId: user.id,
            examId: parseInt(examId),
            eventType,
            description,
            severity,
            isViolation
        };

        // Update UI immediately
        const newWarning = { id: Date.now(), message: description, severity: severity > 2 ? 'high' : 'medium', timestamp: new Date() };
        setWarnings(prev => [...prev, newWarning]);
        setShowProctoringWarning(true);
        setTimeout(() => setShowProctoringWarning(false), 3000);

        try {
            await logProctoringEvent(eventData);
        } catch (error) {
            console.error("Failed to log proctoring event to backend", error);
        }
    }, [user?.id, examId]);

    const handleViolation = useCallback((type, desc) => {
        if (!submittedRef.current) {
            violationCountLocal.current += 1;
            sendProctoringEvent(type, `${desc} (Count: ${violationCountLocal.current})`, 3, true);
            
            if (violationCountLocal.current > 3) {
                setShouldAutoSubmit(true);
            } else {
                setIsLocked(true);
            }
        }
    }, [sendProctoringEvent]);

    const handleTabSwitch = useCallback(() => {
        if (document.hidden) {
            handleViolation('TAB_SWITCH', 'Switched tab or minimized browser');
        }
    }, [handleViolation]);

    const handleWindowBlur = useCallback(() => {
        handleViolation('WINDOW_BLUR', 'Clicked outside exam window or switched focus');
    }, [handleViolation]);

    const handleCopyPaste = useCallback((e) => {
        e.preventDefault();
        sendProctoringEvent('COPY_PASTE', `Attempted to ${e.type} text`, 4, true);
    }, [sendProctoringEvent]);

    const handleRightClick = useCallback((e) => {
        e.preventDefault();
        sendProctoringEvent('RIGHT_CLICK', 'Attempted to use right-click context menu', 2, true);
    }, [sendProctoringEvent]);

    const handleKeyboardShortcuts = useCallback((e) => {
        if (e.ctrlKey || e.metaKey || e.altKey) {
            if (['c', 'v', 'x', 'p', 's', 'tab'].includes(e.key.toLowerCase())) {
                e.preventDefault();
                sendProctoringEvent('KEYBOARD_SHORTCUT', `Attempted keyboard shortcut: ${e.key}`, 3, true);
            }
        }
    }, [sendProctoringEvent]);

    const handleMouseLeave = useCallback((e) => {
        if (e.clientY <= 0) {
            sendProctoringEvent('MOUSE_LEAVE', 'Mouse cursor moved towards top of screen (possible tab switch)', 1, true);
        }
    }, [sendProctoringEvent]);

    const handleFullscreenChange = useCallback(() => {
        if (!document.fullscreenElement && !submittedRef.current) {
            handleViolation('FULLSCREEN_EXIT', 'Exited full-screen mode');
        }
    }, [handleViolation]);

    const requestFullscreen = useCallback(() => {
        if (document.documentElement.requestFullscreen) {
            document.documentElement.requestFullscreen().catch(e => console.error(e));
        }
    }, []);

    const titleFallback =
        location.state?.title ?? examMeta?.title ?? "Assessment";

    const durationMinutesResolved = useMemo(() => {
        const fromState = location.state?.durationMinutes;
        const fromApi = examMeta?.duration;
        const minutes =
            fromState != null && fromState !== ""
                ? Number(fromState)
                : fromApi != null
                  ? Number(fromApi)
                  : null;
        if (minutes != null && !Number.isNaN(minutes) && minutes > 0) {
            return minutes;
        }
        return 60;
    }, [examMeta, location.state]);

    useEffect(() => {
        setAnswers({});
        setCurrentIndex(0);
        submittedRef.current = false;
        setFetchDone(false);
        setTimeLeftSec(null);
        setBookmarkedQuestions(new Set());
        setVisitedQuestions(new Set());
        let cancelled = false;

        (async () => {
            try {
                const qRes = await API.get(`/questions/exam/${examId}`);
                if (!cancelled) {
                    setQuestions(Array.isArray(qRes.data) ? qRes.data : []);
                }
            } catch (error) {
                console.error(error);
                if (!cancelled) {
                    setQuestions([]);
                }
            }

            try {
                const eRes = await API.get(`/exams/${examId}`);
                if (!cancelled) {
                    setExamMeta(eRes.data);
                }
            } catch (error) {
                console.error(error);
                if (!cancelled) {
                    setExamMeta(null);
                }
            } finally {
                if (!cancelled) setFetchDone(true);
            }
        })();

        return () => {
            cancelled = true;
        };
    }, [examId]);
    
    // Setup proctoring event listeners
    useEffect(() => {
        if (!fetchDone || !user?.id || !examId || !hasStarted) return;

        // Add event listeners
        document.addEventListener('visibilitychange', handleTabSwitch);
        window.addEventListener('blur', handleWindowBlur);
        document.addEventListener('copy', handleCopyPaste);
        document.addEventListener('paste', handleCopyPaste);
        document.addEventListener('cut', handleCopyPaste);
        document.addEventListener('contextmenu', handleRightClick);
        document.addEventListener('keydown', handleKeyboardShortcuts);
        document.addEventListener('mouseleave', handleMouseLeave);
        document.addEventListener('fullscreenchange', handleFullscreenChange);

        // Cleanup
        return () => {
            document.removeEventListener('visibilitychange', handleTabSwitch);
            window.removeEventListener('blur', handleWindowBlur);
            document.removeEventListener('copy', handleCopyPaste);
            document.removeEventListener('paste', handleCopyPaste);
            document.removeEventListener('cut', handleCopyPaste);
            document.removeEventListener('contextmenu', handleRightClick);
            document.removeEventListener('keydown', handleKeyboardShortcuts);
            document.removeEventListener('mouseleave', handleMouseLeave);
            document.removeEventListener('fullscreenchange', handleFullscreenChange);
        };
    }, [fetchDone, user?.id, examId, hasStarted, handleTabSwitch, handleWindowBlur, handleCopyPaste, 
        handleRightClick, handleKeyboardShortcuts, handleMouseLeave, handleFullscreenChange, requestFullscreen]);
    
    // Periodic violation check
    useEffect(() => {
        if (!fetchDone || !user?.id || !examId || !hasStarted) return;

        const checkViolations = async () => {
            try {
                const response = await API.get(`/proctoring/violations/count/student/${user.id}/exam/${examId}`);
                setViolationCount(response.data.violationCount || 0);
            } catch (error) {
                console.error('Failed to check violations:', error);
            }
        };

        // Check every 30 seconds
        violationCheckInterval.current = setInterval(checkViolations, 30000);

        return () => {
            if (violationCheckInterval.current) {
                clearInterval(violationCheckInterval.current);
            }
        };
    }, [fetchDone, user?.id, examId, hasStarted]);

    useEffect(() => {
        if (!fetchDone || questions.length === 0) return;
        setTimeLeftSec(Math.round(durationMinutesResolved * 60));
    }, [fetchDone, questions.length, durationMinutesResolved]);

    const submitExam = useCallback(async () => {
        if (submittedRef.current) return;
        submittedRef.current = true;

        const studentId = getStoredUser()?.id;
        if (studentId == null) {
            alert("Session expired. Please log in again.");
            navigate("/", { replace: true });
            submittedRef.current = false;
            return;
        }

        const formattedAnswers = Object.keys(answers).map((qId) => ({
            questionId: parseInt(qId, 10),
            selectedAnswer: answers[qId],
        }));

        try {
            const response = await API.post("/exams/submit", {
                examId: parseInt(examId, 10),
                studentId,
                answers: formattedAnswers,
            });
            
            setShowSubmitDialog(false);
            setShowSuccessDialog(true);
        } catch (error) {
            console.error(error);
            submittedRef.current = false;
            alert("Could not submit exam.");
        }
    }, [answers, examId, navigate]);

    useEffect(() => {
        if (!fetchDone || questions.length === 0 || !hasStarted) return;
        const id = setInterval(() => {
            setTimeLeftSec((t) => {
                if (t == null) return t;
                if (t <= 0) return 0;
                return t - 1;
            });
        }, 1000);
        return () => clearInterval(id);
    }, [fetchDone, questions.length, hasStarted]);

    useEffect(() => {
        if (timeLeftSec !== 0) return;
        if (!fetchDone || questions.length === 0) return;
        submitExam();
    }, [timeLeftSec, fetchDone, questions.length, submitExam]);

    useEffect(() => {
        if (shouldAutoSubmit && !submittedRef.current) {
            alert("Proctoring Violation: You have exceeded the maximum allowed tab switches (3). Your exam has been automatically submitted.");
            submitExam();
        }
    }, [shouldAutoSubmit, submitExam]);

    const handleOptionSelect = (questionId, answer) => {
        setAnswers((prev) => ({
            ...prev,
            [questionId]: answer,
        }));
    };

    const clearAnswer = (questionId) => {
        setAnswers((prev) => {
            const newAnswers = { ...prev };
            delete newAnswers[questionId];
            return newAnswers;
        });
    };

    const toggleBookmark = (questionIndex) => {
        setBookmarkedQuestions(prev => {
            const newSet = new Set(prev);
            if (newSet.has(questionIndex)) {
                newSet.delete(questionIndex);
            } else {
                newSet.add(questionIndex);
            }
            return newSet;
        });
    };

    const goToQuestion = (index) => {
        setCurrentIndex(index);
        setVisitedQuestions(prev => {
            const newSet = new Set(prev);
            newSet.add(index);
            return newSet;
        });
    };

    const isQuestionAnswered = (questionId) => {
        return answers[questionId] !== undefined && answers[questionId] !== null;
    };

    const q = questions[currentIndex];
    const total = questions.length;
    const isLast = currentIndex >= total - 1;
    const durationLabel = `${durationMinutesResolved} min`;

    const onSubmitClick = () => {
        setShowSubmitDialog(true);
    };

    const confirmSubmit = () => {
        submitExam();
    };

    const cancelSubmit = () => {
        setShowSubmitDialog(false);
    };

    const successDialogOk = () => {
        setShowSuccessDialog(false);
        // Navigate with a refresh flag to trigger dashboard data reload
        navigate("/student", { replace: true, state: { refreshExamData: true } });
    };

    if (!fetchDone) {
        return (
            <div className="exam-page">
                <div className="exam-container exam-loading">
                    <p>Loading assessment…</p>
                </div>
            </div>
        );
    }

    if (questions.length === 0) {
        return (
            <div className="exam-page">
                <header className="exam-topbar">
                    <h1 className="exam-topbar-title">{titleFallback}</h1>
                </header>
                <div className="exam-container exam-empty">
                    <p>No questions in this exam.</p>
                    <button
                        type="button"
                        className="submit-btn"
                        onClick={() => navigate("/student")}
                    >
                        Back to dashboard
                    </button>
                </div>
            </div>
        );
    }

    const startExam = () => {
        requestFullscreen();
        setHasStarted(true);
    };

    if (!hasStarted) {
        return (
            <div className="exam-page">
                <header className="exam-topbar">
                    <h1 className="exam-topbar-title">{titleFallback}</h1>
                </header>
                <div className="exam-container">
                    <div className="exam-start-card" style={{ maxWidth: '600px', margin: '40px auto', padding: '30px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)', textAlign: 'center' }}>
                        <h2>Ready to begin?</h2>
                        <p style={{ margin: '20px 0', lineHeight: '1.6', fontSize: '1.1rem', color: '#444' }}>
                            This exam is <strong>strictly proctored</strong>. You must remain in full-screen mode for the duration of the assessment. 
                            Navigating away, opening new tabs, or using keyboard shortcuts may result in termination.
                        </p>
                        <div style={{ textAlign: 'left', marginBottom: '30px', padding: '20px', background: '#f8f9fa', borderRadius: '8px' }}>
                            <p style={{ margin: '5px 0' }}><strong>Duration:</strong> {durationLabel}</p>
                            <p style={{ margin: '5px 0' }}><strong>Total Questions:</strong> {questions.length}</p>
                        </div>
                        <button type="button" className="submit-btn" style={{ fontSize: '1.1rem', padding: '12px 30px' }} onClick={startExam}>
                            Start Exam & Enter Fullscreen
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    const unlockExam = () => {
        requestFullscreen();
        setIsLocked(false);
    };

    if (isLocked && !submittedRef.current && !showSuccessDialog) {
        return (
            <div className="exam-page" style={{ justifyContent: 'center', alignItems: 'center', display: 'flex', height: '100vh', background: '#f8d7da' }}>
                <div className="exam-start-card" style={{ maxWidth: '600px', padding: '40px', background: 'white', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.2)', textAlign: 'center', border: '2px solid #dc3545' }}>
                    <h2 style={{ color: '#dc3545', fontSize: '2rem', marginBottom: '15px' }}>Exam Locked</h2>
                    <p style={{ margin: '20px 0', lineHeight: '1.6', fontSize: '1.2rem', color: '#444' }}>
                        You have exited full-screen mode or switched tabs, which is a violation of the proctoring rules.
                    </p>
                    <p style={{ margin: '20px 0', lineHeight: '1.6', fontSize: '1rem', color: '#666' }}>
                        This event has been recorded. Please return to the exam immediately.
                    </p>
                    <button type="button" className="submit-btn" style={{ fontSize: '1.1rem', padding: '12px 30px', background: '#dc3545', border: 'none', color: 'white', borderRadius: '4px', cursor: 'pointer', marginTop: '20px' }} onClick={unlockExam}>
                        Return to Exam (Fullscreen)
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="exam-page">
            <header className="exam-topbar">
                <div className="exam-topbar-left">
                    <h1 className="exam-topbar-title">{titleFallback}</h1>
                    {durationLabel && (
                        <span className="exam-duration-badge">
                            Duration: {durationLabel}
                        </span>
                    )}
                </div>
                <div className="exam-topbar-right">
                    <span
                        className={`exam-timer ${timeLeftSec != null && timeLeftSec <= 60 ? "exam-timer-warning" : ""}`}
                        aria-live="polite"
                    >
                        Time left:{" "}
                        <strong>
                            {timeLeftSec != null
                                ? formatClock(timeLeftSec)
                                : "—"}
                        </strong>
                    </span>
                    <span className="exam-q-progress">
                        Question {Math.min(currentIndex + 1, total)} of {total}
                    </span>
                </div>
            </header>

            <div className="exam-container">
                <div className="exam-content-wrapper">
                    <div className="question-sidebar">
                        <h3 className="sidebar-title">Questions</h3>
                        <div className="question-grid">
                            {questions.map((question, index) => {
                                const isAnswered = isQuestionAnswered(question.id);
                                const isBookmarked = bookmarkedQuestions.has(index);
                                const isCurrent = index === currentIndex;
                                const isVisited = visitedQuestions.has(index);
                                
                                let statusClass = 'neutral';
                                if (isVisited) {
                                    statusClass = isAnswered ? 'answered' : 'unanswered';
                                }
                                
                                return (
                                    <button
                                        key={question.id}
                                        className={`question-nav-btn ${
                                            statusClass
                                        } ${isBookmarked ? 'bookmarked' : ''} ${
                                            isCurrent ? 'current' : ''
                                        }`}
                                        onClick={() => goToQuestion(index)}
                                        title={`Question ${index + 1}${!isVisited ? ' (Not visited)' : isAnswered ? ' (Answered)' : ' (Not answered)'}${isBookmarked ? ' ⭐ Bookmarked' : ''}`}
                                    >
                                        {index + 1}
                                        {isBookmarked && <span className="bookmark-star">⭐</span>}
                                    </button>
                                );
                            })}
                        </div>
                        <div className="sidebar-legend">
                            <div className="legend-item">
                                <span className="legend-color answered"></span>
                                <span>Answered</span>
                            </div>
                            <div className="legend-item">
                                <span className="legend-color unanswered"></span>
                                <span>Not Answered</span>
                            </div>
                            <div className="legend-item">
                                <span className="bookmark-star">⭐</span>
                                <span>Bookmarked</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="exam-main-content">
                        {q && (
                            <div className="exam-question-card">
                        <p className="question-number-label">
                            Question {currentIndex + 1}
                        </p>
                        <h3
                            id={`q-${q.id}-title`}
                            className="question-single-title"
                        >
                            {q.questionText}
                        </h3>
                        <div className="question-header">
                            <button
                                className="bookmark-toggle-btn"
                                onClick={() => toggleBookmark(currentIndex)}
                                title={bookmarkedQuestions.has(currentIndex) ? 'Remove bookmark' : 'Bookmark this question'}
                            >
                                {bookmarkedQuestions.has(currentIndex) ? '⭐ Bookmarked' : '☆ Bookmark'}
                            </button>
                            {answers[q.id] && (
                                <button
                                    className="clear-answer-btn"
                                    onClick={() => clearAnswer(q.id)}
                                    title="Clear answer for this question"
                                >
                                    ✕ Clear Answer
                                </button>
                            )}
                        </div>
                        <div
                            className="question-options"
                            role="radiogroup"
                            aria-labelledby={`q-${q.id}-title`}
                        >
                            {[
                                { key: "a", letter: "A", value: q.optionA },
                                { key: "b", letter: "B", value: q.optionB },
                                { key: "c", letter: "C", value: q.optionC },
                                { key: "d", letter: "D", value: q.optionD },
                            ].map(({ key, letter, value }) => {
                                const selected = answers[q.id] === value;
                                return (
                                    <label
                                        key={key}
                                        className={
                                            selected
                                                ? "option option-selected"
                                                : "option"
                                        }
                                    >
                                        <input
                                            type="radio"
                                            className="option-input"
                                            name={String(q.id)}
                                            checked={selected}
                                            onChange={() =>
                                                handleOptionSelect(
                                                    q.id,
                                                    value,
                                                )
                                            }
                                        />
                                        <span
                                            className="option-key"
                                            aria-hidden
                                        >
                                            {letter}
                                        </span>
                                        <span className="option-text">
                                            {value}
                                        </span>
                                    </label>
                                );
                            })}
                        </div>
                    </div>
                )}

                <div className="exam-nav-row">
                    <button
                        type="button"
                        className="exam-nav-btn secondary"
                        disabled={currentIndex <= 0}
                        onClick={() =>
                            setCurrentIndex((i) => Math.max(0, i - 1))
                        }
                    >
                        Previous
                    </button>
                    {!isLast ? (
                        <button
                            type="button"
                            className="exam-nav-btn primary"
                            onClick={() =>
                                setCurrentIndex((i) =>
                                    Math.min(total - 1, i + 1),
                                )
                            }
                        >
                            Next
                        </button>
                    ) : (
                        <button
                            type="button"
                            className="exam-nav-btn primary"
                            onClick={onSubmitClick}
                        >
                            Submit assessment
                        </button>
                        )}
                        </div>
                    </div>
                </div>
            </div>

            {/* Submit Confirmation Dialog */}
            {showSubmitDialog && (
                <div className="dialog-overlay">
                    <div className="dialog-card">
                        <div className="dialog-header">
                            <h2 className="dialog-title">Submit Assessment</h2>
                        </div>
                        <div className="dialog-content">
                            <div className="submit-summary">
                                <div className="summary-row">
                                    <span className="summary-label">Total Questions:</span>
                                    <span className="summary-value">{questions.length}</span>
                                </div>
                                <div className="summary-row">
                                    <span className="summary-label">Answered:</span>
                                    <span className="summary-value answered">{Object.keys(answers).length}</span>
                                </div>
                                <div className="summary-row">
                                    <span className="summary-label">Unanswered:</span>
                                    <span className="summary-value unanswered">{questions.length - Object.keys(answers).length}</span>
                                </div>
                            </div>
                            <p className="dialog-warning">
                                <strong>Important:</strong> Unanswered questions will be marked as incorrect. 
                                Once submitted, you cannot change your answers.
                            </p>
                        </div>
                        <div className="dialog-actions">
                            <button
                                type="button"
                                className="dialog-btn secondary"
                                onClick={cancelSubmit}
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                className="dialog-btn primary"
                                onClick={confirmSubmit}
                            >
                                Submit Assessment
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Success Dialog */}
            {showSuccessDialog && (
                <div className="dialog-overlay">
                    <div className="dialog-card success-dialog">
                        <div className="dialog-header">
                            <div className="success-icon">✓</div>
                            <h2 className="dialog-title">Exam Submitted!</h2>
                        </div>
                        <div className="dialog-content">
                            <p className="success-message">
                                Your assessment has been submitted successfully.
                            </p>
                            <p className="result-info">
                                Your results will be available once the admin publishes them.
                            </p>
                        </div>
                        <div className="dialog-actions">
                            <button
                                type="button"
                                className="dialog-btn primary"
                                onClick={successDialogOk}
                            >
                                OK
                            </button>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Proctoring Warning Dialog */}
            {showProctoringWarning && (
                <div className="proctoring-warning-toast">
                    <div className="warning-content">
                        <span className="warning-icon">⚠️</span>
                        <span className="warning-text">
                            {warnings.length > 0 ? warnings[warnings.length - 1].message : 'Proctoring violation detected'}
                        </span>
                    </div>
                </div>
            )}
            
            {/* Proctoring Status Panel */}
            {warnings.length > 0 && (
                <div className="proctoring-status-panel">
                    <h4>Recent Activity</h4>
                    <div className="warnings-list">
                        {warnings.slice(-3).reverse().map(warning => (
                            <div key={warning.id} className={`warning-item ${warning.severity}`}>
                                <span className="warning-time">
                                    {new Date(warning.timestamp).toLocaleTimeString()}
                                </span>
                                <span className="warning-message">{warning.message}</span>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
