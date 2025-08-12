import Forum from "../components/Forum";
import { Link } from "react-router-dom";
import { MessageCircleReply } from "lucide-react"; // ✅ Line icon

const InstructorForum = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">

        {/* 🔗 Breadcrumbs */}
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/instructor/dashboard" className="hover:underline text-blue-600">
            Dashboard
          </Link>{" "}
          / <span>Forum Replies</span>
        </div>

        {/* 💬 Page Header */}
        <h1 className="text-2xl font-bold text-green-700 mb-2 flex items-center gap-2">
          <MessageCircleReply size={26} /> Student Forum – Instructor View
        </h1>

        <p className="text-gray-600 mb-6">
          Respond to student questions to help clarify concepts or guide them. You cannot post new questions here.
        </p>

        {/* 📥 Forum thread */}
        <Forum isInstructor={true} />
      </div>
    </div>
  );
};

export default InstructorForum;
