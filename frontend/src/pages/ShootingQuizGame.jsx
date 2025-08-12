import React, { useState, useEffect, useRef } from 'react';
import { motion, useAnimation } from 'framer-motion';
import axios from 'axios';
import { Link } from "react-router-dom";
import {
  RocketIcon, GamepadIcon, BookOpenCheckIcon,
  CheckCircleIcon, XCircleIcon, AlertCircleIcon
} from "lucide-react";

export default function ShootingQuizGame() {
  const [topics, setTopics] = useState([]);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [questions, setQuestions] = useState([]);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [message, setMessage] = useState('');
  const [fired, setFired] = useState(false);
  const [ballPosition, setBallPosition] = useState(null);
  const [gameMode, setGameMode] = useState(null);
  const controls = useAnimation();
  const optionRefs = useRef([]);
  const cardRef = useRef(null);
  const answersRef = useRef(null);
  const dropZoneRef = useRef(null);

  const correctSound = useRef(new Audio('/sounds/correct.wav')).current;
  const incorrectSound = useRef(new Audio('/sounds/incorrect.wav')).current;

  useEffect(() => {
    axios.get('http://localhost:8000/api/topics/', {
      headers: { Authorization: `Bearer ${localStorage.getItem('access')}` },
    })
      .then(res => { if (Array.isArray(res.data)) setTopics(res.data); })
      .catch(err => console.error('Error loading topics:', err));
  }, []);

  useEffect(() => {
    if (selectedTopic) {
      axios.get(`http://localhost:8000/api/questions/by-topic/${selectedTopic}/`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('access')}` },
      })
        .then(res => {
          if (Array.isArray(res.data)) {
            const formatted = res.data.map(q => {
              const correct = q.correct_option?.toLowerCase();
              const options = [
                { text: q.option_a, is_correct: correct === 'a' },
                { text: q.option_b, is_correct: correct === 'b' },
                { text: q.option_c, is_correct: correct === 'c' },
                { text: q.option_d, is_correct: correct === 'd' },
              ];
              return { text: q.question_text, options };
            });
            setQuestions(formatted);
            setCurrentQuestion(0);
          }
        })
        .catch(err => console.error('Error loading questions:', err));
    }
  }, [selectedTopic]);

  useEffect(() => {
    if (answersRef.current && cardRef.current && selectedTopic && gameMode === 'shoot' && questions.length > 0) {
      const answersRect = answersRef.current.getBoundingClientRect();
      const offsetTop = answersRef.current.offsetTop + answersRect.height + 80;
      setBallPosition({ top: offsetTop, left: '50%' });
      const extraSpace = 140;
      cardRef.current.style.minHeight = `${offsetTop + extraSpace}px`;
    }
  }, [selectedTopic, gameMode, questions, currentQuestion]);

  useEffect(() => {
    if (dropZoneRef.current) {
      dropZoneRef.current.innerHTML = '<span>Drop your answer here</span>';
    }
  }, [currentQuestion]);

  const handleShoot = async (targetIndex) => {
    if (fired || questions.length === 0 || currentQuestion >= questions.length) return;
    setFired(true);

    const optionElement = optionRefs.current[targetIndex];
    const cardElement = cardRef.current;
    if (!optionElement || !cardElement || !ballPosition) return;

    const optionRect = optionElement.getBoundingClientRect();
    const cardRect = cardElement.getBoundingClientRect();

    const ballStartX = cardRect.width / 2;
    const ballStartY = ballPosition.top;
    const targetX = optionRect.left + optionRect.width / 2 - cardRect.left;
    const targetY = optionRect.top + optionRect.height / 2 - cardRect.top;

    const deltaX = targetX - ballStartX;
    const deltaY = targetY - ballStartY;

    await controls.start({ x: deltaX, y: deltaY, transition: { duration: 1 } });

    const selected = questions[currentQuestion].options[targetIndex];
    if (selected.is_correct) {
      try { correctSound.currentTime = 0; correctSound.play(); } catch (e) { }
      setMessage(
        <div className="flex items-center text-green-600 text-xl gap-2">
          <CheckCircleIcon className="w-6 h-6" /> Correct answer!
        </div>
      );
      setTimeout(() => {
        setMessage('');
        setFired(false);
        setCurrentQuestion(prev => prev + 1);
        controls.set({ x: 0, y: 0 });
      }, 2000);
    } else {
      try { incorrectSound.currentTime = 0; incorrectSound.play(); } catch (e) { }
      setMessage(
        <div className="flex items-center text-red-600 text-xl gap-2">
          <XCircleIcon className="w-6 h-6" /> Incorrect. Try again!
        </div>
      );
      setTimeout(() => {
        setMessage('');
        setFired(false);
        controls.set({ x: 0, y: 0 });
      }, 2000);
    }
  };

  const handleNextQuestion = () => {
    setMessage('');
    setFired(false);
    controls.set({ x: 0, y: 0 });
    setCurrentQuestion(prev => Math.min(prev + 1, questions.length - 1));
  };

  const handleResetGame = () => {
    setSelectedTopic(null);
    setGameMode(null);
    setQuestions([]);
    setCurrentQuestion(0);
    setBallPosition(null);
    setMessage('');
    setFired(false);
    controls.set({ x: 0, y: 0 });
    if (cardRef.current) {
      cardRef.current.style.minHeight = '';
    }
  };

  const q = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-gradient-to-bl from-blue-100 to-cyan-100 flex flex-col items-center p-6">
      <div
        ref={cardRef}
        className="relative bg-white rounded-xl shadow-lg p-6 w-full max-w-4xl flex flex-col"
      >
        <nav className="text-sm text-gray-500 mb-3">
          <Link to="/student/dashboard" className="hover:underline text-blue-600">Dashboard</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 font-medium">Game Selection</span>
        </nav>

        <h1 className="text-2xl font-bold text-blue-800 mb-4 flex items-center gap-2">
          <GamepadIcon className="w-5 h-5" /> Quiz Game
        </h1>

        <label htmlFor="topic-select" className="block mb-2 font-medium text-gray-700">
          Choose a topic:
        </label>
        <select
          id="topic-select"
          className="w-full border border-gray-300 rounded-md p-2 text-gray-800 shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-300"
          onChange={(e) => {
            const selectedId = e.target.value;
            setSelectedTopic(selectedId !== '' ? selectedId : null);
            setGameMode(null);
            setQuestions([]);
            setCurrentQuestion(0);
            setBallPosition(null);
            if (cardRef.current) {
              cardRef.current.style.minHeight = '';
            }
          }}
        >
          <option value="">-- Select a topic --</option>
          {topics.map((topic) => (
            <option key={topic.id} value={topic.id}>
              {topic.title || topic.name || `Topic ${topic.id}`}
            </option>
          ))}
        </select>

        {selectedTopic && !gameMode && (
          <div className="text-center mt-8 space-y-4">
            <p className="text-xl font-semibold text-gray-800">Which game do you want to play?</p>
            <div className="flex justify-center gap-6">
              <button
                onClick={() => setGameMode('shoot')}
                className="border border-blue-600 text-blue-700 hover:bg-blue-50 px-6 py-3 rounded-xl transition text-lg flex items-center gap-2"
              >
                <RocketIcon className="w-5 h-5" /> Shoot the Ball
              </button>
              <button
                onClick={() => setGameMode('drag')}
                className="border border-green-600 text-green-700 hover:bg-green-50 px-6 py-3 rounded-xl transition text-lg flex items-center gap-2"
              >
                <BookOpenCheckIcon className="w-5 h-5" /> Drag & Drop
              </button>
            </div>
          </div>
        )}

        {selectedTopic && gameMode === 'shoot' && questions.length === 0 && (
          <div className="text-lg text-gray-700 bg-yellow-100 px-6 py-3 rounded-xl shadow mt-6 flex items-center gap-2">
            <AlertCircleIcon className="w-5 h-5 text-yellow-600" /> No questions available for this topic. Please choose another one.
          </div>
        )}

        {selectedTopic && gameMode === 'shoot' && questions.length > 0 && currentQuestion < questions.length && (
          <div className="flex flex-col items-center w-full mt-8">
            <div className="bg-white shadow-inner rounded-xl p-6 w-full text-center">
              <h2 className="text-xl md:text-2xl font-bold text-blue-900">{q.text}</h2>
            </div>

            <div className="grid grid-cols-4 gap-4 my-6" ref={answersRef}>
              {q.options.map((opt, index) => (
                <div
                  key={index}
                  ref={(el) => (optionRefs.current[index] = el)}
                  onClick={() => handleShoot(index)}
                  className="bg-blue-400 hover:bg-blue-600 text-white font-semibold text-center px-4 py-4 rounded-2xl shadow-md text-md cursor-pointer transition-transform hover:scale-105"
                >
                  {opt.text}
                </div>
              ))}
            </div>

            {message && (
              <div className="text-xl font-semibold bg-white/80 text-center text-gray-800 px-6 py-2 rounded-xl my-4">
                {message}
              </div>
            )}

            <div className="absolute bottom-6 left-6 flex flex-col gap-3">
              <button
                onClick={handleNextQuestion}
                className="px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 shadow"
              >
                Next Question
              </button>
              <button
                onClick={handleResetGame}
                className="px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 shadow"
              >
                Reset Quiz
              </button>
            </div>
          </div>
        )}

        {selectedTopic && gameMode === 'drag' && questions.length > 0 && currentQuestion < questions.length && (
          <div className="flex flex-col items-center w-full mt-8">
            <div className="bg-white shadow-inner rounded-xl p-6 w-full text-center">
              <h2 className="text-xl md:text-2xl font-bold text-blue-900">{q.text}</h2>
            </div>

            <div className="grid grid-cols-2 gap-4 my-6 w-full">
              <div className="border border-gray-300 rounded-lg p-4 bg-gray-50 min-h-[150px]">
                <p className="font-semibold mb-2 text-gray-700">Answers:</p>
                {q.options.map((opt, index) => (
                  <div
                    key={index}
                    data-index={index}
                    draggable
                    onDragStart={(e) => e.dataTransfer.setData("text/plain", index)}
                    className="cursor-move bg-green-400 hover:bg-green-500 text-white font-semibold text-center px-4 py-3 rounded-xl shadow mb-2"
                  >
                    {opt.text}
                  </div>
                ))}
              </div>
              <div
                ref={dropZoneRef}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  const index = parseInt(e.dataTransfer.getData("text/plain"));
                  const selected = q.options[index];
                  if (selected.is_correct) {
                    try { correctSound.currentTime = 0; correctSound.play(); } catch (e) { }
                    setMessage(
                      <div className="flex items-center text-green-600 text-xl gap-2">
                        <CheckCircleIcon className="w-6 h-6" /> Correct answer!
                      </div>
                    );

                    const dropZone = dropZoneRef.current;
                    const draggedEl = document.querySelector(`[draggable][data-index="${index}"]`);
                    if (draggedEl && dropZone) {
                      const clonedEl = draggedEl.cloneNode(true);
                      clonedEl.setAttribute("draggable", "false");
                      clonedEl.classList.remove("cursor-move", "hover:bg-green-500");
                      clonedEl.classList.add("bg-green-600");
                      dropZone.innerHTML = '';
                      dropZone.appendChild(clonedEl);
                    }

                    setTimeout(() => {
                      setMessage('');
                      setCurrentQuestion(prev => prev + 1);
                    }, 2000);
                  } else {
                    try { incorrectSound.currentTime = 0; incorrectSound.play(); } catch (e) { }
                    setMessage(
                      <div className="flex items-center text-red-600 text-xl gap-2">
                        <XCircleIcon className="w-6 h-6" /> Incorrect. Try again!
                      </div>
                    );
                    setTimeout(() => {
                      setMessage('');
                    }, 2000);
                  }
                }}
                className="border-2 border-dashed border-gray-400 rounded-lg p-4 flex items-center justify-center text-gray-500 min-h-[150px] bg-white"
              >
                <span>Drop your answer here</span>
              </div>
            </div>

            {message && (
              <div className="text-xl font-semibold bg-white/80 text-center text-gray-800 px-6 py-2 rounded-xl my-4">
                {message}
              </div>
            )}

            <div className="mt-6 w-full flex flex-col items-start gap-3">
              <button
                onClick={handleNextQuestion}
                className="px-4 py-2 bg-blue-700 text-white rounded-lg hover:bg-blue-800 shadow"
              >
                Next Question
              </button>
              <button
                onClick={handleResetGame}
                className="px-4 py-2 bg-red-700 text-white rounded-lg hover:bg-red-800 shadow"
              >
                Reset Quiz
              </button>
            </div>
          </div>
        )}

        {selectedTopic && (gameMode === 'shoot' || gameMode === 'drag') && currentQuestion >= questions.length && questions.length > 0 && (
          <div className="text-2xl font-bold text-green-700 mt-10 text-center flex items-center justify-center gap-2">
            <CheckCircleIcon className="inline w-6 h-6" /> Congratulations! You completed the quiz.
          </div>
        )}

        {ballPosition && selectedTopic && gameMode === 'shoot' && questions.length > 0 && currentQuestion < questions.length && (
          <motion.div
            animate={controls}
            initial={false}
            className="absolute w-12 h-12 bg-red-500 rounded-full border-4 border-white shadow-xl"
            style={{
              top: ballPosition.top,
              left: ballPosition.left,
              transform: 'translate(-50%, -50%)',
            }}
          />
        )}
      </div>
    </div>
  );
}
