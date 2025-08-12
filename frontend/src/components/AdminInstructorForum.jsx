import { useState, useEffect } from "react";
import axios from "axios";
import { MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const AdminInstructorForum = () => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const token = localStorage.getItem("access");
  const [currentUser, setCurrentUser] = useState(null);

  useEffect(() => {
    const fetchUserAndMessages = async () => {
      try {
        // Get current logged-in user
        const userRes = await axios.get("http://127.0.0.1:8000/api/user/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setCurrentUser(userRes.data);

        // Fetch all forum messages
        const res = await axios.get("http://127.0.0.1:8000/api/forum/thread/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        // Filter only messages between admin and instructor
        const relevantMessages = res.data.filter(
          (msg) =>
            (msg.sender_role === "instructor" && msg.instructor_role === "admin") ||
            (msg.sender_role === "admin" && msg.instructor_role === "instructor")
        );

        setMessages(relevantMessages);
      } catch (err) {
        toast.error("Failed to load messages.");
      }
    };

    fetchUserAndMessages();
  }, [token]);

  const handleSendMessage = async () => {
    if (!newMessage.trim()) return toast.error("Message cannot be empty");

    try {
      // Determine recipient role
      const targetRole = currentUser.role === "admin" ? "instructor" : "admin";

      // Get the ID of the target user
      const res = await axios.get(`http://127.0.0.1:8000/api/users/${targetRole}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const recipientId = res.data.id;

      // Send message
      await axios.post(
        "http://127.0.0.1:8000/api/forum/message/",
        {
          message: newMessage,
          instructor: recipientId,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setNewMessage("");
      window.location.reload();
    } catch (err) {
      toast.error("Failed to send message");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">
        {/* 🔗 Breadcrumbs */}
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/admin/dashboard" className="hover:underline text-blue-600">
            Dashboard
          </Link>{" "}
          / <span>Admin & Instructor Forum</span>
        </div>
        {/* 🔰 Page heading */}
        <h2 className="text-2xl font-bold text-green-700 mb-2 flex items-center gap-2">
          <MessageSquare size={26} /> Forum: Admin & Instructor
        </h2>
        <p className="text-gray-600 mb-6">
          View and send messages between admin and instructor.
        </p>

        {/* 💬 Message list */}
        <div className="space-y-4 mb-6">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`p-4 rounded-md border ${
                msg.sender_role === "admin"
                  ? "bg-blue-50 border-blue-200"
                  : "bg-green-50 border-green-200"
              }`}
            >
              <p className="text-sm font-semibold text-gray-700">
                {msg.sender_email}
                <span className="text-xs text-gray-500 ml-2">
                  {new Date(msg.created_at).toLocaleString()}
                </span>
              </p>
              <p className="mt-1 text-gray-800">{msg.message}</p>
            </div>
          ))}
        </div>

        {/* 📝 New message box */}
        <textarea
          rows={3}
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          className="w-full p-4 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-green-400"
          placeholder="Write your message..."
        />

        <button
          onClick={handleSendMessage}
          className="mt-3 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
        >
          Send
        </button>
      </div>
    </div>
  );
};

export default AdminInstructorForum;
