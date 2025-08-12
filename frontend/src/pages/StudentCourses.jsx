import React, { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
  BookOpen,
  FileText,
  GraduationCap,
  Video,
  FileDown,
  ClipboardList,
  BarChart2,
  AlertCircle,
} from "lucide-react";

const StudentCourses = () => {
  const [topics, setTopics] = useState([]);
  const token = localStorage.getItem("access");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const res = await axios.get("http://127.0.0.1:8000/api/topics/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setTopics(res.data);
      } catch (err) {
        console.error("Failed to fetch topics", err);
      }
    };

    fetchTopics();
  }, []);

  const extractVideoId = (url) => {
    if (!url) return null;
    const match = url.match(
      /(?:https?:\/\/)?(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
  };

  const handleFileDownload = (url) => {
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute("download", "file");
    link.setAttribute("target", "_blank");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-6">
      <div className="max-w-6xl mx-auto">
        <nav className="text-sm text-gray-500 mb-3">
          <Link to="/student/dashboard" className="hover:underline text-blue-600">Dashboard</Link>
          <span className="mx-2">/</span>
          <span className="text-gray-700 font-medium">Course Videos</span>
        </nav>

        <h1 className="text-3xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
          <Video size={28} /> Course Videos
        </h1>

        <p className="text-gray-600 mb-8">
          Watch the uploaded videos and download their summaries and presentations to review anytime.
        </p>

        {topics.length === 0 ? (
          <div className="bg-white p-6 rounded-lg shadow text-center">
            <p className="text-gray-500 flex items-center justify-center gap-2">
              <AlertCircle size={20} /> No topics available at the moment.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {topics.map((topic, index) => {
              const videoId = extractVideoId(topic.video_url);

              return (
                <div
                  key={index}
                  className="bg-white rounded-lg shadow-md p-4 flex flex-col h-full hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex-grow mb-3">
                    <h3 className="text-lg font-semibold text-blue-600 mb-1 flex items-center gap-1">
                      <BookOpen size={18} /> {topic.title}
                    </h3>
                    <p className="text-gray-600 text-sm mb-2">{topic.description}</p>
                  </div>

                  {videoId ? (
                    <div className="aspect-video rounded overflow-hidden shadow mb-3">
                      <iframe
                        src={`https://www.youtube.com/embed/${videoId}`}
                        title={topic.title}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                        className="w-full h-full"
                      ></iframe>
                    </div>
                  ) : (
                    <div className="bg-gray-100 text-gray-400 text-sm text-center py-6 rounded mb-3 flex items-center justify-center gap-2">
                      <AlertCircle size={18} /> Invalid or missing video URL.
                    </div>
                  )}

                  <p className="text-xs text-gray-400 mb-3 mt-auto">
                    <GraduationCap size={12} className="inline-block mr-1" />
                    By: {topic.created_by_email || "Instructor"}
                  </p>

                  <div className="flex flex-col gap-2">
                    {topic.presentation_file_url && (
                      <button
                        onClick={() => handleFileDownload(topic.presentation_file_url)}
                        className="px-3 py-1 bg-primaryGreen hover:bg-green-600 text-white text-sm rounded flex items-center justify-center gap-1"
                      >
                        <FileDown size={16} /> Download Presentation
                      </button>
                    )}

                    <button
                      onClick={() =>
                        topic.summary_file_url
                          ? handleFileDownload(topic.summary_file_url)
                          : alert("Summary file is not available.")
                      }
                      className="px-3 py-1 bg-yellow-500 hover:bg-yellow-600 text-white text-sm rounded flex items-center justify-center gap-1"
                    >
                      <FileText size={16} /> Read Summary
                    </button>

                    <button
                      onClick={() => navigate(`/quiz/${topic.id}`)}
                      className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded flex items-center justify-center gap-1"
                    >
                      <ClipboardList size={16} /> Take Quiz
                    </button>

                    <Link to={`/quiz/${topic.id}/attempts`}>
                      <button className="px-3 py-1 bg-gray-600 hover:bg-gray-700 text-white text-sm rounded flex items-center justify-center gap-1">
                        <BarChart2 size={16} /> View Previous Attempts
                      </button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentCourses;
