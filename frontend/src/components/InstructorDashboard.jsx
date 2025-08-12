import { useEffect, useState } from "react";
import axios from "axios";

const InstructorDashboard = () => {
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    video_url: "",
  });
  const [topics, setTopics] = useState([]);
  const [message, setMessage] = useState("");

  const accessToken = localStorage.getItem("access");

  // 🧠 Fetch existing topics
  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/topics/", {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });
        setTopics(res.data);
      } catch (err) {
        console.log("Error fetching topics");
      }
    };
    fetchTopics();
  }, [message]);

  // 📤 Submit new topic
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await axios.post("http://127.0.0.1:8000/api/topic/create/", formData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setMessage("✅ Topic created successfully!");
      setFormData({ title: "", description: "", video_url: "" });
    } catch (err) {
      setMessage("❌ Failed to create topic.");
    }
  };

  // 🗑️ Delete topic
  const deleteTopic = async (id) => {
    try {
      await axios.delete(`http://127.0.0.1:8000/api/topic/delete/${id}/`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });
      setMessage("🗑️ Topic deleted.");
    } catch (err) {
      setMessage("❌ Failed to delete topic.");
    }
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
     

      <div className="bg-white p-6 rounded shadow mb-10">
        <h3 className="text-xl font-semibold mb-4">➕ Add New Topic</h3>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="text"
            name="title"
            placeholder="Topic Title"
            className="w-full p-2 border rounded"
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
          />
          <textarea
            name="description"
            placeholder="Description"
            className="w-full p-2 border rounded"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          />
          <input
            type="text"
            name="video_url"
            placeholder="Video URL (YouTube)"
            className="w-full p-2 border rounded"
            value={formData.video_url}
            onChange={(e) => setFormData({ ...formData, video_url: e.target.value })}
          />
          <button type="submit" className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
            Add Topic
          </button>
        </form>
        {message && <p className="mt-4 text-center">{message}</p>}
      </div>

      <div className="bg-white p-6 rounded shadow">
        <h3 className="text-xl font-semibold mb-4">📋 Existing Topics</h3>
        {topics.length === 0 ? (
          <p>No topics added yet.</p>
        ) : (
          <ul className="space-y-4">
            {topics.map((topic) => (
              <li key={topic.id} className="border p-4 rounded flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-lg">{topic.title}</h4>
                  <p className="text-sm text-gray-600">{topic.description}</p>
                  <a className="text-blue-500 text-sm" href={topic.video_url} target="_blank">Watch Video</a>
                </div>
                <button
                  onClick={() => deleteTopic(topic.id)}
                  className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                >
                  Delete
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};

export default InstructorDashboard;
