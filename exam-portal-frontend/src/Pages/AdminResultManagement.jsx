import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaArrowLeft, FaEye, FaEyeSlash, FaCheckCircle, FaTimesCircle, FaClock, FaUsers, FaTrophy } from "react-icons/fa";
import API from "../services/api";
import "../css/dashboard.css";
import AdminNavbar from "../Components/AdminNavbar";

export default function AdminResultManagement() {
    const { examId } = useParams();
    const navigate = useNavigate();
    
    const [results, setResults] = useState([]);
    const [exam, setExam] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [publishing, setPublishing] = useState(false);

    useEffect(() => {
        fetchResults();
        fetchExamDetails();
    }, [examId]);

    const fetchResults = async () => {
        try {
            setLoading(true);
            const response = await API.get(`/results/exam/${examId}`);
            setResults(response.data);
        } catch (err) {
            setError("Failed to load results. Please try again.");
            console.error("Error fetching results:", err);
        } finally {
            setLoading(false);
        }
    };

    const fetchExamDetails = async () => {
        try {
            const response = await API.get(`/exams/${examId}`);
            setExam(response.data);
        } catch (err) {
            console.error("Error fetching exam details:", err);
        }
    };

    const publishIndividualResult = async (resultId) => {
        try {
            setPublishing(true);
            await API.post(`/results/publish/${resultId}`);
            fetchResults(); // Refresh results
        } catch (err) {
            console.error("Error publishing result:", err);
            alert("Failed to publish result. Please try again.");
        } finally {
            setPublishing(false);
        }
    };

    const publishAllResults = async () => {
        try {
            setPublishing(true);
            await API.post(`/results/publish/exam/${examId}`);
            fetchResults(); // Refresh results
        } catch (err) {
            console.error("Error publishing all results:", err);
            alert("Failed to publish all results. Please try again.");
        } finally {
            setPublishing(false);
        }
    };

    const calculatePercentage = (score, totalQuestions) => {
        if (!totalQuestions) return 0;
        return Math.round((score / totalQuestions) * 100);
    };

    const getGradeColor = (percentage) => {
        if (percentage >= 80) return "#10b981"; // green
        if (percentage >= 60) return "#f59e0b"; // amber
        if (percentage >= 40) return "#f97316"; // orange
        return "#ef4444"; // red
    };

    const unpublishedCount = results.filter(r => !r.published).length;
    const publishedCount = results.filter(r => r.published).length;

    if (loading) {
        return (
            <>
                <AdminNavbar />
                <div className="dashboard-container">
                    <main className="dashboard-main">
                        <div className="dashboard-header">
                            <button
                                onClick={() => navigate("/admin/exams")}
                                className="back-btn"
                            >
                                <FaArrowLeft /> Back to Exams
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
                <AdminNavbar />
                <div className="dashboard-container">
                    <main className="dashboard-main">
                        <div className="dashboard-header">
                            <button
                                onClick={() => navigate("/admin/exams")}
                                className="back-btn"
                            >
                                <FaArrowLeft /> Back to Exams
                            </button>
                            <h1>Results Management</h1>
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
            <AdminNavbar />
            <div className="dashboard-container">
                <main className="dashboard-main">
                    <div className="dashboard-header">
                        <button
                            onClick={() => navigate("/admin/exams")}
                            className="back-btn"
                        >
                            <FaArrowLeft /> Back to Exams
                        </button>
                        <h1>Results Management</h1>
                    </div>

                    <div className="results-management-container">
                        {/* Exam Header */}
                        <section className="result-header">
                            <h2>{exam?.title || "Exam Results"}</h2>
                            <div className="result-stats">
                                <div className="stat-card">
                                    <FaUsers className="stat-icon" />
                                    <div className="stat-info">
                                        <span className="stat-label">Total Attempts</span>
                                        <span className="stat-value">{results.length}</span>
                                    </div>
                                </div>
                                <div className="stat-card published">
                                    <FaCheckCircle className="stat-icon" />
                                    <div className="stat-info">
                                        <span className="stat-label">Published</span>
                                        <span className="stat-value">{publishedCount}</span>
                                    </div>
                                </div>
                                <div className="stat-card unpublished">
                                    <FaEyeSlash className="stat-icon" />
                                    <div className="stat-info">
                                        <span className="stat-label">Unpublished</span>
                                        <span className="stat-value">{unpublishedCount}</span>
                                    </div>
                                </div>
                            </div>
                        </section>

                        {/* Bulk Actions */}
                        {unpublishedCount > 0 && (
                            <section className="bulk-actions">
                                <button
                                    onClick={publishAllResults}
                                    disabled={publishing}
                                    className="publish-all-btn"
                                >
                                    <FaEye /> Publish All Results ({unpublishedCount})
                                </button>
                            </section>
                        )}

                        {/* Results Table */}
                        <section className="results-table-section">
                            <h3>Student Results</h3>
                            {results.length === 0 ? (
                                <div className="empty-results">
                                    <FaTrophy className="empty-icon" />
                                    <p>No results available for this exam yet.</p>
                                </div>
                            ) : (
                                <div className="results-table">
                                    <table>
                                        <thead>
                                            <tr>
                                                <th>Student ID</th>
                                                <th>Score</th>
                                                <th>Percentage</th>
                                                <th>Submitted</th>
                                                <th>Status</th>
                                                <th>Actions</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {results.map((result) => {
                                                const percentage = calculatePercentage(result.score, result.totalQuestions);
                                                const gradeColor = getGradeColor(percentage);
                                                
                                                return (
                                                    <tr key={result.id} className={!result.published ? "unpublished" : ""}>
                                                        <td>{result.studentId}</td>
                                                        <td>{result.score}/{result.totalQuestions}</td>
                                                        <td>
                                                            <span 
                                                                className="percentage-badge" 
                                                                style={{ backgroundColor: gradeColor }}
                                                            >
                                                                {percentage}%
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className="date-time">
                                                                <FaClock /> {new Date(result.submittedAt).toLocaleString()}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            <span className={`status-badge ${result.published ? "published" : "unpublished"}`}>
                                                                {result.published ? (
                                                                    <><FaCheckCircle /> Published</>
                                                                ) : (
                                                                    <><FaEyeSlash /> Unpublished</>
                                                                )}
                                                            </span>
                                                        </td>
                                                        <td>
                                                            {!result.published ? (
                                                                <button
                                                                    onClick={() => publishIndividualResult(result.id)}
                                                                    disabled={publishing}
                                                                    className="publish-btn"
                                                                    title="Publish result"
                                                                >
                                                                    <FaEye /> Publish
                                                                </button>
                                                            ) : (
                                                                <button
                                                                    disabled
                                                                    className="published-btn"
                                                                    title="Already published"
                                                                >
                                                                    <FaCheckCircle /> Already Published
                                                                </button>
                                                            )}
                                                        </td>
                                                    </tr>
                                                );
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                        </section>
                    </div>
                </main>
            </div>
        </>
    );
}