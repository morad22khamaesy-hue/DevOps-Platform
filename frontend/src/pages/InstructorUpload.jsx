import { useState, useEffect } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { UploadCloud, BookOpen, Video, FileText, Trash2, Edit } from "lucide-react";

const InstructorUpload = () => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [presentationFile, setPresentationFile] = useState(null);
  const [summaryFile, setSummaryFile] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(false);
  const [editingTopicId, setEditingTopicId] = useState(null);
  const token = localStorage.getItem("access");

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/topics/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setTopics(res.data);
      } catch (err) {
        console.error("❌ Failed to fetch topics:", err);
      }
    };

    fetchTopics();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const formData = new FormData();
    formData.append("title", title);
    formData.append("description", description);
    formData.append("video_url", videoUrl);
    if (presentationFile) formData.append("presentation_file", presentationFile);
    if (summaryFile) formData.append("summary_file", summaryFile);

    try {
      let res;
      if (editingTopicId) {
        res = await axios.put(`http://127.0.0.1:8000/api/topic/update/${editingTopicId}/`, formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      } else {
        res = await axios.post("http://127.0.0.1:8000/api/topics/", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        });
      }

      alert("✅ Topic saved successfully!");
      setEditingTopicId(null);
      setTitle("");
      setDescription("");
      setVideoUrl("");
      setPresentationFile(null);
      setSummaryFile(null);
      window.location.reload();
    } catch (err) {
      console.error("Upload Failed:", err);
      alert("❌ Upload failed. Please check your input.");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this topic?")) return;

    try {
      await axios.delete(`http://127.0.0.1:8000/api/topic/delete/${id}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setTopics((prev) => prev.filter((topic) => topic.id !== id));
      alert("🗑️ Topic deleted.");
    } catch (err) {
      console.error("Delete error:", err);
      alert("❌ Failed to delete.");
    }
  };

  const handleEdit = (topic) => {
    setEditingTopicId(topic.id);
    setTitle(topic.title);
    setDescription(topic.description);
    setVideoUrl(topic.video_url || "");
    setPresentationFile(null);
    setSummaryFile(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg">

        {/* Breadcrumb */}
        <div className="text-sm text-gray-500 mb-6">
          <Link to="/instructor/dashboard" className="text-blue-600 hover:underline">
            Dashboard
          </Link>{" "}
          / Upload Content
        </div>

        {/* Upload Section */}
        <h2 className="text-2xl font-bold text-indigo-700 mb-2 flex items-center gap-2">
          <UploadCloud size={24} /> {editingTopicId ? "Edit Topic" : "Upload New Topic"}
        </h2>
        <p className="text-gray-600 mb-6">
          Provide students with quality material including videos, presentations, and summaries.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5 border-b border-gray-200 pb-8 mb-8">
          <div>
            <label className="block font-medium text-gray-700 mb-1">Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">Description</label>
            <textarea
              rows="3"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              className="w-full p-3 border rounded-lg resize-none focus:ring-2 focus:ring-indigo-500"
            ></textarea>
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">YouTube Video URL</label>
            <input
              type="url"
              value={videoUrl}
              onChange={(e) => setVideoUrl(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">Presentation File (.pptx, .pdf)</label>
            <input
              type="file"
              accept=".pptx,.pdf"
              onChange={(e) => setPresentationFile(e.target.files[0])}
              className="w-full"
            />
          </div>

          <div>
            <label className="block font-medium text-gray-700 mb-1">Summary File (.txt, .pdf)</label>
            <input
              type="file"
              accept=".txt,.pdf"
              onChange={(e) => setSummaryFile(e.target.files[0])}
              className="w-full"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="bg-indigo-600 text-white px-6 py-2 rounded-md hover:bg-indigo-700 transition"
          >
            {loading
              ? editingTopicId
                ? "Updating..."
                : "Uploading..."
              : editingTopicId
              ? "Update Topic"
              : "Upload Topic"}
          </button>
        </form>

        {/* Uploaded Topics Section */}
        <h3 className="text-xl font-semibold text-gray-800 mb-4">Uploaded Topics</h3>
        <ul className="space-y-4">
          {topics.map((topic) => (
            <li key={topic.id} className="bg-gray-50 p-4 rounded-lg border shadow-sm">
              <div className="mb-2">
                <h4 className="text-lg font-bold text-indigo-700">{topic.title}</h4>
                <p className="text-sm text-gray-600 mb-2">{topic.description}</p>

                {topic.video_url && (
                  <p className="text-sm text-blue-600">
                    <Video size={16} className="inline mr-1" />
                    <a href={topic.video_url} target="_blank" rel="noopener noreferrer">
                      Watch Video
                    </a>
                  </p>
                )}

                {topic.presentation_file && (
                  <p className="text-sm text-blue-600">
                    <FileText size={16} className="inline mr-1" />
                    <a href={topic.presentation_file} target="_blank" rel="noopener noreferrer">
                      Topic Presentation
                    </a>
                  </p>
                )}

                {topic.summary_file && (
                  <p className="text-sm text-blue-600">
                    <FileText size={16} className="inline mr-1" />
                    <a href={topic.summary_file} target="_blank" rel="noopener noreferrer">
                      Topic Summary
                    </a>
                  </p>
                )}
              </div>

              <div className="flex gap-4 mt-3">
                <button
                  onClick={() => handleEdit(topic)}
                  className="text-blue-600 hover:underline flex items-center gap-1"
                >
                  <Edit size={16} /> Edit
                </button>
                <button
                  onClick={() => handleDelete(topic.id)}
                  className="text-red-600 hover:underline flex items-center gap-1"
                >
                  <Trash2 size={16} /> Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default InstructorUpload;
