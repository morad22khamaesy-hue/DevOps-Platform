import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import jsPDF from "jspdf";
import { CheckCircle, XCircle, Clock, GraduationCap } from "lucide-react";

const StudentFinalExam = () => {
  const [questions, setQuestions] = useState([]);
  const [answers, setAnswers] = useState({});
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [total, setTotal] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(1200);
  const [isRetakeAllowed, setIsRetakeAllowed] = useState(false);
  const [studentName, setStudentName] = useState("");
  const token = localStorage.getItem("access");

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/final-exam/questions/", {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (res.data.already_submitted) {
          setSubmitted(true);
          setScore(res.data.score);
          setTotal(res.data.total);
          setIsRetakeAllowed(res.data.allow_retake || false);
        } else {
          setQuestions(res.data.questions);
        }

        const userRes = await axios.get("http://127.0.0.1:8000/api/profile/", {
          headers: { Authorization: `Bearer ${token}` }
        });
        const { first_name, last_name } = userRes.data;
        setStudentName(`${first_name} ${last_name}`);
      } catch (err) {
        setError("An unexpected error occurred. Please try again later.");
      }
    };

    fetchQuestions();
  }, [token]);

  useEffect(() => {
    if (submitted || error || secondsLeft <= 0) return;

    const timer = setInterval(() => {
      setSecondsLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [secondsLeft, submitted, error]);

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60);
    const secsLeft = secs % 60;
    return `${String(mins).padStart(2, '0')}:${String(secsLeft).padStart(2, '0')}`;
  };

  const handleChange = (questionId, selectedOption) => {
    setAnswers({ ...answers, [questionId]: selectedOption });
  };

  const handleSubmit = async () => {
    const calculatedScore = questions.reduce((total, q) => {
      return total + (answers[q.id] === q.correct_option ? 1 : 0);
    }, 0);

    try {
      await axios.post(
        "http://127.0.0.1:8000/api/final-exam/submit/",
        { score: calculatedScore, total: questions.length },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setScore(calculatedScore);
      setTotal(questions.length);
      setSubmitted(true);
    } catch (err) {
      alert("You may have already submitted the final exam.");
    }
  };

  useEffect(() => {
    if (secondsLeft === 0 && !submitted && !error) {
      handleSubmit();
    }
  }, [secondsLeft]);

  const generateCertificate = () => {
    const doc = new jsPDF();
    const today = new Date().toLocaleDateString();

    doc.setFontSize(22);
    doc.text("Certificate of Completion", 20, 30);

    doc.setFontSize(16);
    doc.text(`Awarded to: ${studentName}`, 20, 50);

    doc.setFontSize(14);
    doc.text(`For successfully completing the Final Exam.`, 20, 65);
    doc.text(`Date of Completion: ${today}`, 20, 80);
    doc.text(`Score: ${score} / ${total || questions.length}`, 20, 95);

    doc.save("certificate.pdf");
  };

  const handleStartRetake = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/final-exam/questions/?retake=true", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setQuestions(res.data.questions);
      setAnswers({});
      setSubmitted(false);
      setScore(0);
      setTotal(0);
      setIsRetakeAllowed(false);
      setSecondsLeft(1200);
    } catch {
      alert("Unable to fetch retake questions.");
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-white flex items-center justify-center p-6">
      <div className="bg-white p-8 rounded-2xl shadow-xl w-full max-w-3xl relative">
        <div className="text-sm text-gray-500 mb-4">
          <Link to="/student/dashboard" className="text-blue-600 hover:underline">
            Dashboard
          </Link>{" "}
          / Final Exam
        </div>

        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-purple-700">Final Exam</h2>
          {!submitted && !error && (
            <div className="flex items-center gap-2 text-red-600 font-medium text-sm">
              <Clock className="w-4 h-4" />
              Time Left: {formatTime(secondsLeft)}
            </div>
          )}
        </div>

        {error && !submitted && (
          <div className="text-red-600 flex items-center gap-2 mb-4">
            <XCircle className="w-5 h-5" /> {error}
          </div>
        )}

        {!error && !submitted && (
          <>
            {questions.map((q, idx) => (
              <div key={q.id} className="mb-6">
                <p className="font-semibold mb-2">
                  {idx + 1}. {q.question_text}
                </p>
                {["A", "B", "C", "D"].map((opt) => (
                  <label key={opt} className="block mb-1 ml-4 cursor-pointer">
                    <input
                      type="radio"
                      name={`question_${q.id}`}
                      value={opt}
                      onChange={() => handleChange(q.id, opt)}
                      checked={answers[q.id] === opt}
                      className="mr-2"
                    />
                    {q[`option_${opt.toLowerCase()}`]}
                  </label>
                ))}
              </div>
            ))}
            <button
              onClick={handleSubmit}
              className="mt-6 bg-purple-600 hover:bg-purple-700 text-white font-semibold px-6 py-2 rounded-md shadow"
            >
              Submit Final Exam
            </button>
          </>
        )}

        {submitted && (
          <div className="text-center space-y-6">
            <div
              className={`flex items-center justify-center gap-2 text-lg font-semibold ${
                score / total >= 0.8 ? "text-green-600" : "text-red-500"
              }`}
            >
              {score / total >= 0.8 ? (
                <CheckCircle className="w-6 h-6" />
              ) : (
                <XCircle className="w-6 h-6" />
              )}
              {score / total >= 0.8
                ? "You passed the final exam!"
                : "You did not pass. Please try again if allowed."}
            </div>

            <div className="text-gray-700">
              <span className="font-medium">Your Score:</span>{" "}
              <span className="text-purple-700 font-bold text-xl">
                {score} / {total}
              </span>
            </div>

            {score / total >= 0.8 && (
              <button
                onClick={generateCertificate}
                className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-md shadow"
              >
                <GraduationCap className="w-5 h-5" /> Download Certificate
              </button>
            )}

            {isRetakeAllowed && (
              <button
                onClick={handleStartRetake}
                className="inline-flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-white px-5 py-2 rounded-md shadow"
              >
                🔁 Retake Exam
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentFinalExam;
