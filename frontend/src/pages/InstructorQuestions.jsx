import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Brain, BarChart2, Plus, ScrollText, PencilLine, Trash2, Undo2, CirclePlus
} from "lucide-react";
import { Link } from "react-router-dom";

const InstructorQuestions = () => {
  const [topics, setTopics] = useState([]);
  const [existingQuestions, setExistingQuestions] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState({ a: "", b: "", c: "", d: "" });
  const [correctOption, setCorrectOption] = useState("A");
  const [timeLimit, setTimeLimit] = useState(60); // ⏱️ New
  const token = localStorage.getItem("access");
  const [isEditing, setIsEditing] = useState(false);
  const [editingQuestionId, setEditingQuestionId] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/topics/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTopics(res.data);
      } catch (err) {
        console.error("Failed to load topics", err);
      }
    };
    fetchTopics();
  }, []);

  useEffect(() => {
    const fetchQuestions = async () => {
      if (!selectedTopic) return;
      try {
        const res = await axios.get(`http://127.0.0.1:8000/api/questions/by-topic/${selectedTopic}/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setExistingQuestions(res.data);
      } catch (err) {
        console.error("Failed to load questions", err);
      }
    };
    fetchQuestions();
  }, [selectedTopic]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedTopic) return alert("Please select a topic first.");

    const payload = {
      topic: selectedTopic,
      question_text: questionText,
      option_a: options.a,
      option_b: options.b,
      option_c: options.c,
      option_d: options.d,
      correct_option: correctOption,
      time_limit: timeLimit, // ⏱️ Include
    };

    try {
      if (isEditing) {
        await axios.put(`http://127.0.0.1:8000/api/question/update/${editingQuestionId}/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("✅ Question updated successfully!");
      } else {
        await axios.post(`http://127.0.0.1:8000/api/question/create/`, payload, {
          headers: { Authorization: `Bearer ${token}` },
        });
        alert("✅ Question added successfully!");
      }

      setQuestionText("");
      setOptions({ a: "", b: "", c: "", d: "" });
      setCorrectOption("A");
      setTimeLimit(60); // reset ⏱️
      setIsEditing(false);
      setEditingQuestionId(null);

      const res = await axios.get(`http://127.0.0.1:8000/api/questions/by-topic/${selectedTopic}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExistingQuestions(res.data);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Error submitting question", err);
      alert("❌ Something went wrong.");
    }
  };

  const handleEdit = (question) => {
    setIsEditing(true);
    setEditingQuestionId(question.id);
    setQuestionText(question.question_text);
    setOptions({
      a: question.option_a,
      b: question.option_b,
      c: question.option_c,
      d: question.option_d,
    });
    setCorrectOption(question.correct_option);
    setTimeLimit(question.time_limit || 60); // ⏱️ Load
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (questionId) => {
    if (!window.confirm("Are you sure you want to delete this question?")) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/question/delete/${questionId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setExistingQuestions((prev) => prev.filter((q) => q.id !== questionId));
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Failed to delete question", err);
      alert("❌ Failed to delete the question.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded-lg shadow">
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/instructor/dashboard" className="hover:underline text-blue-600">Dashboard</Link> / <span>Manage Quizzes</span>
        </div>

        <h1 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
          <Brain size={26} /> Quiz Question Manager
        </h1>

        <div className="mb-6">
          <label className="block font-medium text-gray-700 mb-1">Select Topic:</label>
          <select
            value={selectedTopic || ""}
            onChange={(e) => setSelectedTopic(e.target.value)}
            className="w-full border border-gray-300 rounded p-3 focus:ring-2 focus:ring-blue-400"
          >
            <option value="">-- Choose a Topic --</option>
            {topics.map((topic) => (
              <option key={topic.id} value={topic.id}>
                {topic.title}
              </option>
            ))}
          </select>
        </div>

        {selectedTopic && (
          <div className="mb-6 text-right">
            <button
              onClick={() => navigate(`/instructor/quiz-results/${selectedTopic}`)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md flex items-center justify-center gap-1"
            >
              <BarChart2 size={18} /> View Quiz Results
            </button>
          </div>
        )}

        {selectedTopic && (
          <form onSubmit={handleSubmit} className="space-y-4">
            <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
              {isEditing ? <><PencilLine size={20} /> Editing Question</> : <><CirclePlus size={20} /> Add New Questions</>}
            </h2>

            <input
              type="text"
              value={questionText}
              onChange={(e) => setQuestionText(e.target.value)}
              placeholder="Enter question text"
              required
              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
            />

            {["a", "b", "c", "d"].map((key) => (
              <input
                key={key}
                type="text"
                value={options[key]}
                onChange={(e) => setOptions({ ...options, [key]: e.target.value })}
                placeholder={`Option ${key.toUpperCase()}`}
                required
                className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              />
            ))}

            <select
              value={correctOption}
              onChange={(e) => setCorrectOption(e.target.value)}
              className="border border-gray-300 p-3 rounded w-full focus:ring-2 focus:ring-blue-400"
            >
              {["A", "B", "C", "D"].map((opt) => (
                <option key={opt} value={opt}>
                  Correct Option: {opt}
                </option>
              ))}
            </select>

            <input
              type="number"
              min={10}
              value={timeLimit}
              onChange={(e) => setTimeLimit(Number(e.target.value))}
              placeholder="Time limit in seconds"
              className="w-full border border-gray-300 p-3 rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
              required
            />

            <div className="flex flex-col items-start gap-3">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-2 px-4 rounded-md flex items-center gap-2 shadow-md"
              >
                {isEditing ? <><PencilLine size={18} /> Update Question</> : <><Plus size={18} /> Add Question</>}
              </button>

              {isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setIsEditing(false);
                    setEditingQuestionId(null);
                    setQuestionText("");
                    setOptions({ a: "", b: "", c: "", d: "" });
                    setCorrectOption("A");
                    setTimeLimit(60);
                  }}
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm py-2 px-4 rounded-md flex items-center gap-2 shadow-md"
                >
                  <Undo2 size={18} /> Cancel Edit
                </button>
              )}
            </div>

            {existingQuestions.length > 0 && (
              <div className="mt-6">
                <h1 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
                  <ScrollText size={26} /> Topic Questions
                </h1>
                <div className="space-y-4">
                  {existingQuestions.map((q, index) => (
                    <div
                      key={q.id || index}
                      className="bg-white shadow-md rounded-lg p-4 border border-gray-300"
                    >
                      <p className="font-semibold text-gray-800 mb-2">
                        {index + 1}. {q.question_text}
                      </p>
                      <p className="text-sm text-gray-500 mb-2">
                        Time Limit: {q.time_limit || 60} seconds
                      </p>
                      <ul className="list-disc list-inside space-y-1 ml-4 text-gray-700">
                        <li className={q.correct_option === "A" ? "font-bold text-green-600" : ""}>A: {q.option_a}</li>
                        <li className={q.correct_option === "B" ? "font-bold text-green-600" : ""}>B: {q.option_b}</li>
                        <li className={q.correct_option === "C" ? "font-bold text-green-600" : ""}>C: {q.option_c}</li>
                        <li className={q.correct_option === "D" ? "font-bold text-green-600" : ""}>D: {q.option_d}</li>
                      </ul>
                      <div className="flex justify-end mt-3 gap-3">
                        <button
                          type="button"
                          onClick={() => handleEdit(q)}
                          className="text-blue-600 hover:text-blue-800 flex items-center gap-1"
                          title="Edit Question"
                        >
                          <PencilLine size={18} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(q.id)}
                          className="text-red-600 hover:text-red-800 flex items-center gap-1"
                          title="Delete Question"
                        >
                          <Trash2 size={18} /> Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </form>
        )}
      </div>
    </div>
  );
};

export default InstructorQuestions;
