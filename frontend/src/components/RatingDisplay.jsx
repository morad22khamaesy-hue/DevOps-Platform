import React, { useEffect, useState } from "react";
import { FaStar, FaRegStar, FaGlobe } from "react-icons/fa";
import { MdChevronLeft, MdChevronRight } from "react-icons/md";

const RatingDisplay = () => {
  const [ratings, setRatings] = useState([]);
  const [average, setAverage] = useState(0);
  const [countByStars, setCountByStars] = useState({});
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    fetch("http://127.0.0.1:8000/api/ratings/")
      .then((res) => res.json())
      .then((data) => {
        setRatings(data);
        const counts = [0, 0, 0, 0, 0];
        let total = 0;

        data.forEach((r) => {
          counts[r.stars - 1]++;
          total += r.stars;
        });

        setCountByStars(counts);
        setAverage((total / data.length).toFixed(1));
      });
  }, []);

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const visibleRatings = ratings.slice(currentIndex, currentIndex + 2);

  const goPrev = () => {
    setCurrentIndex((prev) => Math.max(0, prev - 2));
  };

  const goNext = () => {
    if (currentIndex + 2 < ratings.length) {
      setCurrentIndex((prev) => prev + 2);
    }
  };

  return (
    <div className="bg-gray-50 py-12 px-4">
      <h2 className="text-3xl font-extrabold text-center mb-10 text-indigo-600 flex items-center justify-center">
        🌟 Student Reviews
      </h2>

      <div className="flex flex-col lg:flex-row justify-center items-start gap-10">
        {/* Carousel Left + Cards */}
        <div className="flex-1 flex items-center">
          {ratings.length > 2 && (
            <button
              onClick={goPrev}
              className="text-indigo-600 text-xl p-2 rounded-full bg-indigo-100 hover:bg-indigo-200 transition"
              disabled={currentIndex === 0}
            >
              <MdChevronLeft size={24} />
            </button>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 px-4">
            {visibleRatings.map((r, index) => (
              <div
                key={index}
                className="bg-white rounded-lg shadow-sm p-4 transition transform hover:scale-105"
              >
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-indigo-100 text-indigo-600 font-bold rounded-full h-10 w-10 flex items-center justify-center text-lg">
                    {r.user?.first_name?.[0]?.toUpperCase() || "A"}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-800">
                      {r.user?.first_name} {r.user?.last_name}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatDate(r.submitted_at)}
                    </p>
                  </div>
                </div>
                <div className="text-indigo-500 text-lg flex mb-2">
                  {[...Array(5)].map((_, i) =>
                    i < r.stars ? (
                      <FaStar key={i} />
                    ) : (
                      <FaRegStar key={i} />
                    )
                  )}
                </div>
                <p className="text-sm text-gray-700">
                  This user rated the platform with{" "}
                  <strong>{r.stars} stars</strong>.{" "}
                  <a href="#" className="text-indigo-600 font-medium">
                    See more
                  </a>
                </p>
              </div>
            ))}
          </div>

          {ratings.length > 2 && (
            <button
              onClick={goNext}
              className="text-indigo-600 text-xl p-2 rounded-full bg-indigo-100 hover:bg-indigo-200 transition"
              disabled={currentIndex + 2 >= ratings.length}
            >
              <MdChevronRight size={24} />
            </button>
          )}
        </div>

        {/* Overall Rating */}
        <div className="bg-white shadow-lg rounded-lg p-6 w-full lg:w-1/3">
          <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
            <FaGlobe className="mr-2 text-indigo-600" />
            Overall Website Rating:{" "}
            <span className="text-yellow-500 text-2xl ml-2">{average}</span>
          </h3>

          {[5, 4, 3, 2, 1].map((star) => {
            const count = countByStars[star - 1] || 0;
            const percent = (count / ratings.length) * 100 || 0;
            return (
              <div key={star} className="flex items-center mb-2 text-sm">
                <div className="w-16 text-gray-600">
                  {"★".repeat(star).padEnd(5, "☆")}
                </div>
                <div className="flex-1 mx-2 bg-gray-200 rounded h-3">
                  <div
                    className="bg-indigo-500 h-3 rounded"
                    style={{ width: `${percent}%` }}
                  ></div>
                </div>
                <span className="text-gray-500">
                  {count} {count === 1 ? "person" : "people"}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

export default RatingDisplay;
