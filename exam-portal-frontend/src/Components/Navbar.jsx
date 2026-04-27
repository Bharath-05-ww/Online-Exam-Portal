import { Link, useNavigate } from "react-router-dom";
import { FaUserCircle } from "react-icons/fa";
import "../css/navbar.css";
import { clearAuth } from "../auth/auth";

export default function Navbar() {
    const navigate = useNavigate();
    const handleLogout = () => {
        clearAuth();
        navigate("/", { replace: true });
    };
    return (
        <div className="navbar">
            <div className="navbar-left">
                <Link to="/student/profile" className="navbar-profile-link">
                    <FaUserCircle className="navbar-profile-icon" aria-hidden />
                    <span>Profile</span>
                </Link>
                <h2 className="logo">Online Exam Portal</h2>
            </div>
            <button type="button" className="logout-btn" onClick={handleLogout}>
                Logout
            </button>
        </div>
    );
}