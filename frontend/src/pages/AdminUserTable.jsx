import React, { useEffect, useState } from "react";
import axios from "axios";
import { BadgeCheck, Send } from "lucide-react";
import { Link } from "react-router-dom";

const AdminUserTable = () => {
  const token = localStorage.getItem("access");
  const [users, setUsers] = useState([]);
  const [passedFinal, setPassedFinal] = useState({});
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/users/", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
      checkPassedFinal(res.data);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const checkPassedFinal = async (userList) => {
    const result = {};
    for (const user of userList) {
      if (user.role === "student") {
        try {
          const res = await axios.get(
            `http://127.0.0.1:8000/api/final-exam/result/${user.id}/`,
            {
              headers: { Authorization: `Bearer ${token}` },
            }
          );
          result[user.id] = (res.data.score / res.data.total) >= 0.8;
        } catch {
          result[user.id] = false;
        }
      }
    }
    setPassedFinal(result);
  };

  const sendCertificate = async (userId) => {
    try {
      const res = await axios.post(
        `http://127.0.0.1:8000/api/admin/send-certificate/${userId}/`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setMessage(res.data.message || "Certificate sent successfully.");
    } catch (err) {
      console.error("Failed to send certificate:", err);
      setMessage("❌ Failed to send certificate.");
    }
  };

  // Badge rendering by role or score
  const renderBadge = (user) => {
    if (user.role === "admin") {
      return <span className="px-2 py-1 text-xs rounded bg-purple-100 text-purple-700">Admin</span>;
    }
    if (user.role === "instructor") {
      return <span className="px-2 py-1 text-xs rounded bg-blue-100 text-blue-700">Instructor</span>;
    }
    if (user.role === "student") {
      return passedFinal[user.id] ? (
        <span className="px-2 py-1 text-xs rounded bg-green-100 text-green-700">Passed</span>
      ) : (
        <span className="px-2 py-1 text-xs rounded bg-red-100 text-red-600">Failed</span>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="text-sm text-gray-600 mb-4">
          <Link to="/admin/dashboard" className="text-blue-600 hover:underline">
            Dashboard
          </Link>{" "}
          / Users
        </div>

        <h1 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
          <BadgeCheck size={24} /> All Users
        </h1>

        {message && (
          <div className="mb-4 text-green-700 bg-green-100 border border-green-200 p-2 rounded">
            {message}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse border border-gray-300">
            <thead className="bg-indigo-50 text-sm">
              <tr>
                <th className="border px-4 py-2 text-left">Name</th>
                <th className="border px-4 py-2 text-left">Email</th>
                <th className="border px-4 py-2 text-left">Role</th>
                <th className="border px-4 py-2 text-left">Status</th>
                <th className="border px-4 py-2 text-left">Badge</th>
                <th className="border px-4 py-2 text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="text-sm text-gray-700">
                  <td className="border px-4 py-2">
                    {user.first_name} {user.last_name}
                  </td>
                  <td className="border px-4 py-2">{user.email}</td>
                  <td className="border px-4 py-2 capitalize">{user.role}</td>
                  <td className="border px-4 py-2">
                    {user.is_active ? "Active" : "Inactive"}
                  </td>
                  <td className="border px-4 py-2">{renderBadge(user)}</td>
                  <td className="border px-4 py-2">
                    {user.role === "student" ? (
                      <button
                        disabled={!passedFinal[user.id]}
                        onClick={() => sendCertificate(user.id)}
                        className={`flex items-center gap-2 px-3 py-1 rounded-md text-xs font-semibold transition duration-200 ${
                          passedFinal[user.id]
                            ? "bg-green-600 hover:bg-green-700 text-white"
                            : "bg-gray-300 text-gray-600 cursor-not-allowed"
                        }`}
                        title={
                          passedFinal[user.id]
                            ? "Send Certificate"
                            : "Student has not passed with 80%"
                        }
                      >
                        <Send size={14} /> Send Certificate
                      </button>
                    ) : (
                      "-"
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUserTable;
