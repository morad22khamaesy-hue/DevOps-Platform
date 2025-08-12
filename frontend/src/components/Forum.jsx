import { useState, useEffect } from "react";
import axios from "axios";
import { UserRoundCheck, MessagesSquare } from "lucide-react";

const Forum = ({ isInstructor = false }) => {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState("");
  const [instructorId, setInstructorId] = useState("");
  const [instructors, setInstructors] = useState([]);
  const [replyTexts, setReplyTexts] = useState({});
  const token = localStorage.getItem("access");

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/forum/thread/", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setMessages(res.data);
      } catch (err) {
        console.error("❌ Failed to load forum", err);
      }
    };

    const fetchInstructors = async () => {
      if (!isInstructor) {
        try {
          const res = await axios.get("http://127.0.0.1:8000/api/users/instructors/", {
            headers: { Authorization: `Bearer ${token}` },
          });
          setInstructors(res.data);
        } catch (err) {
          console.error("❌ Failed to load instructors", err);
        }
      }
    };

    fetchMessages();
    fetchInstructors();
  }, [isInstructor, token]);

  const handleSubmitMessage = async () => {
    if (!instructorId || !newMessage.trim()) {
      alert("Please select an instructor and enter a message.");
      return;
    }

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/forum/message/",
        {
          message: newMessage,
          instructor: instructorId,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewMessage("");
      setInstructorId("");
      window.location.reload();
    } catch (err) {
      console.error("❌ Failed to submit message", err);
    }
  };

  const handleReply = async (originalMessage) => {
    const replyText = replyTexts[originalMessage.id];
    if (!replyText?.trim()) return alert("Reply cannot be empty.");

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/forum/message/",
        {
          message: replyText,
          instructor: originalMessage.instructor,
          reply_to: originalMessage.id,
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setReplyTexts((prev) => ({ ...prev, [originalMessage.id]: "" }));
      window.location.reload();
    } catch (err) {
      console.error("❌ Failed to reply", err);
    }
  };

  const questions = messages.filter((msg) => !msg.reply_to);
  const answers = messages.filter((msg) => msg.reply_to);

  return (
    <div>
      {!isInstructor && (
        <div className="mb-6">
          <label className="block mb-2 text-sm font-medium text-gray-700 flex items-center gap-2">
            <UserRoundCheck size={18} /> Select Instructor:
          </label>
          <select
            value={instructorId}
            onChange={(e) => setInstructorId(e.target.value)}
            className="w-full p-3 border border-gray-300 rounded-md mb-4 focus:ring-2 focus:ring-blue-400"
          >
            <option value="">-- Choose Instructor --</option>
            {instructors.map((inst) => (
              <option key={inst.id} value={inst.id}>
                {inst.first_name} {inst.last_name}
              </option>
            ))}
          </select>

          <textarea
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Ask a question..."
            className="w-full p-4 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-blue-400"
            rows={3}
          />

          <button
            onClick={handleSubmitMessage}
            className="mt-3 bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition"
          >
            Submit Question
          </button>
        </div>
      )}

      <div className="mt-8">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2 text-gray-800">
          <MessagesSquare size={20} /> Thread
        </h3>

        {questions.map((question) => (
          <div key={question.id} className="bg-gray-50 border border-gray-300 rounded-md p-4 mb-6 shadow-sm">
            <p className="text-sm text-gray-700 font-medium">
              {question.sender_email}
              <span className="text-xs text-gray-400 ml-2">
                {new Date(question.created_at).toLocaleString()}
              </span>
            </p>
            <p className="mt-2 text-gray-800">{question.message}</p>

            {isInstructor && (
              <div className="mt-4">
                <textarea
                  value={replyTexts[question.id] || ""}
                  onChange={(e) =>
                    setReplyTexts((prev) => ({ ...prev, [question.id]: e.target.value }))
                  }
                  placeholder="Write a reply..."
                  className="w-full p-3 border border-gray-300 rounded-md resize-none focus:ring-2 focus:ring-green-400"
                  rows={2}
                />
                <button
                  onClick={() => handleReply(question)}
                  className="mt-2 bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition"
                >
                  Reply
                </button>
              </div>
            )}

            {/* תשובות מוצגות מתחת לשאלה */}
            {answers
              .filter((ans) => ans.reply_to === question.id)
              .map((ans) => (
                <div key={ans.id} className="ml-4 mt-4 p-3 bg-green-50 border border-green-200 rounded-md">
                  <p className="text-sm text-green-700 font-medium">
                    {ans.sender_email}
                    <span className="text-xs text-gray-400 ml-2">
                      {new Date(ans.created_at).toLocaleString()}
                    </span>
                  </p>
                  <p className="mt-1 text-green-800">{ans.message}</p>
                </div>
              ))}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Forum;
