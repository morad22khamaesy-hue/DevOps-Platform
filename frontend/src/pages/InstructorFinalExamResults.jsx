import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";

const InstructorFinalExamResults = () => {
  const [results, setResults] = useState([]);
  const token = localStorage.getItem("access");

  useEffect(() => {
    fetchResults();
  }, []);

  const fetchResults = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/instructor/final-exam-results/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setResults(res.data);
    } catch (err) {
      console.error("Failed to fetch results", err);
    }
  };

  const getStatus = (score, total) => {
    const percent = (score / total) * 100;
    return percent >= 80 ? "Passed" : "Failed";
  };

  const markForRetake = async (resultId) => {
    try {
      await axios.post(
        `http://127.0.0.1:8000/api/final-exam/retake/${resultId}/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      alert("✅ Marked for retake.");
      fetchResults();
    } catch (err) {
      alert("❌ Failed to mark for retake.");
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="text-sm text-gray-500 mb-4">
        <Link to="/instructor/dashboard" className="text-blue-600 hover:underline">
          Dashboard
        </Link>{" "}
        / Final Exam Results
      </div>

      <h2 className="text-3xl font-bold text-purple-700 mb-6">Final Exam Results</h2>

      <div className="overflow-x-auto bg-white shadow-lg rounded-lg">
        <table className="min-w-full text-sm text-left border">
          <thead className="bg-gray-100 text-gray-700 uppercase">
            <tr>
              <th className="px-4 py-3 border">Student</th>
              <th className="px-4 py-3 border">Email</th>
              <th className="px-4 py-3 border">Score</th>
              <th className="px-4 py-3 border">Status</th>
              <th className="px-4 py-3 border">Submitted At</th>
              <th className="px-4 py-3 border">Action</th>
            </tr>
          </thead>
          <tbody>
            {results.map((r, i) => (
              <tr key={i} className="hover:bg-gray-50 transition">
                <td className="px-4 py-3 border">{r.student_name}</td>
                <td className="px-4 py-3 border">{r.student_email}</td>
                <td className="px-4 py-3 border font-semibold text-purple-700">
                  {r.score} / {r.total}
                </td>
                <td className={`px-4 py-3 border font-bold ${getStatus(r.score, r.total) === "Passed" ? "text-green-600" : "text-red-500"}`}>
                  {getStatus(r.score, r.total)}
                </td>
                <td className="px-4 py-3 border text-gray-600">
                  {new Date(r.submitted_at).toLocaleString()}
                </td>
                <td className="px-4 py-3 border">
                  {!r.can_retake && (
                    <button
                      onClick={() => markForRetake(r.id)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Mark for Retake
                    </button>
                  )}
                  {r.can_retake && <span className="text-sm text-green-700">✔️ Retake Allowed</span>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default InstructorFinalExamResults;
