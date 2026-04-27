import "../css/adminnavbar.css";
import { useNavigate } from "react-router-dom";
import { clearAuth } from "../auth/auth";

function AdminNavbar(){

const navigate = useNavigate();

const logout = ()=>{
    clearAuth();
    navigate("/", { replace: true });
}

return(

<div className="admin-navbar">

<div className="admin-logo">
Online Exam Portal
</div>

<div className="admin-menu">

<button onClick={()=>navigate("/admin")}>
Dashboard
</button>

<button onClick={()=>navigate("/create-exam")}>
Create Exam
</button>

<button onClick={() =>navigate("/admin/exams")}>Exam</button>

<button onClick={logout}>
Logout
</button>

</div>

</div>

)

}

export default AdminNavbar;