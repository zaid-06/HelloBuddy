import React from "react";
import { Users, Target, Heart, Award } from "lucide-react";

export default function About() {
  localStorage.setItem("conversationMod", "");
  //

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white px-6 py-12 text-gray-800 transition-colors duration-200 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 dark:text-slate-200">
      {/* 🏢 Header Section */}
      <div className="mx-auto max-w-5xl text-center">
        <h1 className="mb-4 text-4xl font-bold text-gray-900 dark:text-slate-50 sm:text-5xl">
          About{" "}
          <span className="text-cyan-600 dark:text-cyan-400">HelloBuddy </span>
        </h1>
        <p className="mx-auto max-w-2xl text-lg text-gray-600 dark:text-slate-400">
          We built this platform to help you improve your English through real
          conversations.
        </p>
      </div>

      {/* 👥 Team & Vision Section */}
      <div className="mx-auto mt-16 grid max-w-6xl grid-cols-1 items-center gap-10 md:grid-cols-2">
        <div className="flex flex-col gap-5">
          <h2 className="flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-slate-100">
            <Target className="h-6 w-6 text-cyan-600 dark:text-cyan-400" /> Our
            Mission
          </h2>
          <p className="leading-relaxed text-gray-600 dark:text-slate-400">
            If you make a mistake while conversation, our AI assistant will
            first correct your sentence — then reply and continue the
            conversation with you.
          </p>
          <h2 className="mt-6 flex items-center gap-2 text-2xl font-semibold text-gray-900 dark:text-slate-100">
            <Heart className="h-6 w-6 text-pink-500 dark:text-pink-400" /> Our
            Values
          </h2>
          <ul className="ml-6 list-disc space-y-2 text-gray-600 marker:text-cyan-600 dark:text-slate-400 dark:marker:text-cyan-500">
            <li>Transparency & Trust</li>
            <li>Innovation with Purpose</li>
            <li>Empathy & Inclusion</li>
            <li>Excellence in Execution</li>
          </ul>
        </div>

        {/* 🖼️ Image or Illustration */}
        <div className="flex justify-center">
          <img
            src="/images/WhatsApp Image 2025-10-16 at 20.30.57_3d4a5828.jpg"
            alt="Team working together"
            className="w-full max-w-md rounded-2xl border border-gray-200/80 object-cover shadow-lg dark:border-slate-700/80 dark:shadow-black/40"
          />
        </div>
      </div>

      {/* 🌟 Achievements Section */}
      <div className="mx-auto mt-20 max-w-5xl text-center">
        <h2 className="mb-8 text-3xl font-bold text-gray-900 dark:text-slate-100">
          Our Achievements
        </h2>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-4">
          {[
            {
              icon: (
                <Users className="h-8 w-8 text-cyan-600 dark:text-cyan-400" />
              ),
              title: "10k+ Users",
              desc: "Trusted by users worldwide",
            },
            {
              icon: (
                <Award className="h-8 w-8 text-yellow-500 dark:text-amber-400" />
              ),
              title: "5+ Awards",
              desc: "Recognized for innovation",
            },
            {
              icon: (
                <Heart className="h-8 w-8 text-pink-500 dark:text-pink-400" />
              ),
              title: "100% Passion",
              desc: "Driven by love for what we do",
            },
            {
              icon: (
                <Target className="h-8 w-8 text-green-600 dark:text-emerald-400" />
              ),
              title: "Global Reach",
              desc: "Expanding across 15+ countries",
            },
          ].map((card, i) => (
            <div
              key={i}
              className="flex flex-col items-center rounded-xl border border-gray-100 bg-white p-6 shadow-sm transition hover:shadow-md dark:border-slate-700/90 dark:bg-slate-800/80 dark:shadow-none dark:hover:border-slate-600 dark:hover:bg-slate-800"
            >
              {card.icon}
              <h3 className="mt-3 text-lg font-semibold text-gray-900 dark:text-slate-100">
                {card.title}
              </h3>
              <p className="mt-1 text-sm text-gray-500 dark:text-slate-500">
                {card.desc}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* 💬 Footer */}
      <div className="mx-auto mt-16 max-w-4xl border-t border-gray-200 pt-6 text-center text-gray-500 dark:border-slate-700 dark:text-slate-500">
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="font-semibold text-cyan-600 dark:text-cyan-400">
            HelloBudy
          </span>
          . All rights reserved.
        </p>
      </div>
    </div>
  );
}
