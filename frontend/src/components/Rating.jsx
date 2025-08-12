import { useState } from "react";
import axios from "axios";

const Rating = () => {
  const [stars, setStars] = useState(5);
  const [message, setMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("access");

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/rate/",
        { stars },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json"
          }
        }
      );
      setMessage("✅ Rating submitted successfully!");
    } catch (err) {
      setMessage("❌ Failed to submit rating. Are you logged in?");
    }
  };

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded shadow mt-10">
      <h2 className="text-xl font-bold mb-4 text-center">Rate the Site</h2>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <select
          value={stars}
          onChange={(e) => setStars(Number(e.target.value))}
          className="p-2 border rounded"
        >
          <option value={5}>⭐⭐⭐⭐⭐ (5)</option>
          <option value={4}>⭐⭐⭐⭐ (4)</option>
          <option value={3}>⭐⭐⭐ (3)</option>
          <option value={2}>⭐⭐ (2)</option>
          <option value={1}>⭐ (1)</option>
        </select>

        <button
          type="submit"
          className="bg-blue-500 text-white p-2 rounded hover:bg-blue-600"
        >
          Submit Rating
        </button>
      </form>

      {message && <p className="text-center mt-4">{message}</p>}
    </div>
  );
};

export default Rating;
