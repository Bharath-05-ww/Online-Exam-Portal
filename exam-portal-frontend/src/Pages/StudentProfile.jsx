import { Link } from "react-router-dom";
import Navbar from "../Components/Navbar";
import { getStoredUser } from "../auth/auth";
import "../css/dashboard.css";

export default function StudentProfile() {
    const user = getStoredUser();

    return (
        <>
            <Navbar />
            <div className="dashboard-container profile-page">
                <div className="profile-card">
                    <h1 className="dashboard-title profile-page-title">
                        Profile
                    </h1>
                    <dl className="profile-details">
                        <div className="profile-row">
                            <dt>Name</dt>
                            <dd>{user?.name ?? "—"}</dd>
                        </div>
                        <div className="profile-row">
                            <dt>Email</dt>
                            <dd>{user?.email ?? "—"}</dd>
                        </div>
                        <div className="profile-row">
                            <dt>Role</dt>
                            <dd>{user?.role ?? "—"}</dd>
                        </div>
                    </dl>
                    <Link to="/student" className="profile-back-link">
                        ← Back to dashboard
                    </Link>
                </div>
            </div>
        </>
    );
}
