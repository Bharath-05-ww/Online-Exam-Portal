import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./Pages/Login";
import Register from "./Pages/Register";
import StudentDashboard from "./Pages/StudentDashboard";
import StudentProfile from "./Pages/StudentProfile";
import Exam from "./Pages/Exam";
import AdminDashboard from "./Pages/AdminDashboard";
import CreateExam from "./Pages/CreateExam";
import AddQuestion from "./Pages/AddQuestion";
import AdminExams from "./Pages/AdminExams";
import ProtectedRoute from "./Components/ProtectedRoute";
import { ROLES } from "./auth/auth";
import StudentResults from "./Pages/StudentResults";
import AdminResultManagement from "./Pages/AdminResultManagement";


function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/student"
          element={
            <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
              <StudentDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/student/profile"
          element={
            <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
              <StudentProfile />
            </ProtectedRoute>
          }
        />
        <Route
          path="/exam/:examId"
          element={
            <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
              <Exam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/create-exam"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <CreateExam />
            </ProtectedRoute>
          }
        />
        <Route
          path="/add-Question/:examId"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <AddQuestion />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin/exams"
          element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminExams />
            </ProtectedRoute>
          }
        />
        <Route
            path="/results/:examId"
            element={
            <ProtectedRoute allowedRoles={[ROLES.STUDENT]}>
              <StudentResults />
            </ProtectedRoute>
            }
            />
            <Route
            path="/admin/results/:examId"
            element={
            <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
              <AdminResultManagement />
            </ProtectedRoute>
            }
            />
      </Routes>
    </BrowserRouter>
  );
}

export default App;