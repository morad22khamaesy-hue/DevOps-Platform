import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { BarChart3, ArrowLeft } from "lucide-react"; // ✅ Line-style icons

const InstructorQuizResults = () => {
  const { topicId } = useParams();
  const navigate = useNavigate();
  const [attempts, setAttempts] = useState([]);
  const token = localStorage.getItem("access");

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/instructor/quiz-results/${topicId}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setAttempts(res.data);
      } catch (err) {
        console.error("Error fetching instructor quiz results", err);
      }
    };

    fetchAttempts();
  }, [topicId, token]);

  const handleMarkRetake = async (resultId) => {
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/quiz-retake/mark/${resultId}/`,
        null,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      alert("Student marked for retake.");

      const res = await axios.get(
        `http://127.0.0.1:8000/api/instructor/quiz-results/${topicId}/`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAttempts(res.data);
    } catch (err) {
      console.error("Error marking retake", err);
      alert("Failed to mark retake.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-5xl mx-auto bg-white shadow-md rounded-lg p-6">

        {/* 📊 Page Header */}
        <h1 className="text-2xl font-bold text-indigo-700 mb-6 text-center flex items-center justify-center gap-2">
          <BarChart3 size={26} /> Student Quiz Attempts
        </h1>

        {attempts.length === 0 ? (
          <p className="text-center text-gray-600">No attempts yet for this topic.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left border border-gray-200 mb-6 rounded overflow-hidden">
              <thead className="bg-indigo-100 text-gray-700">
                <tr>
                  <th className="py-3 px-4 border">Student Name</th>
                  <th className="py-3 px-4 border">Email</th>
                  <th className="py-3 px-4 border text-center">Score</th>
                  <th className="py-3 px-4 border text-center">Total</th>
                  <th className="py-3 px-4 border">Submitted At</th>
                  <th className="py-3 px-4 border text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((a, index) => (
                  <tr key={index} className="bg-white hover:bg-gray-50 transition">
                    <td className="py-2 px-4 border">{a.student_name}</td>
                    <td className="py-2 px-4 border">{a.student_email}</td>
                    <td className="py-2 px-4 border text-center">{a.score}</td>
                    <td className="py-2 px-4 border text-center">{a.total}</td>
                    <td className="py-2 px-4 border">
                      {new Date(a.submitted_at).toLocaleString()}
                    </td>
                    <td className="py-2 px-4 border text-center">
                      {!a.marked_for_retake ? (
                        <button
                          onClick={() => handleMarkRetake(a.id)}
                          className="bg-yellow-400 hover:bg-yellow-500 text-white px-3 py-1 rounded transition"
                        >
                          Mark for Retake
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold">Marked</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 🔙 Back Button */}
        <div className="text-center">
          <button
            onClick={() => navigate("/instructor/questions")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded flex items-center justify-center gap-2 transition"
          >
            <ArrowLeft size={18} /> Back to Manage Questions
          </button>
        </div>
      </div>
    </div>
  );
};

export default InstructorQuizResults;
