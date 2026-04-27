import { useState } from "react";
import API from "../services/api";
import {useNavigate} from 'react-router-dom';
import "../css/createexam.css";
import AdminNavbar from "../Components/AdminNavbar";

export default function CreateExam(){
    const [title, setTitle] = useState();
    const [duration, setDuration] = useState();
    const navigate = useNavigate();

    const createExam = async() =>{
        try{
            const response = await API.post("/exams",{
                title,
                duration
            });
            const examId = response.data.id;
            alert("Exam Created!");
            navigate(`/add-Question/${examId}`)
        }
        catch(error){
            console.error(error);
        }
    }

    return (
        <>
        <AdminNavbar/>
        <div className="create-container">
         <div className="create-card">
            <h2>Create Exam</h2>
            <input placeholder="Exam Title" onChange={(e)=>setTitle(e.target.value)}/>
            <input placeholder="Duration" onChange={(e)=>setDuration(e.target.value)}/>
            <button className="create-btn" onClick={createExam}>Create Exam</button>
        </div>
        </div>
        </>
    )
}