import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../css/Login.css";
import "../css/register.css";
import { FaEnvelope, FaLock, FaUser } from "react-icons/fa";
import { getStoredUser, ROLES, normalizeRole } from "../auth/auth";

export default function Register() {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [role, setRole] = useState(ROLES.STUDENT);
    const navigate = useNavigate();

    useEffect(() => {
        const existing = getStoredUser();
        const r = normalizeRole(existing?.role);
        if (r === ROLES.STUDENT) {
            navigate("/student", { replace: true });
        } else if (r === ROLES.ADMIN) {
            navigate("/admin", { replace: true });
        }
    }, [navigate]);

    const handleRegister = async () => {
        const trimmedName = name?.trim();
        const trimmedEmail = email?.trim();
        if (!trimmedName || !trimmedEmail || !password) {
            alert("Please fill in all fields.");
            return;
        }
        if (password !== confirmPassword) {
            alert("Passwords do not match.");
            return;
        }

        try {
            await API.post("/users/register", {
                name: trimmedName,
                email: trimmedEmail,
                password,
                role,
            });
            alert("Registration successful. Please log in.");
            navigate("/", { replace: true });
        } catch {
            alert("Registration failed. Email may already be in use.");
        }
    };

    return (
        <div className="login-container">
            <div className="login-card register-card">
                <h1>Online Exam Portal</h1>
                <p className="register-subtitle">Create an account</p>

                <div className="input-group">
                    <FaUser className="icon" />
                    <input
                        type="text"
                        placeholder="Full name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        autoComplete="name"
                    />
                </div>

                <div className="input-group">
                    <FaEnvelope className="icon" />
                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        autoComplete="email"
                    />
                </div>

                <div className="input-group">
                    <FaLock className="icon" />
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        autoComplete="new-password"
                    />
                </div>

                <div className="input-group">
                    <FaLock className="icon" />
                    <input
                        type="password"
                        placeholder="Confirm password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        autoComplete="new-password"
                    />
                </div>

                <div className="input-group input-group-select">
                    <label className="role-label" htmlFor="register-role">
                        Role
                    </label>
                    <select
                        id="register-role"
                        value={role}
                        onChange={(e) => setRole(e.target.value)}
                    >
                        <option value={ROLES.STUDENT}>Student</option>
                        <option value={ROLES.ADMIN}>Admin</option>
                    </select>
                </div>

                <button type="button" onClick={handleRegister}>
                    Register
                </button>

                <p className="register-text">
                    Already have an account?{" "}
                    <Link to="/" className="auth-link">
                        Login
                    </Link>
                </p>
            </div>
        </div>
    );
}
