import { useEffect, useState } from "react";
import axios from "axios";
import { FileText, Edit2, Trash2, AlertTriangle } from "lucide-react";
import { Link } from "react-router-dom";

const InstructorFinalExam = () => {
  const token = localStorage.getItem("access");

  const [questionText, setQuestionText] = useState("");
  const [optionA, setOptionA] = useState("");
  const [optionB, setOptionB] = useState("");
  const [optionC, setOptionC] = useState("");
  const [optionD, setOptionD] = useState("");
  const [correctOption, setCorrectOption] = useState("A");
  const [timeLimit, setTimeLimit] = useState(60); // 🕒 New

  const [questions, setQuestions] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [error, setError] = useState("");

  const fetchQuestions = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/final-exam/questions/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = Array.isArray(res.data) ? res.data : res.data.questions;
      setQuestions(data || []);
    } catch (err) {
      setError("Failed to load final exam questions.");
      console.error("❌ Fetch Error:", err);
    }
  };

  useEffect(() => {
    fetchQuestions();
  }, []);

  const resetForm = () => {
    setQuestionText("");
    setOptionA("");
    setOptionB("");
    setOptionC("");
    setOptionD("");
    setCorrectOption("A");
    setTimeLimit(60); // reset 🕒
    setEditingId(null);
    setError("");
  };

  const handleSubmit = async () => {
    const payload = {
      question_text: questionText,
      option_a: optionA,
      option_b: optionB,
      option_c: optionC,
      option_d: optionD,
      correct_option: correctOption,
      time_limit: timeLimit, // 🕒 Send to backend
    };

    try {
      if (editingId) {
        await axios.put(`http://127.0.0.1:8000/api/final-exam/questions/${editingId}/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        await axios.post("http://127.0.0.1:8000/api/final-exam/questions/create/", payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
      }
      resetForm();
      fetchQuestions();
    } catch (err) {
      setError("Failed to save question. Please try again.");
      console.error("❌ Save Error:", err);
    }
  };

  const handleDelete = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/final-exam/questions/delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchQuestions();
    } catch (err) {
      setError("Failed to delete question.");
      console.error("❌ Delete Error:", err);
    }
  };

  const handleEdit = (q) => {
    setQuestionText(q.question_text);
    setOptionA(q.option_a);
    setOptionB(q.option_b);
    setOptionC(q.option_c);
    setOptionD(q.option_d);
    setCorrectOption(q.correct_option);
    setTimeLimit(q.time_limit || 60); // 🕒 Load time limit
    setEditingId(q.id);
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50 to-purple-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-8 rounded-lg shadow-md">

        {/* 🔗 Breadcrumb */}
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/instructor/dashboard" className="text-indigo-600 hover:underline">
            Dashboard
          </Link>{" "}
          / Final Exam Questions
        </div>

        <h2 className="text-2xl font-semibold text-purple-700 mb-4 flex items-center gap-2">
          <FileText className="text-purple-600" /> Final Exam Questions (Instructor)
        </h2>

        {error && (
          <div className="bg-red-100 text-red-700 p-3 mb-4 rounded-md flex items-center gap-2">
            <AlertTriangle className="w-5 h-5" />
            {error}
          </div>
        )}

        {/* Form Inputs */}
        <div className="grid grid-cols-2 gap-4 mb-4">
          <textarea
            placeholder="Question text"
            value={questionText}
            onChange={(e) => setQuestionText(e.target.value)}
            className="col-span-2 border p-2 rounded-md"
          ></textarea>
          <input placeholder="Option A" value={optionA} onChange={(e) => setOptionA(e.target.value)} className="border p-2 rounded-md" />
          <input placeholder="Option B" value={optionB} onChange={(e) => setOptionB(e.target.value)} className="border p-2 rounded-md" />
          <input placeholder="Option C" value={optionC} onChange={(e) => setOptionC(e.target.value)} className="border p-2 rounded-md" />
          <input placeholder="Option D" value={optionD} onChange={(e) => setOptionD(e.target.value)} className="border p-2 rounded-md" />
        </div>

        <div className="mb-4">
          <label className="block font-medium mb-1">Correct Option:</label>
          <select
            value={correctOption}
            onChange={(e) => setCorrectOption(e.target.value)}
            className="border p-2 rounded-md w-full"
          >
            <option value="A">A</option>
            <option value="B">B</option>
            <option value="C">C</option>
            <option value="D">D</option>
          </select>
        </div>

        <div className="mb-6">
          <label className="block font-medium mb-1">Time Limit (seconds):</label>
          <input
            type="number"
            min={10}
            value={timeLimit}
            onChange={(e) => setTimeLimit(Number(e.target.value))}
            placeholder="Enter time limit for this question"
            className="border p-2 rounded-md w-full"
            required
          />
        </div>

        <button
          onClick={handleSubmit}
          className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-2 rounded-md mb-6"
        >
          {editingId ? "Update Question" : "Add Question"}
        </button>

        {/* Question List */}
        <h3 className="font-semibold text-lg text-purple-700 mb-2 flex items-center gap-1">
          <FileText className="w-5 h-5" /> All Questions
        </h3>

        {questions.length === 0 ? (
          <p className="text-gray-600">No questions available.</p>
        ) : (
          questions.map((q, index) => (
            <div
              key={q.id}
              className="bg-gray-100 border border-gray-300 rounded-md p-4 mb-3 flex justify-between items-start"
            >
              <div>
                <span className="block text-sm font-medium text-gray-800">
                  Q{index + 1}: {q.question_text}
                </span>
                <span className="block text-xs text-gray-600 mt-1">
                  Time Limit: {q.time_limit || 60} seconds
                </span>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => handleEdit(q)}
                  className="text-blue-600 hover:text-blue-800"
                  title="Edit"
                >
                  <Edit2 size={18} />
                </button>
                <button
                  onClick={() => handleDelete(q.id)}
                  className="text-red-600 hover:text-red-800"
                  title="Delete"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default InstructorFinalExam;
