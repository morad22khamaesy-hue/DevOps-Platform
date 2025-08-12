import { useState } from "react";
import axios from "axios";
import { Star } from "lucide-react";
import { Link } from "react-router-dom";

const StudentRate = () => {
  const [rating, setRating] = useState(0);
  const [message, setMessage] = useState("");
  const token = localStorage.getItem("access");

  const submitRating = async () => {
    try {
      await axios.post(
        "http://127.0.0.1:8000/api/rate/",
        { stars: rating },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      setMessage("✅ Thank you for your feedback!");
    } catch (err) {
      setMessage("❌ Failed to submit rating.");
      console.error(err.response?.data || err.message);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-2xl mx-auto bg-white p-6 rounded-lg shadow-md">

        {/* 🔗 Breadcrumbs */}
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/student/dashboard" className="hover:underline text-blue-600">Dashboard</Link> / <span>Rate the Platform</span>
        </div>

        {/* 📝 Title + Info */}
        <h1 className="text-2xl font-bold text-purple-700 mb-2 flex items-center gap-2">
          <Star size={24} strokeWidth={2} /> Rate the Platform
        </h1>
        <p className="text-gray-600 mb-6">
          We’d love your feedback! Your rating helps us improve the DevOps Learning experience for everyone.
        </p>

        {/* ⭐ Custom Rating */}
        <div className="bg-gray-50 border p-4 rounded">
          <label className="block font-medium text-gray-700 mb-3">Select your rating:</label>
          
          <div className="flex items-center gap-2 mb-4">
            {[1, 2, 3, 4, 5].map((val) => (
              <Star
                key={val}
                size={28}
                onClick={() => setRating(val)}
                className={`cursor-pointer transition ${
                  val <= rating ? "text-starPurple fill-starPurple" : "text-gray-400"
                }`}
              />
            ))}
          </div>

          <button
            onClick={submitRating}
            className="w-full bg-primaryGreen hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-md transition"
          >
            Submit Rating
          </button>

          {message && (
            <p className="mt-4 text-center font-medium text-green-600">
              {message}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentRate;
