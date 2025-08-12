import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate } from "react-router-dom";

// 🔓 Public Pages
import Home from "./pages/Home";
import RegisterPage from "./pages/RegisterPage";
import LoginPage from "./pages/LoginPage";
import Success from "./pages/Success";

// 🧑‍🎓 Student Pages
import StudentDashboard from "./pages/StudentDashboard";
import StudentCourses from "./pages/StudentCourses";
import StudentRate from "./pages/StudentRate";
import StudentForum from "./pages/StudentForum";
import StudentQuiz from "./pages/StudentQuiz";
import PreviousAttempts from "./pages/PreviousAttempts";
import StudentChat from "./pages/StudentChat";
import ShootingQuizGame from "./pages/ShootingQuizGame";
import StudentFinalExam from "./pages/StudentFinalExam";

// 👩‍🏫 Instructor Pages
import InstructorDashboard from "./pages/InstructorDashboard";
import InstructorUpload from "./pages/InstructorUpload";
import InstructorQuestions from "./pages/InstructorQuestions";
import InstructorForum from "./pages/InstructorForum";
import InstructorQuizResults from "./components/InstructorQuizResults";
import InstructorFinalExam from "./pages/InstructorFinalExam";
import InstructorFinalExamResults from "./pages/InstructorFinalExamResults";
import InstructorFinalScores from "./pages/InstructorFinalExamResults";

// 👮 Admin Pages
import AdminHomepageEditor from "./pages/AdminHomepageEditor";
import AdminDashboard from "./pages/AdminDashboard";
import AdminInstructorForum from "./components/AdminInstructorForum";
import AdminUserTable from "./pages/AdminUserTable"; 
import AdminManageUsers from "./pages/AdminManageUsers";


// 🧭 Navigation
import Navbar from "./components/Navbar";

function App() {
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);
  const isLoggedIn = !!localStorage.getItem("access");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUserRole = async () => {
      const token = localStorage.getItem("access");
      if (token) {
        try {
          const res = await fetch("http://127.0.0.1:8000/api/user/", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          const data = await res.json();
          setRole(data.role);
        } catch (error) {
          console.error("Failed to fetch role");
          setRole(null);
        }
      }
      setLoading(false);
    };

    fetchUserRole();
  }, [isLoggedIn]);

  if (isLoggedIn && loading) {
    return (
      <div className="flex items-center justify-center h-screen text-xl text-gray-600">
        Loading...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />

      <Routes>
        {/* 🌐 Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/success" element={<Success />} />

        {/* 🧑‍🎓 Student Routes */}
        {isLoggedIn && role === "student" && (
          <>
            <Route path="/student/dashboard" element={<StudentDashboard />} />
            <Route path="/student/courses" element={<StudentCourses />} />
            <Route path="/student/rate" element={<StudentRate />} />
            <Route path="/student/forum" element={<StudentForum />} />
            <Route path="/forum" element={<StudentForum />} />
            <Route path="/quiz/:topicId" element={<StudentQuiz />} />
            <Route path="/quiz/:topicId/attempts" element={<PreviousAttempts />} />
            <Route path="/student/chat" element={<StudentChat />} />
            <Route path="/game" element={<ShootingQuizGame topicId={1} />} />
            <Route path="/student/final-exam" element={<StudentFinalExam />} />
            <Route path="*" element={<Navigate to="/student/dashboard" />} />
          </>
        )}

        {/* 👩‍🏫 Instructor Routes */}
        {isLoggedIn && role === "instructor" && (
          <>
            <Route path="/instructor/dashboard" element={<InstructorDashboard />} />
            <Route path="/instructor/upload" element={<InstructorUpload />} />
            <Route path="/instructor/questions" element={<InstructorQuestions />} />
            <Route path="/instructor/quiz-results/:topicId" element={<InstructorQuizResults />} />
            <Route path="/instructor/forum" element={<InstructorForum />} />
            <Route path="/forum" element={<InstructorForum />} />
            <Route path="/instructor/final-exam" element={<InstructorFinalExam />} />
            <Route path="/instructor/final-exam-results" element={<InstructorFinalExamResults />} />
            <Route path="/instructor/final-scores" element={<InstructorFinalScores />} />
            <Route path="*" element={<Navigate to="/instructor/dashboard" />} />
          </>
        )}

        {/* 👮 Admin Routes */}
        {isLoggedIn && role === "admin" && (
          <>
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/homepage" element={<AdminHomepageEditor />} />
            <Route path="/admin/users" element={<AdminUserTable />} /> {/* ✅ ADDED */}
            <Route path="*" element={<Navigate to="/admin/dashboard" />} />
            <Route path="/admin/manage-users" element={<AdminManageUsers />} />
          </>
        )}

        {/* 🔁 Shared Forum Route */}
        {isLoggedIn && (role === "admin" || role === "instructor") && (
          <Route path="/admin/forum" element={<AdminInstructorForum />} />
        )}

        {/* 🚦 Default redirect after login */}
        {isLoggedIn && role && (
          <Route
            path="/"
            element={
              role === "student" ? (
                <Navigate to="/student/dashboard" />
              ) : role === "instructor" ? (
                <Navigate to="/instructor/dashboard" />
              ) : (
                <Navigate to="/admin/dashboard" />
              )
            }
          />
        )}
      </Routes>
    </div>
  );
}

export default App;
