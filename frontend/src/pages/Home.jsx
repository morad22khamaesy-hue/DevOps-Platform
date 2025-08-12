import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { PlayCircle, BookOpen, Users } from "lucide-react";
import { Link } from "react-router-dom";
import RatingDisplay from "../components/RatingDisplay";
import axios from "axios"; // ✅ Added axios import

const Home = () => {
  const [homepageData, setHomepageData] = useState({ title: "Loading...", content: "" });

  useEffect(() => {
    const fetchHomepage = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/homepage/");
        setHomepageData({
          title: res.data.title,
          content: res.data.content,
        });
      } catch (err) {
        console.error("Failed to load homepage content", err);
        setHomepageData({
          title: "DevOps Learning Platform",
          content: "Master DevOps with expert videos, quizzes, and tools.",
        });
      }
    };

    fetchHomepage();
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
      className="bg-white min-h-screen"
    >
      {/* Hero Section */}
      <div className="text-center py-24 px-4 bg-gradient-to-r from-indigo-900 to-blue-700 text-white">
        <h1 className="text-4xl md:text-5xl font-bold mb-4">{homepageData.title}</h1>
        <p className="text-lg md:text-xl max-w-2xl mx-auto text-blue-100">
          {homepageData.content}
        </p>
        <div className="mt-6 space-x-4">
          <Link
            to="/register"
            className="bg-white text-blue-700 font-semibold px-6 py-2 rounded-md shadow hover:bg-gray-100 transition"
          >
            Get Started
          </Link>
          <Link
            to="/login"
            className="bg-blue-600 text-white px-6 py-2 rounded-md shadow hover:bg-blue-700 transition"
          >
            Login
          </Link>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 px-6 max-w-6xl mx-auto grid md:grid-cols-3 gap-10 text-center">
        <div>
          <PlayCircle size={40} className="mx-auto text-indigo-600" />
          <h3 className="text-xl font-semibold mt-4 text-gray-700">Watch Lectures</h3>
          <p className="text-gray-500 mt-2">
            Access guided DevOps video lessons by top instructors at your pace.
          </p>
        </div>
        <div>
          <BookOpen size={40} className="mx-auto text-blue-600" />
          <h3 className="text-xl font-semibold mt-4 text-gray-700">Take Exams</h3>
          <p className="text-gray-500 mt-2">
            Pass quizzes to unlock the next topic. Get 4 out of 5 correct to move ahead.
          </p>
        </div>
        <div>
          <Users size={40} className="mx-auto text-emerald-600" />
          <h3 className="text-xl font-semibold mt-4 text-gray-700">Join Forums</h3>
          <p className="text-gray-500 mt-2">
            Engage in discussions with instructors and fellow learners. Ask and answer!
          </p>
        </div>
      </div>

      {/* How It Works */}
      <div className="bg-gray-100 py-14 px-6 text-center">
        <h2 className="text-3xl font-bold mb-8 text-gray-800">How It Works</h2>
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto text-left">
          <div className="bg-white p-6 rounded shadow">
            <h4 className="font-semibold mb-2 text-blue-700">1. Create Account</h4>
            <p className="text-gray-600">
              Choose your role — Student, Instructor, or Admin — and get started in seconds.
            </p>
          </div>
          <div className="bg-white p-6 rounded shadow">
            <h4 className="font-semibold mb-2 text-blue-700">2. Learn & Watch</h4>
            <p className="text-gray-600">
              Watch engaging DevOps training videos tailored for your level and goals.
            </p>
          </div>
          <div className="bg-white p-6 rounded shadow">
            <h4 className="font-semibold mb-2 text-blue-700">3. Pass the Quiz</h4>
            <p className="text-gray-600">
              Each topic is locked until you pass a timed quiz. 4 correct answers unlocks the next.
            </p>
          </div>
        </div>
      </div>

      <RatingDisplay />

      {/* Footer */}
      <footer className="bg-slate-900 text-gray-400 text-sm text-center py-6">
        © {new Date().getFullYear()} DevOps Learning Platform. Built with ❤️ using Django + React.
      </footer>
    </motion.div>
  );
};

export default Home;
