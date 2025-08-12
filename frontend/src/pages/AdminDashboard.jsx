import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Users,
  FileEdit,
  MessageSquareReply,
  Settings,
  BadgeCheck,
} from "lucide-react";

const AdminDashboard = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-blue-100 p-12">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-xl shadow-lg">

        {/* 🔷 Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-3xl font-bold text-purple-700 mb-3 text-center flex items-center justify-center gap-2"
        >
          <Settings size={28} /> Admin Dashboard
        </motion.h1>

        <p className="text-gray-600 mb-8 text-center">
          Manage users, homepage content and system reports.
        </p>

        {/* 🧩 Dashboard Options */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Manage Users */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="bg-blue-100 py-8 px-3 rounded-lg shadow hover:shadow-md transition-all"
          >
            <Link to="/admin/manage-users" className="flex flex-col items-center">
              <Users className="w-10 h-10 text-blue-600 mb-3" />
              <h3 className="font-semibold text-lg text-blue-800 text-center">Manage Users</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">Add, remove or edit users</p>
            </Link>
          </motion.div>

          {/* Homepage Editor */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="bg-orange-100 py-8 px-3 rounded-lg shadow hover:shadow-md transition-all"
          >
            <Link to="/admin/homepage" className="flex flex-col items-center">
              <FileEdit className="w-10 h-10 text-orange-600 mb-3" />
              <h3 className="font-semibold text-lg text-orange-800 text-center">Homepage Editor</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">Edit homepage content</p>
            </Link>
          </motion.div>

          {/* Forum Reply */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="bg-green-100 p-6 rounded-lg shadow hover:shadow-md transition-all"
          >
            <Link to="/admin/forum" className="flex flex-col items-center">
              <MessageSquareReply className="w-10 h-10 text-green-600 mb-3" />
              <h3 className="font-semibold text-lg text-green-800 text-center">Forum Replies</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">View and respond to Instructor questions</p>
            </Link>
          </motion.div>

          {/* User Certificates */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.98 }}
            className="bg-purple-100 p-6 rounded-lg shadow hover:shadow-md transition-all"
          >
            <Link to="/admin/users" className="flex flex-col items-center">
              <BadgeCheck className="w-10 h-10 text-purple-700 mb-3" />
              <h3 className="font-semibold text-lg text-purple-800 text-center">User Certificates</h3>
              <p className="text-sm text-gray-600 mt-1 text-center">
                Issue completion certificates to students
              </p>
            </Link>
          </motion.div>

        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
