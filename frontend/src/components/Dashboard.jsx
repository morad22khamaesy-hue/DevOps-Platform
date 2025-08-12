import { useEffect, useState } from "react";
import axios from "axios";
import Rating from "./Rating";

const Dashboard = () => {
  const [role, setRole] = useState("");

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("access");
        const res = await axios.get("http://127.0.0.1:8000/api/user/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setRole(res.data.role);
      } catch (err) {
        setRole("unknown");
      }
    };

    fetchUser();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    window.location.reload();
  };

  return (
    <div className="max-w-md mx-auto mt-10 p-6 bg-white rounded shadow text-center">
      <h2 className="text-2xl font-bold mb-4"> Welcome to the Dashboard</h2>
      <p className="mb-4">You are logged in as: <span className="font-semibold">{role}</span></p>

      <button onClick={handleLogout} className="bg-red-500 text-white p-2 rounded hover:bg-red-600">
        Logout
      </button>
      <Rating/>
    </div>
  );
};

export default Dashboard;
