import { useState } from "react";
import axios from "axios";
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { LogIn } from 'lucide-react';
import { useNavigate } from "react-router-dom";

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({ email: "", password: "" });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login/", formData);
      localStorage.setItem("access", res.data.access);
      localStorage.setItem("refresh", res.data.refresh);

      const userRes = await axios.get("http://127.0.0.1:8000/api/user/", {
        headers: { Authorization: `Bearer ${res.data.access}` },
      });

      const userRole = userRes.data.role;
      localStorage.setItem("role", userRole);

      toast.success("Logged in successfully! ✅");

      // ניתוב לפי תפקיד
      if (userRole === "admin") {
        navigate("/admin/dashboard");
      } else if (userRole === "instructor") {
        navigate("/instructor/dashboard");
      } else {
        navigate("/student/dashboard");
      }

    } catch (err) {
      toast.error("Login failed. Check your email or password.");
    }
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-6 text-center flex justify-center items-center gap-2 text-gray-800">
        <LogIn size={24} /> Login
      </h2>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="email"
            name="email"
            placeholder="Email"
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            value={formData.email}
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            className="w-full p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
            onChange={handleChange}
            value={formData.password}
          />
          <button
            type="submit"
            className="w-full bg-primaryGreen hover:bg-green-600 text-white font-semibold py-2 px-4 rounded-md transition-all"
          >
            Login
          </button>

          <p className="mt-4 text-center text-sm">
            New here?{" "}
            <a href="/register" className="text-blue-600 font-semibold hover:underline">
              Register
            </a>
          </p>
        </form>
      </motion.div>
    </div>
  );
};

export default Login;
