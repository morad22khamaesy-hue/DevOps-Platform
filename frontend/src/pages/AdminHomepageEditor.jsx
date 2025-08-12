import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { Wrench } from "lucide-react"; // ✅ Replacing 🛠️ with icon

const AdminHomepageEditor = () => {
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const token = localStorage.getItem("access");

  useEffect(() => {
    const fetchContent = async () => {
      const res = await axios.get("http://127.0.0.1:8000/api/homepage/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTitle(res.data.title);
      setContent(res.data.content);
    };
    fetchContent();
  }, [token]);

  const handleSave = async () => {
    await axios.put(
      "http://127.0.0.1:8000/api/homepage/",
      { title, content },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    alert("Homepage updated successfully!");
  };

  return (
    <div className="max-w-3xl mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      {/* 🔗 Breadcrumbs */}
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/admin/dashboard" className="hover:underline text-blue-600">
            Dashboard
          </Link>{" "}
          / <span>HomePage Editor</span>
        </div>
      {/* 🛠️ Header with Icon */}
      <h2 className="text-xl font-bold mb-4 text-indigo-600 flex items-center gap-2">
        <Wrench size={22} /> Edit Homepage
      </h2>

      <input
        className="w-full p-3 border border-gray-300 rounded mb-4 focus:outline-none focus:ring-2 focus:ring-indigo-400"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Homepage Title"
      />
      <textarea
        className="w-full p-3 border border-gray-300 rounded h-40 mb-4 resize-none focus:outline-none focus:ring-2 focus:ring-indigo-400"
        value={content}
        onChange={(e) => setContent(e.target.value)}
        placeholder="Homepage Content"
      />
      <button
        onClick={handleSave}
        className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-5 py-2 rounded-md transition"
      >
        Save Changes
      </button>
    </div>
  );
};

export default AdminHomepageEditor;
