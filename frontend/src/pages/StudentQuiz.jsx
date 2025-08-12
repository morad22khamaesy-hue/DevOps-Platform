import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import { FileText, ShieldX, CheckCircle } from "lucide-react";

const StudentQuiz = () => {
  const { topicId } = useParams();
  const token = localStorage.getItem("access");
  const navigate = useNavigate();

  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(null);
  const [attempts, setAttempts] = useState([]);
  const [showQuiz, setShowQuiz] = useState(false);
  const [blockedMsg, setBlockedMsg] = useState("");
  const [timeLeft, setTimeLeft] = useState(null);

  // בוחר עד 5 שאלות רנדומליות
  const getRandomQuestions = (questions) => {
    if (questions.length <= 5) return questions;
    const shuffled = [...questions].sort(() => 0.5 - Math.random());
    return shuffled.slice(0, 5);
  };

  useEffect(() => {
    const init = async () => {
      try {
        const attemptRes = await axios.get(
          `http://127.0.0.1:8000/api/quiz-attempts/${topicId}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const attemptsData = attemptRes.data;
        setAttempts(attemptsData);

        const bestScore = Math.max(...attemptsData.map(a => (a.score / a.total) * 100), 0);
        const hasRetake = attemptsData.some(a => a.marked_for_retake);

        if (bestScore >= 80 && !hasRetake) {
          setBlockedMsg("You’ve passed this quiz (Score ≥ 80). No further attempts allowed.");
          return;
        }

        if (attemptsData.length >= 2 && !hasRetake) {
          setBlockedMsg("You’ve already attempted this quiz twice with a score less than 80.");
          return;
        }

        const questionRes = await axios.get(
          `http://127.0.0.1:8000/api/quiz/${topicId}/`,
          { headers: { Authorization: `Bearer ${token}` } }
        );

        const randomFive = getRandomQuestions(questionRes.data);
        setQuestions(randomFive);
        setShowQuiz(true);
        setTimeLeft(5 * 60);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    init();
  }, [topicId, token, navigate]);

  useEffect(() => {
    if (!timeLeft || submitted) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSubmit(new Event("submit"));
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, submitted]);

  const handleChange = (questionId, selectedOption) => {
    setAnswers((prev) => ({ ...prev, [questionId]: selectedOption }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitted) return;

    let score = 0;
    questions.forEach((q) => {
      if (answers[q.id] === q.correct_option) {
        score += 1;
      }
    });

    setScore(score);
    setSubmitted(true);

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/quiz-result/",
        { topic: topicId, score, total: questions.length },
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error("Error submitting quiz result:", err);
    }
  };

  const handleRetake = async () => {
    try {
      const res = await axios.get(
        `http://127.0.0.1:8000/api/quiz/${topicId}/`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      const randomFive = getRandomQuestions(res.data);
      setQuestions(randomFive);
      setAnswers({});
      setSubmitted(false);
      setBlockedMsg("");
      setShowQuiz(true);
      setTimeLeft(5 * 60);
    } catch (err) {
      console.error("Error loading quiz questions:", err);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen text-lg text-gray-600">
        Loading quiz...
      </div>
    );
  }

  if (blockedMsg && !showQuiz) {
    return (
      <div className="flex justify-center items-center h-screen text-center px-4">
        <div className="bg-white p-6 rounded shadow max-w-xl w-full">
          <h2 className="text-2xl font-bold text-red-600 mb-2 flex items-center justify-center gap-2">
            <ShieldX size={22} /> Quiz Access Denied
          </h2>
          <p className="text-gray-700 mb-4">{blockedMsg}</p>
          {attempts.some(a => a.marked_for_retake) && (
            <button
              onClick={handleRetake}
              className="bg-yellow-500 text-white px-4 py-2 rounded hover:bg-yellow-600 mr-2"
            >
              Retake Quiz
            </button>
          )}
          <button
            onClick={() => navigate("/student/courses")}
            className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  if (!loading && questions.length === 0) {
    return (
      <div className="flex justify-center items-center h-screen text-center px-4">
        <div className="bg-white p-6 rounded shadow max-w-xl w-full">
          <h2 className="text-2xl font-bold text-indigo-600 mb-2 flex items-center justify-center gap-2">
            <FileText size={22} /> Quiz
          </h2>
          <p className="text-gray-700">There are currently no quiz questions available for this topic.</p>
          <button
            onClick={() => navigate("/student/courses")}
            className="mt-4 bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
          >
            Back to Courses
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-3xl mx-auto bg-white p-6 rounded shadow-md">
        <div className="mb-4 text-sm text-gray-600">
          <Link to="/student/dashboard" className="text-blue-600 hover:underline">Dashboard</Link> &gt;{" "}
          <Link to="/student/courses" className="text-blue-600 hover:underline">Courses</Link> &gt;{" "}
          <span className="text-gray-800 font-semibold">Quiz</span>
        </div>

        <h1 className="text-3xl font-bold mb-4 text-indigo-700 text-center flex items-center justify-center gap-2">
          <FileText size={26} /> Quiz
        </h1>

        {!submitted && timeLeft !== null && (
          <div className="text-right mb-4 text-green-600 font-semibold text-lg">
            Time Remaining: {Math.floor(timeLeft / 60)}:{(timeLeft % 60).toString().padStart(2, '0')}
          </div>
        )}

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-6">
            {questions.map((q, index) => (
              <div key={q.id} className="border p-5 rounded-md bg-white shadow">
                <p className="font-semibold mb-3 text-gray-800 text-lg">
                  {index + 1}. {q.question_text}
                </p>
                {["a", "b", "c", "d"].map((opt) => (
                  <label
                    key={opt}
                    className="block mb-2 text-gray-700 text-base hover:bg-gray-50 p-2 rounded"
                  >
                    <input
                      type="radio"
                      name={`question-${q.id}`}
                      value={opt.toUpperCase()}
                      checked={answers[q.id] === opt.toUpperCase()}
                      onChange={() => handleChange(q.id, opt.toUpperCase())}
                      className="mr-2"
                    />
                    {q[`option_${opt}`]}
                  </label>
                ))}
              </div>
            ))}

            <div className="text-center pt-4">
              <button
                type="submit"
                className="bg-green-600 text-white px-6 py-2 rounded-md hover:bg-green-700 transition duration-150"
              >
                Submit Quiz
              </button>
            </div>
          </form>
        ) : (
          <div className="text-center">
            <h2 className="text-xl font-bold text-green-700 mb-3 flex justify-center items-center gap-2">
              <CheckCircle size={22} /> Quiz Submitted!
            </h2>
            <p className="text-gray-700 mb-4">
              You scored <strong>{score}</strong> out of <strong>{questions.length}</strong>
            </p>
            <button
              onClick={() => navigate("/student/courses")}
              className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700"
            >
              Back to Courses
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentQuiz;
