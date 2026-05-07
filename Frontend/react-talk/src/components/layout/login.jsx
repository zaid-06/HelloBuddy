import React, { useContext, useState, useRef, useEffect } from "react";
import {
  X,
  Settings,
  User,
  Database,
  FileText,
  Pencil,
  HelpCircle,
} from "lucide-react";
import { useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext.jsx";

export default function Login({ handleLog, log, itemIndex }) {
  // const [user, setUser] = useState(null);
  const { user, setUser } = useContext(AuthContext);
  const [profileImage, setProfileImage] = useState(
    "https://via.placeholder.com/100"
  );
  const fileInputRef = useRef(null);
  const { theme, setTheme } = useTheme();
  const [activeIndex, setActiveIndex] = useState(itemIndex);
  const navigate = useNavigate();

  useEffect(() => {
    const storedUser = JSON.parse(localStorage.getItem("user"));
    if (storedUser) setUser(storedUser);
  }, []);

  useEffect(() => {
    setActiveIndex(itemIndex);
  }, [itemIndex]);

  // 🧑 Profile image state

  const handleImageChange = async (e) => {
    const file = e.target.files[0]; // 👈 user ne jo file select ki
    if (!file || !user) return; // agar file ya user nahi, to kuch mat karo

    const formData = new FormData();
    formData.append("image", file); // 👈 backend me multer.single("image") se match karega
    formData.append("email", user.email); // user identify karne ke liye

    try {
      const res = await fetch("http://localhost:5000/api/auth/upload-image", {
        method: "POST",
        body: formData, // ❗ yaha Content-Type nahi dena hota, browser khud set karta hai
      });

      const data = await res.json();

      if (res.ok) {
        setUser(data.user); // 👈 updated user frontend me dikhane ke liye
        localStorage.setItem("user", JSON.stringify(data.user)); // save for future
        alert("✅ Profile image updated!");
      } else {
        alert("❌ " + data.message);
      }
    } catch (err) {
      console.error("Upload error:", err);
    }
  };

  const handleEditClick = () => {
    fileInputRef.current.click();
  };

  const items = [
    { label: "Profile", icon: <User className="h-4 w-4" /> },
    { label: "General", icon: <Settings className="h-4 w-4" /> },
    { label: "Help", icon: <HelpCircle className="h-4 w-4" /> },
    { label: "About", icon: <FileText className="h-4 w-4" /> },
  ];

  function handleItem(index) {
    setActiveIndex(index);
    if (index === 3) {
      navigate("/about");
      setActiveIndex(0);
      handleLog(false, 0);
    }
  }

  return (
    <div>
      {log && (
        <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
          <div
            className="flex bg-base-100 p-3 rounded-3xl shadow-lg 
            max-h-[90vh] max-w-[90vw] 
            w-full sm:w-[800px] sm:h-[500px]
            overflow-y-auto"
          >
            {/* 🟡 Main Layout */}
            <div className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 h-full w-full flex-shrink-0 flex flex-col">
              {/* 🔹 Header */}
              <div className="bg-white dark:bg-gray-900 relative h-[40px] flex font-semibold justify-between">
                <h2 className="ml-6 text-xl font-bold mb-4">Settings</h2>
                <button
                  className="absolute top-1 right-1 w-8 h-8 flex items-center justify-center rounded-full bg-white dark:bg-gray-800 shadow hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600 transition"
                  aria-label="Close"
                  onClick={() => {
                    handleLog(false);
                    setActiveIndex(0);
                  }}
                >
                  <X className="h-4 w-4 text-gray-600 dark:text-gray-300" />
                </button>
              </div>

              {/* 🔸 Content */}
              <div className="flex h-full">
                {/* Sidebar */}
                <div className="bg-white dark:bg-gray-900 flex-1 w-200 overflow-y-auto p-2 rounded-lg">
                  <div className="flex flex-col gap-1">
                    {items.map((item, index) => (
                      <button
                        key={index}
                        onClick={() => handleItem(index)}
                        className={`flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-all
                        ${
                          activeIndex === index
                            ? "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200"
                            : "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300"
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 🧩 Right Panel */}
                <div className="bg-white dark:bg-gray-900 flex-3 p-2 w-full mx-auto overflow-y-auto max-h-[420px] scrollbar-thin scrollbar-thumb-gray-300 dark:scrollbar-thumb-gray-600 scrollbar-track-transparent">
                  {/* ⚙️ General / Theme */}
                  {activeIndex === 1 && (
                    <div>
                      <h2 className="text-gray-700 dark:text-gray-200 font-semibold mb-2">
                        Theme
                      </h2>
                      <div className="flex gap-3">
                        <button
                          type="button"
                          onClick={() => setTheme("light")}
                          className={`flex-1 border border-gray-200 dark:border-gray-600 rounded-xl py-3 flex flex-col items-center ${
                            theme === "light"
                              ? "bg-gray-100 dark:bg-gray-800 ring-2 ring-blue-500/50"
                              : "hover:bg-gray-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <span className="text-xl">☀️</span>
                          <span className="text-sm mt-1 text-gray-700 dark:text-gray-200">
                            Light
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTheme("dark")}
                          className={`flex-1 border border-gray-200 dark:border-gray-600 rounded-xl py-3 flex flex-col items-center ${
                            theme === "dark"
                              ? "bg-gray-100 dark:bg-gray-800 ring-2 ring-blue-500/50"
                              : "hover:bg-gray-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <span className="text-xl">🌙</span>
                          <span className="text-sm mt-1 text-gray-700 dark:text-gray-200">
                            Dark
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTheme("system")}
                          className={`flex-1 border border-gray-200 dark:border-gray-600 rounded-xl py-3 flex flex-col items-center ${
                            theme === "system"
                              ? "bg-gray-100 dark:bg-gray-800 ring-2 ring-blue-500/50"
                              : "hover:bg-gray-50 dark:hover:bg-gray-800"
                          }`}
                        >
                          <span className="text-xl">💻</span>
                          <span className="text-sm mt-1 text-gray-700 dark:text-gray-200">
                            System
                          </span>
                        </button>
                      </div>
                    </div>
                  )}

                  {/* 👤 Profile Section */}
                  {activeIndex === 0 && (
                    <div className="bg-white dark:bg-gray-900  flex-3  w-full mx-auto  ">
                      <div className="space-y-3">
                        {/* 🧑 Profile Image */}
                        <div className="flex flex-col items-center pb-4 border-b border-gray-200 relative">
                          <div className="relative w-24 h-24">
                            <img
                              src={
                                user?.image || "https://via.placeholder.com/100"
                              }
                              alt="Profile"
                              className="w-24 h-24 rounded-full object-cover border-4 border-gray-200 dark:border-gray-700"
                            />

                            {/* ✏️ Edit icon */}
                            <button
                              onClick={handleEditClick}
                              className="absolute bottom-1 right-1 bg-white dark:bg-gray-800 p-1.5 rounded-full shadow-md border border-gray-300 hover:bg-gray-100 transition"
                            >
                              <Pencil className="w-4 h-4 text-gray-600" />
                            </button>

                            {/* Hidden file input */}
                            <input
                              type="file"
                              accept="image/*"
                              ref={fileInputRef}
                              onChange={handleImageChange}
                              className="hidden"
                            />
                          </div>

                          <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mt-3">
                            {user.name}
                          </h3>
                          <p className="text-gray-500 text-sm">
                            Your profile information
                          </p>
                        </div>

                        {/* Info Fields */}
                        <div className="flex justify-between items-center pb-3 ">
                          <span className="text-gray-700 font-medium">
                            Name
                          </span>
                          <div className="flex items-center gap-2">
                            <span className="text-gray-900 font-semibold">
                              {user.name}
                            </span>
                            <img
                              src="https://www.svgrepo.com/show/475656/google-color.svg"
                              alt="Google"
                              className="w-5 h-5"
                            />
                          </div>
                        </div>

                        <div className="flex justify-between items-center pb-3 ">
                          <span className="text-gray-700 font-medium">
                            Email address
                          </span>
                          <span className="text-gray-900 font-semibold">
                            {user.email}
                          </span>
                        </div>

                        <div className="flex justify-between items-center pb-3 ">
                          <span className="text-gray-700 font-medium">
                            Phone number
                          </span>
                          <span className="text-gray-400 font-semibold">-</span>
                        </div>

                        <div className="flex justify-between items-center pb-3 ">
                          <span className="text-gray-700 font-medium">
                            Log out of all devices
                          </span>
                          <button className="px-4 py-1.5 text-red-500 border border-red-400 rounded-full hover:bg-red-50 transition">
                            Log out
                          </button>
                        </div>

                        <div className="flex justify-between items-center pb-3">
                          <span className="text-gray-700 font-medium">
                            Delete account
                          </span>
                          <button className="px-4 py-1.5 text-red-500 border border-red-400 rounded-full hover:bg-red-50 transition">
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
