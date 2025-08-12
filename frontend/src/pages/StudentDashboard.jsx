import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import axios from "axios";
import {
  Video, Star, MessageCircle, Bot,
  GraduationCap, Gamepad2, FileCheck2
} from "lucide-react";

const StudentDashboard = () => {
  const token = localStorage.getItem("access");
  const navigate = useNavigate();

  const [canAccessFinalExam, setCanAccessFinalExam] = useState(false);
  const [finalExamTaken, setFinalExamTaken] = useState(false);
  const [checkingEligibility, setCheckingEligibility] = useState(true);

  useEffect(() => {
    const checkEligibility = async () => {
      try {
        // ✅ 1. Check quiz eligibility
        const quizRes = await axios.get("http://127.0.0.1:8000/api/student/quiz-eligibility/", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (quizRes.data.eligible) {
          setCanAccessFinalExam(true);

          // ✅ 2. Check final exam status
          const finalRes = await axios.get("http://127.0.0.1:8000/api/final-exam/questions/", {
            headers: { Authorization: `Bearer ${token}` },
          });

          if (finalRes.data.already_submitted) {
            setFinalExamTaken(true);
          }
        } else {
          setCanAccessFinalExam(false);
        }
      } catch (err) {
        console.error("Eligibility check error:", err);
        setCanAccessFinalExam(false);
      } finally {
        setCheckingEligibility(false);
      }
    };

    checkEligibility();
  }, []);

  const handleFinalExamClick = (e) => {
    e.preventDefault();

    if (checkingEligibility) {
      alert("⏳ Checking eligibility. Please wait...");
      return;
    }

    if (!canAccessFinalExam) {
      alert("❗ Please first do all the quizzes or your quiz result is not >=80%. Please retake according to eligibility.");
      return;
    }

    if (finalExamTaken) {
      alert("✅ You already attempted the final exam.");
      return;
    }

    navigate("/student/final-exam");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-100 via-blue-50 to-white p-8 overflow-y-auto">
      <div className="max-w-6xl mx-auto bg-white p-10 rounded-2xl shadow-2xl">

        {/* 🧭 Heading */}
        <motion.h1
          initial={{ opacity: 0, y: -30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="text-4xl font-extrabold text-purple-800 mb-2 text-center flex items-center justify-center gap-2"
        >
          <GraduationCap size={32} strokeWidth={2} /> Welcome, Student!
        </motion.h1>

        <p className="text-gray-600 mb-10 text-center text-lg">
          Choose a feature to get started on your learning journey.
        </p>

        {/* 📦 Cards */}
        <div className="flex flex-wrap justify-center gap-6">
          <Card
            icon={<Video className="w-10 h-10 text-blue-600 mb-3" />}
            title="Watch Courses"
            to="/student/courses"
            description="Access guided videos & downloadable content."
            bg="bg-blue-50"
            border="border-blue-200"
            textColor="text-blue-700"
          />

          <Card
            icon={<Star className="w-10 h-10 text-yellow-500 mb-3" />}
            title="Rate the Platform"
            to="/student/rate"
            description="Help us grow by sharing your feedback."
            bg="bg-yellow-50"
            border="border-yellow-200"
            textColor="text-yellow-700"
          />

          <Card
            icon={<MessageCircle className="w-10 h-10 text-green-600 mb-3" />}
            title="Join Forum"
            to="/student/forum"
            description="Ask questions or check instructor replies."
            bg="bg-green-50"
            border="border-green-200"
            textColor="text-green-700"
          />

          <Card
            icon={<Bot className="w-10 h-10 text-purple-600 mb-3" />}
            title="Chat with AI"
            to="/student/chat"
            description="Get instant answers from our assistant."
            bg="bg-purple-50"
            border="border-purple-200"
            textColor="text-purple-700"
          />

          <Card
            icon={<Gamepad2 className="w-10 h-10 text-red-600 mb-3" />}
            title="Play Quiz Game"
            to="/game"
            description="Test your skills in a fun interactive way."
            bg="bg-red-50"
            border="border-red-200"
            textColor="text-red-700"
          />

          {/* ✅ Final Exam */}
          <motion.div
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            className="w-72 bg-indigo-50 p-6 rounded-xl border border-indigo-200 hover:shadow-lg transition-all"
          >
            <div onClick={handleFinalExamClick} className="flex flex-col items-center cursor-pointer">
              <FileCheck2 className="w-10 h-10 text-indigo-600 mb-3" />
              <h3 className="font-semibold text-lg text-indigo-700 text-center">Final Exam</h3>
              <p className="text-sm text-gray-500 mt-1 text-center">
                Attempt the final exam to earn a certificate.
              </p>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// ✅ Reusable Card Component
const Card = ({ icon, title, to, description, bg, border, textColor }) => (
  <motion.div
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.97 }}
    className={`w-72 ${bg} p-6 rounded-xl border ${border} hover:shadow-lg transition-all`}
  >
    <Link to={to} className="flex flex-col items-center">
      {icon}
      <h3 className={`font-semibold text-lg text-center ${textColor}`}>{title}</h3>
      <p className="text-sm text-gray-500 mt-1 text-center">{description}</p>
    </Link>
  </motion.div>
);

export default StudentDashboard;
