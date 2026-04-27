import { useState, useEffect, useCallback } from "react";
import API from "../services/api";
import { useParams } from "react-router-dom";
import "../css/addquestion.css";
import AdminNavbar from "../Components/AdminNavbar";
import {
  parseExamQuestionsCsv,
  examQuestionsCsvTemplate,
} from "../utils/parseExamCsv";

function emptyQuestionRow() {
  return {
    questionText: "",
    optionA: "",
    optionB: "",
    optionC: "",
    optionD: "",
    correctAnswer: "",
  };
}

function isRowComplete(row) {
  return (
    row.questionText?.trim() &&
    row.optionA?.trim() &&
    row.optionB?.trim() &&
    row.optionC?.trim() &&
    row.optionD?.trim() &&
    row.correctAnswer?.trim()
  );
}

export default function AddQuestion() {
  const [questions, setQuestions] = useState([]);
  const { examId } = useParams();
  const [mode, setMode] = useState("single");

  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctAnswer, setCorrectAnswer] = useState("");

  const [bulkRows, setBulkRows] = useState(() => [
    emptyQuestionRow(),
    emptyQuestionRow(),
    emptyQuestionRow(),
  ]);

  const [csvError, setCsvError] = useState("");

  const fetchQuestions = useCallback(async () => {
    const response = await API.get(`/questions/exam/${examId}`);
    setQuestions(response.data);
  }, [examId]);

  useEffect(() => {
    fetchQuestions();
  }, [fetchQuestions]);

  const addQuestion = async () => {
    try {
      await API.post("/questions", {
        questionText,
        optionA,
        optionB,
        optionC,
        optionD,
        correctAnswer,
        exam: {
          id: parseInt(examId, 10),
        },
      });
      alert("Question Added");
      setQuestionText("");
      setOptionA("");
      setOptionB("");
      setOptionC("");
      setOptionD("");
      setCorrectAnswer("");
      fetchQuestions();
    } catch (error) {
      console.error(error);
      alert("Could not add question.");
    }
  };

  const removeQuestion = async (id) => {
    if (!window.confirm("Delete this question?")) {
      return;
    }
    try {
      await API.delete(`/questions/${id}`);
      fetchQuestions();
    } catch (error) {
      console.error(error);
      alert("Could not delete question.");
    }
  };

  const submitBulk = async (list) => {
    const valid = list.filter(isRowComplete);
    if (valid.length === 0) {
      alert("Add at least one complete question (all fields filled).");
      return;
    }
    try {
      await API.post("/questions/bulk", {
        examId: parseInt(examId, 10),
        questions: valid,
      });
      alert(`Saved ${valid.length} question(s).`);
      setBulkRows([
        emptyQuestionRow(),
        emptyQuestionRow(),
        emptyQuestionRow(),
      ]);
      setCsvError("");
      fetchQuestions();
    } catch (error) {
      console.error(error);
      const msg =
        error.response?.data && typeof error.response.data === "string"
          ? error.response.data
          : "Bulk save failed.";
      alert(msg);
    }
  };

  const updateBulkRow = (index, field, value) => {
    setBulkRows((prev) =>
      prev.map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    );
  };

  const addBulkRow = () => {
    setBulkRows((prev) => [...prev, emptyQuestionRow()]);
  };

  const removeBulkRow = (index) => {
    setBulkRows((prev) =>
      prev.length <= 1 ? prev : prev.filter((_, i) => i !== index),
    );
  };

  const downloadCsvTemplate = () => {
    const blob = new Blob([examQuestionsCsvTemplate()], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "exam-questions-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  };

  const onCsvFile = (e) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setCsvError("");
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "");
      const parsed = parseExamQuestionsCsv(text);
      if (!parsed.ok) {
        setCsvError(parsed.error);
        return;
      }
      const invalid = parsed.questions.filter((q) => !isRowComplete(q));
      if (invalid.length > 0) {
        setCsvError(
          `Some rows are incomplete (${invalid.length}). Each row needs all six fields.`,
        );
        return;
      }
      submitBulk(parsed.questions);
    };
    reader.readAsText(file, "UTF-8");
  };

  return (
    <>
      <AdminNavbar />
      <div className="question-container">
        <div className="question-card">
          <h2>Add Questions</h2>
          <p className="question-exam-hint">Exam ID: {examId}</p>

          <div className="question-mode-tabs">
            <button
              type="button"
              className={mode === "single" ? "active" : ""}
              onClick={() => setMode("single")}
            >
              Single
            </button>
            <button
              type="button"
              className={mode === "multi" ? "active" : ""}
              onClick={() => setMode("multi")}
            >
              Multi-row
            </button>
            <button
              type="button"
              className={mode === "csv" ? "active" : ""}
              onClick={() => setMode("csv")}
            >
              CSV import
            </button>
          </div>

          {mode === "single" && (
            <>
              <input
                placeholder="Question"
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
              />
              <input
                placeholder="Option A"
                value={optionA}
                onChange={(e) => setOptionA(e.target.value)}
              />
              <input
                placeholder="Option B"
                value={optionB}
                onChange={(e) => setOptionB(e.target.value)}
              />
              <input
                placeholder="Option C"
                value={optionC}
                onChange={(e) => setOptionC(e.target.value)}
              />
              <input
                placeholder="Option D"
                value={optionD}
                onChange={(e) => setOptionD(e.target.value)}
              />
              <input
                placeholder="Correct answer (exact option text)"
                value={correctAnswer}
                onChange={(e) => setCorrectAnswer(e.target.value)}
              />
              <button type="button" className="add-btn" onClick={addQuestion}>
                Add Question
              </button>
            </>
          )}

          {mode === "multi" && (
            <div className="bulk-multi">
              <p className="bulk-help">
                Fill rows completely; incomplete rows are skipped. One request
                saves all complete rows.
              </p>
              <div className="bulk-rows">
                {bulkRows.map((row, index) => (
                  <div key={index} className="bulk-row">
                    <div className="bulk-row-head">
                      <span>Question {index + 1}</span>
                      {bulkRows.length > 1 && (
                        <button
                          type="button"
                          className="bulk-remove-btn"
                          onClick={() => removeBulkRow(index)}
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <textarea
                      placeholder="Question text"
                      rows={2}
                      value={row.questionText}
                      onChange={(e) =>
                        updateBulkRow(index, "questionText", e.target.value)
                      }
                    />
                    <input
                      placeholder="Option A"
                      value={row.optionA}
                      onChange={(e) =>
                        updateBulkRow(index, "optionA", e.target.value)
                      }
                    />
                    <input
                      placeholder="Option B"
                      value={row.optionB}
                      onChange={(e) =>
                        updateBulkRow(index, "optionB", e.target.value)
                      }
                    />
                    <input
                      placeholder="Option C"
                      value={row.optionC}
                      onChange={(e) =>
                        updateBulkRow(index, "optionC", e.target.value)
                      }
                    />
                    <input
                      placeholder="Option D"
                      value={row.optionD}
                      onChange={(e) =>
                        updateBulkRow(index, "optionD", e.target.value)
                      }
                    />
                    <input
                      placeholder="Correct answer (exact option text)"
                      value={row.correctAnswer}
                      onChange={(e) =>
                        updateBulkRow(index, "correctAnswer", e.target.value)
                      }
                    />
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="bulk-secondary-btn"
                onClick={addBulkRow}
              >
                Add row
              </button>
              <button
                type="button"
                className="add-btn"
                onClick={() => submitBulk(bulkRows)}
              >
                Save all complete rows
              </button>
            </div>
          )}

          {mode === "csv" && (
            <div className="bulk-csv">
              <p className="bulk-help">
                First row must be the header:{" "}
                <code>
                  questionText,optionA,optionB,optionC,optionD,correctAnswer
                </code>
                . Use quotes if a value contains commas. Download the template
                to start.
              </p>
              <div className="csv-actions">
                <button
                  type="button"
                  className="bulk-secondary-btn"
                  onClick={downloadCsvTemplate}
                >
                  Download template
                </button>
                <label className="csv-file-label">
                  Choose CSV file
                  <input
                    type="file"
                    accept=".csv,text/csv"
                    className="csv-file-input"
                    onChange={onCsvFile}
                  />
                </label>
              </div>
              {csvError && <p className="csv-error">{csvError}</p>}
            </div>
          )}

          <h3 className="question-list-title">Questions in this exam</h3>
          <div className="question-list">
            {questions.length === 0 && (
              <p className="question-list-empty">No questions yet.</p>
            )}
            {questions.map((q) => (
              <div key={q.id} className="question-item question-item-row">
                <span className="question-item-text">{q.questionText}</span>
                <button
                  type="button"
                  className="question-delete-btn"
                  onClick={() => removeQuestion(q.id)}
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
