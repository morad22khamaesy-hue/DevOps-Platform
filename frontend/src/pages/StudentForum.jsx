import Forum from "../components/Forum";
import { Link } from "react-router-dom";
import { MessageSquare } from "lucide-react"; // ✅ Line-style icon

const StudentForum = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-4xl mx-auto bg-white p-6 rounded-lg shadow-md">

        {/* 🔗 Breadcrumbs */}
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/student/dashboard" className="hover:underline text-blue-600">
            Dashboard
          </Link> / <span>Student Forum</span>
        </div>

        {/* 💬 Page Header with Line Icon */}
        <h1 className="text-2xl font-bold text-green-700 mb-2 flex items-center gap-2">
          <MessageSquare size={26} /> Student–Instructor Forum
        </h1>

        <p className="text-gray-600 mb-6">
          Have a question or need help? Post it here! Your instructor or other students might be wondering the same thing.
        </p>

        {/* 🧠 Forum Thread */}
        <div className="mt-6">
          <Forum />
        </div>
      </div>
    </div>
  );
};

export default StudentForum;
