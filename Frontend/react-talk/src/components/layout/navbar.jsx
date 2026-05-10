// Navbar.jsx
import React, { useContext, useState, useEffect, useRef, useMemo } from "react";
import Login from "./login";
import ContactUs from "./contact";
import MicController from "./miccontroller.jsx";
import { useNavigate } from "react-router-dom";

import { AuthContext } from "../../context/AuthContext";
import { useConversations } from "../../context/ConversationContext.jsx";
import { HelloBuddyMark } from "./logo.jsx";
import {
  Settings,
  LogOut,
  Smartphone,
  MessageCircle,
  SquarePen,
  Trash2,
  Pencil,
  Search,
} from "lucide-react";
//  import { X, MessageCircle } from "lucide-react";

function Navbar({ onLogout, passtalkMode }) {
  const { user } = useContext(AuthContext);
  const {
    conversations,
    activeConversationId,
    setActiveConversationId,
    refreshConversations,
    createConversation,
    deleteConversation,
    renameConversation,
  } = useConversations();
  const drawerToggleRef = useRef(null);

  const closeDrawer = () => {
    if (drawerToggleRef.current) drawerToggleRef.current.checked = false;
  };

  useEffect(() => {
    console.log("User in Navbar:", user);
  }, [user]);

  const [openSetting, setOpenSetting] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [isOpen, setIsOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [chatSearch, setChatSearch] = useState("");

  const navigate = useNavigate();

  const filteredConversations = useMemo(() => {
    const q = chatSearch.trim().toLowerCase();
    if (!q) return conversations;
    return conversations.filter((c) =>
      String(c.title || "")
        .toLowerCase()
        .includes(q)
    );
  }, [conversations, chatSearch]);

  function handleHome() {
    navigate("/");
  }

  function handelOpenSetting(value, i) {
    setOpenSetting(value);
    setIndex(i);
  }

  function handleIsOpen(value) {
    setIsOpen(false);
  }

  async function handleNewChatFromDrawer() {
    if (!localStorage.getItem("token")) {
      navigate("/login");
      closeDrawer();
      return;
    }
    try {
      await createConversation();
      navigate("/chatBot");
      closeDrawer();
    } catch (e) {
      console.error(e);
    }
  }

  function handleSelectConversation(id) {
    setActiveConversationId(id);
    navigate("/chatBot");
    closeDrawer();
  }

  async function handleDeleteConversation(e, id) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("Delete this conversation?")) return;
    try {
      await deleteConversation(id);
    } catch (err) {
      console.error(err);
    }
  }

  async function handleRenameConversation(e, id, currentTitle) {
    e.preventDefault();
    e.stopPropagation();
    const next = window.prompt("Rename chat", currentTitle);
    if (!next || !next.trim()) return;
    try {
      await renameConversation(id, next.trim());
    } catch (err) {
      console.error(err);
    }
  }

  return (
    <>
      <div
        className=" absolute flex  flex-col fixed justify-between items-center h-screen w-[65px] bg-base-200 p-2 z-20 shadow-xl "
        style={{
          // transition: "width 0.3s",
          borderRadius: "0 10px 10px 0",
        }}
      >
        {/* Drawer Button at Top */}
        <div className="drawer mt-2 flex w-full flex-col items-center gap-1 text-center">
          <input
            id="my-drawer"
            ref={drawerToggleRef}
            type="checkbox"
            className="drawer-toggle"
            onChange={(e) => {
              if (e.target.checked) refreshConversations();
            }}
          />
          <div className="drawer-content flex w-full shrink-0 flex-none justify-center">
            <label
              htmlFor="my-drawer"
              className="btn btn-ghost flex h-auto min-h-0 w-full flex-col items-center justify-center gap-0 rounded-xl border-0 px-2 py-2 hover:bg-base-300/60"
              title="Open chats"
            >
              <HelloBuddyMark variant="rail" />
            </label>
          </div>

          {/* Sidebar Drawer */}
          <div className=" drawer-side">
            <label
              htmlFor="my-drawer"
              aria-label="close sidebar"
              className="drawer-overlay"
            ></label>
            <aside className="menu bg-base-200 text-base-content flex min-h-full w-80 flex-col overflow-hidden border-r border-base-300 p-0 dark:border-neutral-700">
              <div className="flex shrink-0 flex-col gap-4 border-b border-base-300 p-4 dark:border-neutral-700">
                <div className="flex items-center px-0.5 pt-1">
                  <HelloBuddyMark variant="drawer" />
                </div>
                <button
                  type="button"
                  onClick={handleNewChatFromDrawer}
                  className="btn btn-sm btn-ghost justify-start gap-2 font-normal"
                  title="New chat"
                >
                  <SquarePen className="h-4 w-4 opacity-70" />
                  New chat
                </button>
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 opacity-45" />
                  <input
                    type="search"
                    value={chatSearch}
                    onChange={(e) => setChatSearch(e.target.value)}
                    placeholder="Search chats"
                    className="input input-bordered input-sm w-full rounded-xl border-base-300 bg-base-100 py-2 pl-9 pr-3 text-sm dark:border-neutral-700 dark:bg-neutral-900"
                    aria-label="Search chats"
                  />
                </div>
              </div>

              <div className="px-3 pt-3 pb-1 text-xs font-semibold uppercase tracking-wide opacity-60">
                Recents
              </div>

              <ul className="flex-1 overflow-y-auto px-2 pb-20 space-y-0.5 shrink min-h-0">
                {!user || !localStorage.getItem("token") ? (
                  <li className="px-2 py-3 text-sm opacity-80">
                    <a href="/login" onClick={closeDrawer}>
                      Log in to save chat history
                    </a>
                  </li>
                ) : conversations.length === 0 ? (
                  <li className="px-2 py-3 text-sm opacity-70">
                    No chats yet. Start a new one.
                  </li>
                ) : filteredConversations.length === 0 ? (
                  <li className="px-2 py-3 text-sm opacity-70">
                    No chats match “{chatSearch.trim()}”.
                  </li>
                ) : (
                  filteredConversations.map((c) => {
                    const id = c._id;
                    const active = String(id) === String(activeConversationId);
                    return (
                      <li key={id} className="w-full">
                        <div
                          role="button"
                          tabIndex={0}
                          onClick={() => handleSelectConversation(id)}
                          onKeyDown={(ev) => {
                            if (ev.key === "Enter" || ev.key === " ") {
                              ev.preventDefault();
                              handleSelectConversation(id);
                            }
                          }}
                          className={`group flex items-center gap-1 rounded-lg px-2 py-2 cursor-pointer text-left w-full min-h-0 ${
                            active
                              ? "bg-base-300/80 dark:bg-neutral-700/80"
                              : "hover:bg-base-300/50 dark:hover:bg-neutral-700/50"
                          }`}
                        >
                          <span className="flex-1 truncate text-sm font-medium pr-1">
                            {c.title || "New chat"}
                          </span>
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs p-1 h-7 w-7 min-h-0 opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Rename"
                            aria-label="Rename chat"
                            onClick={(e) =>
                              handleRenameConversation(e, id, c.title)
                            }
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            className="btn btn-ghost btn-xs p-1 h-7 w-7 min-h-0 text-error opacity-0 group-hover:opacity-100 focus:opacity-100"
                            title="Delete"
                            aria-label="Delete chat"
                            onClick={(e) => handleDeleteConversation(e, id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </li>
                    );
                  })
                )}
              </ul>
            </aside>
          </div>

          {/* home icon */}
          <div
            className="drawer-content flex w-full shrink-0 flex-none justify-center"
            onClick={handleHome}
          >
            <label className="btn btn-ghost btn-circle shrink-0">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="currentColor"
                className="w-6 h-6 group-hover:scale-110 transition-transform duration-300"
              >
                <path d="M2.25 12l9.4-7.85a1 1 0 0 1 1.3 0L22.25 12a.75.75 0 0 1-.5 1.3H20v8a1 1 0 0 1-1 1h-5.25v-5.25h-3.5V22H5a1 1 0 0 1-1-1v-8H2.75a.75.75 0 0 1-.5-1.3z" />
              </svg>
            </label>
          </div>
        </div>

        {/* micBot and chatBot */}
        <div className="mt-6 ">
          <MicController initial={passtalkMode} />
        </div>

        <div className="dropdown dropdown-top">
          {/* 🔹 Avatar Button */}
          <div
            tabIndex={0}
            role="button"
            className="btn btn-ghost btn-circle avatar"
          >
            <div className="w-10 rounded-full">
              <img
                src={user?.image || "https://via.placeholder.com/100"}
                alt="Profile"
                className="rounded-full w-10 h-10"
              />
            </div>
          </div>

          {/* 🔹 Dropdown Menu */}
          <ul
            tabIndex={0}
            className="menu menu-sm dropdown-content bg-base-100 rounded-xl shadow-lg z-10 mb-3 w-56 p-2"
          >
            {/* Item 1 - Download App */}
            <li>
              <a
                className="flex items-center gap-2"
                onClick={() => {
                  alert("We are working on this");
                }}
              >
                <Smartphone className="h-4 w-4 text-gray-600" />
                Download mobile App
              </a>
            </li>

            {/* Item 2 - Settings */}
            <li>
              <a
                className="flex items-center gap-2"
                onClick={() => {
                  setOpenSetting(true);
                  setIndex(1);
                }}
              >
                <Settings className="h-4 w-4 text-gray-600" />
                Settings
              </a>
            </li>

            {/* Item 3 - Contact Us */}
            <li>
              <a
                className="flex items-center gap-2"
                onClick={() => {
                  setIsOpen(true);
                }}
              >
                <MessageCircle className="h-4 w-4 text-gray-600" />
                Contact us
              </a>
            </li>

            {/* Item 4 - Logout */}
            <li>
              <a
                onClick={onLogout}
                className="flex items-center gap-2 text-red-500 hover:bg-red-50"
              >
                <LogOut className="h-4 w-4" />
                Log out
              </a>
            </li>

            {/* Item 5 - Login (if not logged in) */}

            <li>
              <button
                onClick={() => {
                  setOpenSetting(true);
                  setIndex(0);
                }}
                className="flex items-center gap-3 w-full p-2 rounded-lg bg-gray-50 hover:bg-gray-100 transition"
              >
                <img
                  src={user?.image || "https://via.placeholder.com/100"}
                  alt="User Avatar"
                  className="w-8 h-8 rounded-full object-cover"
                />
                <span className="text-sm font-medium text-gray-800">
                  {user?.name || "Guest"}
                </span>
                <span className="ml-auto text-gray-400">•••</span>
              </button>
            </li>
          </ul>
        </div>

        {/* </div> */}
      </div>

      {/* loggin */}
      <Login
        handleLog={handelOpenSetting}
        log={openSetting}
        itemIndex={index}
      />

      {/* Contact Us Modal */}
      <ContactUs handleOpen={handleIsOpen} open={isOpen} />
    </>
  );
}

export default Navbar;
