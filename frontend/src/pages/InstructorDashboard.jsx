import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  UploadCloud,
  HelpCircle,
  MessageSquareReply,
  GraduationCap,
  FileQuestion,
  ListChecks // ✅ New icon for scores view
} from "lucide-react";

const InstructorDashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 p-8">
      <div className="max-w-5xl mx-auto bg-white p-8 rounded-xl shadow-lg">

        {/* 🔷 Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-blue-700 mb-3 text-center flex items-center justify-center gap-2"
        >
          <GraduationCap size={28} /> Instructor Dashboard
        </motion.h1>

        <p className="text-gray-600 mb-8 text-center">
          Manage your content, quizzes, and help students by replying to their questions.
        </p>

        {/* 🧩 Dashboard Options */}
        <div className="flex flex-wrap justify-center gap-6">

          {/* Upload Content */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-72 bg-indigo-100 p-6 rounded-lg border border-indigo-200 shadow hover:shadow-md transition-all"
          >
            <Link to="/instructor/upload" className="flex flex-col items-center">
              <UploadCloud className="w-10 h-10 text-indigo-600 mb-3" />
              <h3 className="font-semibold text-lg text-indigo-800 text-center">Upload Content</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">Add course videos and materials</p>
            </Link>
          </motion.div>

          {/* Manage Questions */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-72 bg-orange-100 p-6 rounded-lg border border-orange-200 shadow hover:shadow-md transition-all"
          >
            <Link to="/instructor/questions" className="flex flex-col items-center">
              <HelpCircle className="w-10 h-10 text-orange-600 mb-3" />
              <h3 className="font-semibold text-lg text-orange-800 text-center">Manage Quizzes</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">Edit quiz questions</p>
            </Link>
          </motion.div>

          {/* Forum Reply */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-72 bg-green-100 p-6 rounded-lg border border-green-200 shadow hover:shadow-md transition-all"
          >
            <Link to="/instructor/forum" className="flex flex-col items-center">
              <MessageSquareReply className="w-10 h-10 text-green-600 mb-3" />
              <h3 className="font-semibold text-lg text-green-800 text-center">Forum Replies</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">View and respond to student questions</p>
            </Link>
          </motion.div>

          {/* Admin Forum */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-72 bg-sky-100 p-6 rounded-lg border border-sky-200 shadow hover:shadow-md transition-all"
          >
            <Link to="/admin/forum" className="flex flex-col items-center">
              <MessageSquareReply className="w-10 h-10 text-sky-700 mb-3" />
              <h3 className="font-semibold text-lg text-sky-800 text-center">Admin Forum</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">Contact the system administrator</p>
            </Link>
          </motion.div>

          {/* Final Exam Questions */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-72 bg-purple-100 p-6 rounded-lg border border-purple-200 shadow hover:shadow-md transition-all"
          >
            <Link to="/instructor/final-exam" className="flex flex-col items-center">
              <FileQuestion className="w-10 h-10 text-purple-600 mb-3" />
              <h3 className="font-semibold text-lg text-purple-800 text-center">Final Exam Questions</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">Add or review final exam questions.</p>
            </Link>
          </motion.div>

          {/* ✅ Final Exam Scores View */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="w-72 bg-emerald-100 p-6 rounded-lg border border-emerald-200 shadow hover:shadow-md transition-all"
          >
            <Link to="/instructor/final-scores" className="flex flex-col items-center">
              <ListChecks className="w-10 h-10 text-emerald-700 mb-3" />
              <h3 className="font-semibold text-lg text-emerald-800 text-center">View Final Scores</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">See all student final exam results.</p>
            </Link>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default InstructorDashboard;
