import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Menu } from '@headlessui/react';
import { LogOut, Settings, LayoutDashboard } from "lucide-react";
import axios from "axios";

const Navbar = () => {
  const navigate = useNavigate();
  const isLoggedIn = !!localStorage.getItem("access");
  const [user, setUser] = useState(null);
  const [animateBadge, setAnimateBadge] = useState(true); // Control bounce animation

  const handleLogout = () => {
    localStorage.removeItem("access");
    localStorage.removeItem("refresh");
    navigate("/");
  };

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const token = localStorage.getItem("access");
        const res = await axios.get("http://127.0.0.1:8000/api/user/", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setUser(res.data);
      } catch (err) {
        console.error("Failed to fetch user info", err);
      }
    };

    if (isLoggedIn) {
      fetchUser();
      // Stop animation after 2 seconds
      setTimeout(() => setAnimateBadge(false), 5000);
    }
  }, [isLoggedIn]);

  const getDashboardRoute = () => {
    if (user?.role === "student") return "/student/dashboard";
    if (user?.role === "instructor") return "/instructor/dashboard";
    if (user?.role === "admin") return "/admin/dashboard";
    return "/";
  };

  const roleIcons = {
    student: "🎓",
    instructor: "🧑‍🏫",
    admin: "🛡️",
  };

  return (
    <nav className="bg-gradient-to-r from-purple-600 to-blue-600 text-white p-4 shadow flex justify-between items-center">
      <Link to="/" className="text-xl font-bold">
        DevOps Platform
      </Link>

      {!isLoggedIn ? (
        <div className="flex items-center space-x-3">
          <Link
            to="/login"
            className="px-5 py-2 bg-white text-blue-600 font-medium rounded-md shadow-sm hover:bg-blue-50 border border-blue-200 transition"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="px-5 py-2 bg-blue-500 text-white font-medium rounded-md shadow-sm hover:bg-blue-600 transition"
          >
            Register
          </Link>
        </div>
      ) : (
        user && (
          <Menu as="div" className="relative inline-block text-left group">
            <div>
              <Menu.Button className="flex items-center space-x-2 focus:outline-none">
                <span
                  className={`px-3 py-1 text-xs font-semibold rounded-full mr-2 flex items-center gap-1 transition
                  ${animateBadge ? "animate-bounce" : ""}
                  ${user?.role === "student" && "bg-green-100 text-green-700"}
                  ${user?.role === "instructor" && "bg-blue-100 text-blue-700"}
                  ${user?.role === "admin" && "bg-purple-100 text-purple-700"}`}
                >
                  <span>{roleIcons[user?.role]}</span>
                  {user?.role?.charAt(0).toUpperCase() + user?.role?.slice(1)}
                </span>

                <img
                  src={`https://i.pravatar.cc/150?u=${user.email}`}
                  alt="Profile"
                  className="w-9 h-9 rounded-full border-2 border-white shadow"
                />
              </Menu.Button>
            </div>

            <div className="absolute right-0 z-50 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
              <Menu.Items className="mt-2 w-56 origin-top-right rounded-md bg-white text-gray-800 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                <div className="px-4 py-3 border-b">
                  <p className="text-sm font-medium">
                    {user.first_name} {user.last_name}
                  </p>
                  <p className="text-sm text-gray-500 truncate">{user.email}</p>
                </div>

                <div className="p-1">
                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={() => navigate(getDashboardRoute())}
                        className={`flex items-center w-full px-4 py-2 text-sm transition transform
                          ${active ? "bg-gray-100 scale-105" : ""}`}
                      >
                        <LayoutDashboard className="w-4 h-4 mr-2" />
                        Dashboard
                      </button>
                    )}
                  </Menu.Item>

                  <Menu.Item>
                    {({ active }) => (
                      <button
                        className={`flex items-center w-full px-4 py-2 text-sm transition transform
                          ${active ? "bg-gray-100 scale-105" : ""}`}
                      >
                        <Settings className="w-4 h-4 mr-2" />
                        Settings
                      </button>
                    )}
                  </Menu.Item>

                  <Menu.Item>
                    {({ active }) => (
                      <button
                        onClick={handleLogout}
                        className={`flex items-center w-full px-4 py-2 text-sm transition transform font-semibold
                          text-red-600 ${active ? "bg-red-50 scale-105" : ""}`}
                      >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                      </button>
                    )}
                  </Menu.Item>
                </div>
              </Menu.Items>
            </div>
          </Menu>
        )
      )}
    </nav>
  );
};

export default Navbar;
