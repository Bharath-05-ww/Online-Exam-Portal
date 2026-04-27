import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../services/api";
import "../css/Login.css";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { setStoredUser, getStoredUser, ROLES, normalizeRole } from "../auth/auth";

export default function Login() {
    const [email, setEmail] = useState();
    const [password, setPassword] = useState();
    const navigate = useNavigate();

    useEffect(() => {
        const existing = getStoredUser();
        const role = normalizeRole(existing?.role);
        if (role === ROLES.STUDENT) {
            navigate("/student", { replace: true });
        } else if (role === ROLES.ADMIN) {
            navigate("/admin", { replace: true });
        }
    }, [navigate]);

    const handleLogin = async () => {
        try {
            const response = await API.post("/users/login", {
                email: email,
                password: password,
            });
            const user = response.data;
            const role = normalizeRole(user?.role);

            if (role === ROLES.STUDENT || role === ROLES.ADMIN) {
                setStoredUser({ ...user, role });
                alert("Login Successful");
                if (role === ROLES.STUDENT) {
                    navigate("/student", { replace: true });
                } else {
                    navigate("/admin", { replace: true });
                }
            } else {
                alert("Unknown role. Expected Student or Admin.");
            }
        } catch {
            alert("Invalid Email or Password");
        }
    };
    return (
        <div className="login-container">
            <div className="login-card">
                <h1>Online Exam Portal</h1>
                <div className="input-group">
                    <FaEnvelope className="icon"/>
                     <input type="email" placeholder="Enter Email" onChange={(e) =>setEmail(e.target.value)}/>
                </div>

                <div className="input-group">
                    <FaEnvelope className="icon"/>
                     <input type="password" placeholder="Enter Password" onChange={(e) =>setPassword(e.target.value)}/>
                </div>
                
                
                <button onClick={handleLogin}>Login</button>

                <p className="register-text">
                    Don&apos;t have an account?{" "}
                    <Link to="/register" className="auth-link">
                        Register
                    </Link>
                </p>
            </div>
        </div>
    )
}