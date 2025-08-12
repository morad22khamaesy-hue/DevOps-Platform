import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { CheckCircle } from "lucide-react";
import { motion } from "framer-motion";

const Success = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const role = localStorage.getItem("role");
      if (role === "student") {
        navigate("/student/dashboard");
      } else if (role === "instructor") {
        navigate("/instructor/dashboard");
      } else {
        navigate("/");
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-100 to-blue-100 px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="bg-white p-8 rounded-lg shadow-md text-center max-w-md w-full"
      >
        {/* 🎓 Logo or Platform Name */}
        <h1 className="text-2xl font-extrabold text-indigo-600 mb-2">DevOps Learning Platform</h1>

        {/* ✅ Animated Check Icon */}
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 10 }}
          className="flex justify-center mb-4"
        >
          <CheckCircle className="text-green-500" size={48} />
        </motion.div>

        {/* ✅ Success Message */}
        <h2 className="text-lg font-semibold text-gray-800 mb-1">Login Successful!</h2>
        <p className="text-gray-600">Redirecting to your dashboard...</p>
      </motion.div>
    </div>
  );
};

export default Success;
