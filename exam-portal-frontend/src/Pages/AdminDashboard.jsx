import { useNavigate } from "react-router-dom";
import { FaPlus, FaListUl } from "react-icons/fa";
import "../css/admindashboard.css";
import AdminNavbar from "../Components/AdminNavbar";

export default function AdminDashboard() {
    const navigate = useNavigate();
    return (
        <>
            <AdminNavbar />
            <div className="admin-container admin-dashboard">
                <header className="admin-hero">
                    <span className="admin-eyebrow">Administrator</span>
                    <h1 className="admin-title">Admin dashboard</h1>
                    <p className="admin-subtitle">
                        Build exams, add questions, and manage what students see.
                    </p>
                </header>

                <div className="admin-actions-grid">
                    <button
                        type="button"
                        className="admin-tile"
                        onClick={() => navigate("/create-exam")}
                    >
                        <span className="admin-tile-icon" aria-hidden>
                            <FaPlus />
                        </span>
                        <span className="admin-tile-title">Create exam</span>
                        <span className="admin-tile-desc">
                            Set a title and duration, then attach questions.
                        </span>
                    </button>
                    <button
                        type="button"
                        className="admin-tile admin-tile-secondary"
                        onClick={() => navigate("/admin/exams")}
                    >
                        <span className="admin-tile-icon" aria-hidden>
                            <FaListUl />
                        </span>
                        <span className="admin-tile-title">Manage exams</span>
                        <span className="admin-tile-desc">
                            View all exams, add questions, or remove old ones.
                        </span>
                    </button>
                </div>
            </div>
        </>
    );
}
