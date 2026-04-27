import AdminNavbar from '../Components/AdminNavbar.jsx';
import API from '../services/api.js';
import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { FaEye, FaTrash, FaPlus, FaClock, FaClipboardList } from 'react-icons/fa';
import "../css/adminexams.css";

export default function AdminExams(){
    const [exams, setExams] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(()=>{
        fetchExam();
    },[])

    async function deleteExam(id){
       if(!window.confirm("Are you sure you want to delete this exam?")){
         return;
       }
       await API.delete(`/exams/${id}`);
       fetchExam();
    }

    const fetchExam = async () =>{
        try{
            setLoading(true);
            const response = await API.get("/exams");
            setExams(response.data);
        }
        catch(error){
            console.error(error);
        } finally {
            setLoading(false);
        }
    }
    
    return(
        <>
        <AdminNavbar/>
        
        <div className="exams-page-container">
            <div className="exams-header">
                <h1>Manage Exams</h1>
                <p>View, modify, and manage all examinations in the portal.</p>
            </div>

            {loading ? (
                <div className="loading-state">Loading exams...</div>
            ) : exams.length === 0 ? (
                <div className="empty-state">
                    <FaClipboardList className="empty-icon" />
                    <h2>No Exams Found</h2>
                    <p>There are currently no exams available. Create a new one to get started!</p>
                </div>
            ) : (
                <div className="exam-grid">
                    {exams.map((exam)=>(
                        <div className="exam-card-modern" key={exam.id}>
                            <div className="exam-card-header">
                                <h3>{exam.title}</h3>
                                <span className="exam-duration">
                                    <FaClock /> {exam.duration} min
                                </span>
                            </div>
                            
                            <div className="exam-card-actions">
                                <button 
                                    className="btn-modern btn-primary"
                                    onClick={()=>navigate(`/add-Question/${exam.id}`)}
                                >
                                    <FaPlus /> Add Questions
                                </button>
                                
                                <button
                                    className="btn-modern btn-secondary"
                                    onClick={() => navigate(`/admin/results/${exam.id}`)}
                                >
                                    <FaEye /> Manage Results
                                </button>
                                
                                <button 
                                    className="btn-modern btn-danger" 
                                    onClick={() =>deleteExam(exam.id)}
                                >
                                    <FaTrash /> Delete
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
        </>
    )
}