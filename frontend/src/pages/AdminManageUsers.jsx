import React, { useEffect, useState } from "react";
import axios from "axios";
import { Trash2, ToggleRight, ToggleLeft, Users } from "lucide-react";
import { Link } from "react-router-dom";

const AdminManageUsers = () => {
  const token = localStorage.getItem("access");
  const [users, setUsers] = useState([]);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin/users/", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const filtered = res.data.filter(user => user.role !== "admin"); // ⛔ Exclude admins
      setUsers(filtered);
    } catch (err) {
      console.error("Failed to fetch users:", err);
    }
  };

  const handleDelete = async (userId) => {
    if (!window.confirm("Are you sure you want to delete this user?")) return;
    try {
      await axios.delete(`http://127.0.0.1:8000/api/admin/users/delete/${userId}/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("✅ User deleted successfully.");
      fetchUsers();
    } catch (err) {
      console.error("Failed to delete user:", err);
      setMessage("❌ Error deleting user.");
    }
  };

  const toggleUserStatus = async (userId) => {
    try {
      await axios.patch(`http://127.0.0.1:8000/api/admin/users/toggle-active/${userId}/`, {}, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMessage("✅ User status updated.");
      fetchUsers();
    } catch (err) {
      console.error("Failed to toggle user:", err);
      setMessage("❌ Error updating user status.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto bg-white p-6 rounded-lg shadow-md">
        <div className="text-sm text-gray-600 mb-4">
          <Link to="/admin/dashboard" className="text-blue-600 hover:underline">
            Dashboard
          </Link>{" "}
          / Manage Users
        </div>

        <h1 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
          <Users size={24} /> User Management
        </h1>

        {message && (
          <div className="mb-4 text-green-700 bg-green-100 border border-green-200 p-2 rounded">
            {message}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="min-w-full table-auto border-collapse border border-gray-300">
            <thead className="bg-indigo-50">
              <tr>
                <th className="border px-4 py-2">Name</th>
                <th className="border px-4 py-2">Email</th>
                <th className="border px-4 py-2">Role</th>
                <th className="border px-4 py-2">Status</th>
                <th className="border px-4 py-2">Actions</th>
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
                    <span className={user.is_active ? "text-green-600 font-semibold" : "text-red-600 font-semibold"}>
                      {user.is_active ? "Active" : "Disabled"}
                    </span>
                  </td>
                  <td className="border px-4 py-2 flex gap-3 justify-center items-center">
                    <button
                      onClick={() => toggleUserStatus(user.id)}
                      className={`text-white text-xs px-3 py-1 rounded-md ${
                        user.is_active ? "bg-yellow-500 hover:bg-yellow-600" : "bg-green-600 hover:bg-green-700"
                      }`}
                      title="Toggle Active Status"
                    >
                      {user.is_active ? <ToggleLeft size={16} /> : <ToggleRight size={16} />}
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="text-white bg-red-600 hover:bg-red-700 text-xs px-3 py-1 rounded-md"
                      title="Delete User"
                    >
                      <Trash2 size={16} />
                    </button>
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

export default AdminManageUsers;
