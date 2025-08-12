import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { BarChart } from "lucide-react"; // ✅ Line icon

const PreviousAttempts = () => {
  const { topicId } = useParams();
  const token = localStorage.getItem("access");
  const navigate = useNavigate();

  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAttempts = async () => {
      try {
        const res = await axios.get(
          `http://127.0.0.1:8000/api/quiz-attempts/${topicId}/`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        setAttempts(res.data);
      } catch (err) {
        console.error("Failed to fetch attempts:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchAttempts();
  }, [topicId, token]);

  if (loading) return <div className="p-6 text-center">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow">

        {/* 📊 Header */}
        <h1 className="text-2xl font-bold mb-4 text-indigo-700 text-center flex items-center justify-center gap-2">
          <BarChart size={24} /> Quiz Attempts History
        </h1>

        {/* Table or No Attempts */}
        {attempts.length === 0 ? (
          <p className="text-center text-gray-600">No attempts yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm border border-gray-200 rounded">
              <thead className="bg-indigo-100 text-gray-700">
                <tr>
                  <th className="p-3 text-left">Attempt #</th>
                  <th className="p-3 text-center">Score</th>
                  <th className="p-3 text-center">Total</th>
                  <th className="p-3 text-center">Date</th>
                </tr>
              </thead>
              <tbody>
                {attempts.map((attempt, index) => (
                  <tr key={attempt.id} className="border-t hover:bg-gray-50">
                    <td className="p-3">{index + 1}</td>
                    <td className="p-3 text-center">{attempt.score}</td>
                    <td className="p-3 text-center">{attempt.total}</td>
                    <td className="p-3 text-center">
                      {new Date(attempt.submitted_at).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 🔙 Back Button */}
        <div className="text-center mt-6">
          <button
            onClick={() => navigate("/student/courses")}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-md transition"
          >
            Back to Courses
          </button>
        </div>
      </div>
    </div>
  );
};

export default PreviousAttempts;
