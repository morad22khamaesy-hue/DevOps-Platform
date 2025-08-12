import { useState } from "react";
import axios from "axios";

const InstructorAddQuestion = ({ topicId }) => {
  const [questionText, setQuestionText] = useState("");
  const [options, setOptions] = useState({ a: "", b: "", c: "", d: "" });
  const [correctOption, setCorrectOption] = useState("A");
  const token = localStorage.getItem("access");

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      await axios.post("http://127.0.0.1:8000/api/question/create/", {
        topic: topicId,
        question_text: questionText,
        option_a: options.a,
        option_b: options.b,
        option_c: options.c,
        option_d: options.d,
        correct_option: correctOption,
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Question added!");
      setQuestionText("");
      setOptions({ a: "", b: "", c: "", d: "" });
      setCorrectOption("A");
    } catch (err) {
      console.error("Failed to add question", err);
      alert("Failed to add question.");
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4 bg-white p-6 rounded shadow mt-4">
      <h3 className="text-lg font-bold text-indigo-700">Add a Question</h3>
      
      <input type="text" value={questionText} onChange={(e) => setQuestionText(e.target.value)} placeholder="Question text" required className="w-full p-2 border rounded" />
      
      {["a", "b", "c", "d"].map((key) => (
        <input key={key} type="text" value={options[key]} onChange={(e) => setOptions({ ...options, [key]: e.target.value })} placeholder={`Option ${key.toUpperCase()}`} required className="w-full p-2 border rounded" />
      ))}

      <select value={correctOption} onChange={(e) => setCorrectOption(e.target.value)} className="p-2 border rounded">
        {["A", "B", "C", "D"].map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>

      <button type="submit" className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">Submit Question</button>
    </form>
  );
};

export default InstructorAddQuestion;
