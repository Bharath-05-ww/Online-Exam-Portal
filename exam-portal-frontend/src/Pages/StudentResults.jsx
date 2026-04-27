import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaCheckCircle, FaTimesCircle, FaClock, FaTrophy } from "react-icons/fa";
import API from "../services/api";
import "../css/dashboard.css";
import Navbar from "../Components/Navbar";
import { getStoredUser } from "../auth/auth";

export default function StudentResults() {
    const { examId } = useParams();
    const navigate = useNavigate();
    const user = getStoredUser();
    
    const [attempts, setAttempts] = useState([]);
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        fetchAttemptsForExam();
        fetchExamDetails();
    }, [examId]);

    const fetchAttemptsForExam = async () => {
        try {
            setLoading(true);
            
            // Check if user is logged in
            if (!user || !user.id) {
                setError("Please log in to view results.");
                return;
            }
            
            // Check if examId is valid
            if (!examId) {
                setError("Invalid exam ID.");
                return;
            }
            
            console.log("Fetching attempts for user:", user.id, "exam:", examId);
            const response = await API.get(`/results/student/${user.id}/exam/${examId}/attempts`);
            
            if (response.status === 200) {
                setAttempts(response.data);
                console.log("Attempts loaded successfully:", response.data);
            } else {
                setError("No attempts found for this exam.");
            }
        } catch (err) {
            console.error("=== ATTEMPTS API ERROR ===");
            console.error("Error fetching attempts:", err);
            console.error("Error response:", err.response);
            console.error("Response status:", err.response?.status);
            console.error("Response data:", err.response?.data);
            console.error("Error message:", err.message);
            console.error("Full error:", err);
            console.error("=========================");
            
            if (err.response?.status === 401) {
                setError("Your session has expired. Please log in again.");
            } else if (err.response?.status === 500) {
                console.error(" RESULTS SERVER ERROR 500 - Backend issue detected!");
                setError("Server error: The backend encountered an error while fetching results. Please check the backend console.");
                alert("Server error (500): Cannot fetch results. The backend server encountered an error. Please check the backend console for details.");
            } else if (err.code === "NETWORK_ERROR" || err.code === "ERR_NETWORK") {
                console.error("Network error - backend server may not be running");
                setError("Network error: Cannot connect to backend server. Please ensure the backend is running on http://localhost:8080");
                alert("Network error: Cannot connect to backend server. Please ensure the backend is running on http://localhost:8080");
            } else {
                setError(`Failed to load attempts: ${err.message || "Unknown error"}. Please try again.`);
            }
        } finally {
            setLoading(false);
        }
    };

    const fetchExamDetails = async () => {
        try {
            if (!examId) return;
            const response = await API.get(`/exams/${examId}`);
            setExam(response.data);
        } catch (err) {
            console.error("Error fetching exam details:", err);
        }
    };

    const calculatePercentage = (result) => {
        if (!result) return 0;
        
        // Safety checks to prevent NaN
        if (typeof result.score !== 'number' || typeof result.totalQuestions !== 'number') {
            console.error('Invalid score data:', result);
            return 0;
        }
        
        if (result.totalQuestions === 0) {
            console.error('Total questions is 0, cannot calculate percentage');
            return 0;
        }
        
        const percentage = Math.round((result.score / result.totalQuestions) * 100);
        console.log('Calculated percentage:', percentage, 'from score:', result.score, 'total:', result.totalQuestions);
        return percentage;
    };

    const getGradeColor = (percentage) => {
        if (percentage >= 80) return "#10b981"; // green
        if (percentage >= 60) return "#f59e0b"; // amber
        if (percentage >= 40) return "#f97316"; // orange
        return "#ef4444"; // red
    };

    const getGradeMessage = (percentage) => {
        if (percentage >= 80) return "Excellent!";
        if (percentage >= 60) return "Good job!";
        if (percentage >= 40) return "Keep practicing!";
        return "Need improvement";
    };

    if (loading) {
        return (
            <>
                <Navbar />
                <div className="dashboard-container">
                    <main className="dashboard-main">
                        <div className="dashboard-header">
                            <button
                                onClick={() => navigate("/student")}
                                className="back-btn"
                            >
                                <FaArrowLeft /> Back to Dashboard
                            </button>
                            <h1>Loading Results...</h1>
                        </div>
                        <div className="loading-spinner">Loading...</div>
                    </main>
                </div>
            </>
        );
    }

    if (error) {
        return (
            <>
                <Navbar />
                <div className="dashboard-container">
                    <main className="dashboard-main">
                        <div className="dashboard-header">
                            <button
                                onClick={() => navigate("/student")}
                                className="back-btn"
                            >
                                <FaArrowLeft /> Back to Dashboard
                            </button>
                            <h1>Results</h1>
                        </div>
                        <div className="error-container">
                            <FaTimesCircle className="error-icon" />
                            <p className="error-message">{error}</p>
                        </div>
                    </main>
                </div>
            </>
        );
    }

    return (
        <>
            <Navbar />
            <div className="dashboard-container">
                <main className="dashboard-main">
                    <div className="dashboard-header">
                        <button
                            onClick={() => navigate("/student")}
                            className="back-btn"
                        >
                            <FaArrowLeft /> Back to Dashboard
                        </button>
                        <h1>Exam Results - {exam?.title || `Exam #${examId}`}</h1>
                    </div>

                    <div className="results-container">
                        {attempts.length === 0 ? (
                            <div className="no-results">
                                <FaTrophy className="no-results-icon" />
                                <h3>No Attempts Found</h3>
                                <p>You haven't attempted this exam yet, or no results have been published.</p>
                            </div>
                        ) : (
                            <div className="results-list">
                                {attempts.map((attempt, index) => {
                                    const percentage = calculatePercentage(attempt);
                                    const gradeColor = getGradeColor(percentage);
                                    const attemptNumber = index + 1;
                                    const isPublished = attempt.published || attempt.publishedAt;
                                    
                                    return (
                                        <div key={attempt.id} className="result-card">
                                            <div className="result-card-header">
                                                <h3>Attempt #{attemptNumber}</h3>
                                                {isPublished ? (
                                                    <div className="result-percentage" style={{ color: gradeColor }}>
                                                        {percentage}%
                                                    </div>
                                                ) : (
                                                    <div className="result-percentage" style={{ color: '#6c757d', fontSize: '1rem', fontWeight: '500' }}>
                                                        Not Published
                                                    </div>
                                                )}
                                            </div>
                                            
                                            <div className="result-card-body">
                                                {isPublished ? (
                                                    <div className="score-summary">
                                                        <div className="score-item">
                                                            <FaCheckCircle className="score-icon correct" />
                                                            <span>Correct: {attempt.score}</span>
                                                        </div>
                                                        <div className="score-item">
                                                            <FaTimesCircle className="score-icon incorrect" />
                                                            <span>Incorrect: {attempt.totalQuestions - attempt.score}</span>
                                                        </div>
                                                        <div className="score-item">
                                                            <FaTrophy className="score-icon total" />
                                                            <span>Total: {attempt.totalQuestions}</span>
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="score-summary" style={{ justifyContent: 'center', padding: '20px 0' }}>
                                                        <span style={{ color: '#6c757d', fontStyle: 'italic' }}>
                                                            Your score will be visible once the instructor publishes the results.
                                                        </span>
                                                    </div>
                                                )}
                                                
                                                <div className="result-meta">
                                                    <span className="result-date">
                                                        <FaClock /> Submitted: {new Date(attempt.submittedAt).toLocaleString()}
                                                    </span>
                                                    {isPublished ? (
                                                        <span className="publish-date">
                                                            <FaCheckCircle /> Published: {attempt.publishedAt ? new Date(attempt.publishedAt).toLocaleString() : 'Yes'}
                                                        </span>
                                                    ) : (
                                                        <span className="unpublished-status">
                                                            <FaTimesCircle /> Not published yet
                                                        </span>
                                                    )}
                                                </div>
                                                
                                                {isPublished && (
                                                    <div className="grade-message" style={{ color: gradeColor }}>
                                                        {getGradeMessage(percentage)}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                        
                        {/* Actions */}
                        <section className="result-actions">
                            <button
                                onClick={() => navigate("/student")}
                                className="primary-btn"
                            >
                                Back to Dashboard
                            </button>
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}