import { useState, useEffect, useRef } from "react";
// import Navbar from "./navbar"

function Layout() {
  const seconds = 89;
  const [count, setCount] = useState(0);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [openLogin, setOpenLogin] = useState(false); // modal state
  const [clicked, setClicked] = useState(false);
  // const [putTime, setTime] = useState({ seconds: 0, minuts: 0, hours: 0 });
  //   const [text, setText] = useState("");
  const [duration, setDuration] = useState(null);
  const [isLipsync, setIsLipsync] = useState(false);
  const [loading, setLoading] = useState(false);
  const [homeImage, setHomeImage] = useState(
    "/images/WhatsApp Image 2025-10-28 at 15.24.30_d2111b9f.jpg",
  );
  const [homeName, setHomeName] = useState("Margaret");

  const [isHearing, setIsHearing] = useState(false);
  const [audioURL, setAudioURL] = useState(null);
  // const [loading, setLoading] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [isListening, setIsListening] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [logs, setLogs] = useState([]);
  const recognitionRef = useRef(null);
  const listeningRef = useRef(false);
  const callActiveRef = useRef(false);
  const currentAudioRef = useRef(null);
  const [sessionFeedback, setSessionFeedback] = useState(null);

  const startListening = async () => {
    if (
      !("webkitSpeechRecognition" in window || "SpeechRecognition" in window)
    ) {
      alert("Speech Recognition not supported in this browser!");
      return;
    }

    try {
      await fetch("http://localhost:4000/api/session/start", {
        method: "POST",
      });
    } catch (error) {
      console.error("Could not start Margaret session:", error);
    }

    setThinking(false);
    setIsListening(true);
    setLogs([]);
    setSessionFeedback(null);
    listeningRef.current = true;
    callActiveRef.current = true;

    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognitionRef.current = recognition;

    const stopForDistress = () => {
      callActiveRef.current = false;
      listeningRef.current = false;
      setIsListening(false);
      setClicked(false);
      setBgColor("bg-green-600");
      setIsRunning(false);
      setIsLipsync(false);
      recognition.stop();
      fetch("http://localhost:4000/api/session/end", { method: "POST" }).catch(
        () => {},
      );
    };

    const resumeListening = () => {
      if (!callActiveRef.current) return;
      listeningRef.current = true;
      window.setTimeout(() => {
        if (!callActiveRef.current || !listeningRef.current) return;
        try {
          recognition.start();
        } catch (error) {
          console.debug("Speech recognition is already active.", error);
        }
      }, 350);
    };

    recognition.onresult = async (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        transcript += event.results[i][0].transcript;
      }
      const isFinal = event.results[event.results.length - 1].isFinal;
      if (!isFinal) return;

      listeningRef.current = false;
      recognition.stop();
      setIsHearing(true);
      setLogs((prev) => [...prev, "You: " + transcript]);

      try {
        const res = await fetch("http://localhost:4000/api/message", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ transcript }),
        });
        const data = await res.json();
        if (!res.ok)
          throw new Error(data.error || `Request failed (${res.status})`);

        setLogs((prev) => [...prev, `Margaret: ${data.reply}`]);
        setIsHearing(false);
        let playbackFinished = false;
        const finishReply = () => {
          if (playbackFinished) return;
          playbackFinished = true;
          setIsLipsync(false);
          if (data.stopRoleplay) stopForDistress();
          else resumeListening();
        };

        if (data.audio_url) {
          const audio = new Audio("http://localhost:4000" + data.audio_url);
          currentAudioRef.current = audio;
          audio.onplaying = () => setIsLipsync(true);
          audio.onended = finishReply;
          audio.onerror = finishReply;
          audio.play().catch((error) => {
            console.error("Margaret audio playback error:", error);
            finishReply();
          });
        } else if (data.reply && "speechSynthesis" in window) {
          const utterance = new SpeechSynthesisUtterance(data.reply);
          utterance.onstart = () => setIsLipsync(true);
          utterance.onend = finishReply;
          utterance.onerror = finishReply;
          window.speechSynthesis.speak(utterance);
        } else {
          finishReply();
        }
      } catch (error) {
        console.error("Error sending to Margaret:", error);
        setLogs((prev) => [...prev, "Connection error: " + error.message]);
        setIsHearing(false);
        resumeListening();
      }
    };

    recognition.onerror = (error) => {
      console.error("Speech recognition error:", error);
      setIsHearing(false);
    };
    recognition.onend = () => {
      if (callActiveRef.current && listeningRef.current) resumeListening();
    };

    try {
      recognition.start();
    } catch (error) {
      console.error("Could not start speech recognition:", error);
      stopForDistress();
    }
  };

  const stopListening = () => {
    callActiveRef.current = false;
    listeningRef.current = false;
    setIsListening(false);
    if (recognitionRef.current) recognitionRef.current.stop();
    if (currentAudioRef.current) currentAudioRef.current.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setIsLipsync(false);
  };
  // async function clearChatMemory() {
  //   try {
  //     const res = await fetch("http://localhost:4000/clear", {
  //       method: "POST",
  //     });
  //     const data = await res.json();
  //     console.log("Server:", data.status); // "Memory cleared"
  //   } catch (err) {
  //     console.error("Error clearing memory:", err);
  //   }
  // }

  const [countTime, setCountTime] = useState({
    seconds: 0,
    minutes: 0,
    hours: 0,
  });

  const [isRunning, setIsRunning] = useState(false); // start/stop state

  useEffect(() => {
    let interval;

    if (isRunning) {
      interval = setInterval(() => {
        setCountTime((prev) => {
          let { seconds, minutes, hours } = prev;
          seconds += 1;
          if (seconds === 60) {
            seconds = 0;
            minutes += 1;
          }

          if (minutes === 60) {
            minutes = 0;
            hours += 1;
          }
          return { seconds, minutes, hours };
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isRunning]);

  const [genderValue, setGenderValue] = useState(1);
  const [bgColor, setBgColor] = useState("bg-green-600");
  const names = [
    ["Ahmed", "Omar", "Ahmad"],
    ["Angena", "Margaret", "Sarah"],
  ];
  const images = [
    [
      "../public/images/bohemian-man-with-his-arms-crossed.jpg",
      "../public/images/man-smiling-with-hands-hips.jpg",
      "../public/images/bohemian-man-with-his-arms-crossed.jpg",
    ],
    [
      "/images/girlImage2.jpg",
      "/images/WhatsApp Image 2025-10-28 at 15.24.30_d2111b9f.jpg",
      "../public/images/women.png",
    ],
  ];

  // Handle change function
  const handleSelect = (e) => {
    const nextGenderValue = e.target.value === "Men" ? 0 : 1;
    setGenderValue(nextGenderValue);
    setHomeImage(images[nextGenderValue][0]);
    setHomeName(names[nextGenderValue][0]);
  };
  const handleImage = (selectedImage, selectedName) => {
    setHomeImage(selectedImage);
    setHomeName(selectedName);
  };

  const changeBgColor = async () => {
    if (clicked) {
      setClicked(false);
      setIsRunning(false);
      setBgColor("bg-green-600");
      stopListening();
      try {
        const res = await fetch("http://localhost:4000/api/session/end", {
          method: "POST",
        });
        const feedback = await res.json();
        if (res.ok) setSessionFeedback(feedback);
      } catch (error) {
        console.error("Could not load session feedback:", error);
      }
      return;
    }

    setClicked(true);
    setCountTime({ seconds: 0, minutes: 0, hours: 0 });
    setIsRunning(true);
    setBgColor("bg-red-600");
    void startListening();
  };

  return (
    <>
      <div className="relative inset-0 flex min-h-screen w-full justify-center bg-transparent dark:bg-black">
        {/* Background Video */}
        {/* <video
                    autoPlay
                    loop
                    muted
                    playsInline
                    className="absolute inset-0 w-full h-full object-cover -z-10"
                >
                    <source src="/images/33194-396036988.mp4" type="video/mp4" />
                </video> */}
        {/* Light: banner | Dark: solid black */}
        <img
          className="absolute inset-0 w-full h-full object-cover -z-10 dark:hidden"
          src="/images/banner-background.webp"
          alt=""
        />

        <div
          className="relative left-1/2 flex shadow-xl rounded-2xl shadow-black/100 bg-white dark:bg-black items-center justify-center transform -translate-x-1/2 border border-gray-500 dark:border-gray-800 w-[90%] max-w-[800px]"
          style={{
            height: "calc(100vh - 0.5in)",
            marginTop: "0.25in",
            marginBottom: "0.25in",
          }}
        >
          {" "}
          {/* Image */}
          {/* <img
                        className="h-140 w-full object-cover rounded-lg"
                        src="/images/man-smiling-with-hands-hips.jpg"
                        alt=""
                    /> */}
          <div className="absolute inset-0 overflow-hidden rounded-2xl">
            <img
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-in-out ${clicked ? "opacity-0" : "opacity-100"}`}
              src={homeImage}
              alt=""
            />
            <video
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-in-out ${clicked && !isLipsync ? "opacity-100" : "opacity-0"}`}
              src="/images/WhatsApp Video 2025-10-28 at 15.07.52_61ee3e89.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            />
            <video
              aria-hidden="true"
              className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-500 ease-in-out ${clicked && isLipsync ? "opacity-100" : "opacity-0"}`}
              src="/images/WhatsApp Video 2025-10-28 at 15.17.04_defc2fa9.mp4"
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
            />
          </div>
          {sessionFeedback && !clicked && (
            <section className="absolute inset-x-3 top-3 bottom-20 z-30 overflow-y-auto rounded-xl bg-white/95 p-4 text-slate-900 shadow-2xl sm:inset-x-6 sm:top-6 sm:p-6">
              <div className="mb-3 flex items-center justify-between gap-3">
                <h2 className="text-xl font-bold">Session feedback</h2>
                <button
                  type="button"
                  className="rounded-md px-3 py-1 text-sm font-semibold text-slate-600 hover:bg-slate-100"
                  onClick={() => setSessionFeedback(null)}
                >
                  Close
                </button>
              </div>
              <p className="mb-4 text-sm">{sessionFeedback.summary}</p>
              <div className="mb-4 grid grid-cols-3 gap-2 text-center">
                {Object.entries(sessionFeedback.scores || {}).map(
                  ([name, score]) => (
                    <div key={name} className="rounded-lg bg-slate-100 p-2">
                      <div className="text-lg font-bold">{score}/5</div>
                      <div className="text-xs capitalize">{name}</div>
                    </div>
                  ),
                )}
              </div>
              {["strengths", "mistakes", "suggestions"].map((section) => (
                <div key={section} className="mb-3">
                  <h3 className="font-semibold capitalize">{section}</h3>
                  <ul className="list-disc pl-5 text-sm">
                    {(sessionFeedback[section] || []).map((item, index) => (
                      <li key={`${section}-${index}`}>{item}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </section>
          )}
          {/* clicked call button */}
          {clicked && (
            <>
              <div
                className={`absolute top-90 left-1/2 transform -translate-x-1/2 p-3    w-40 flex items-center justify-center active:scale-95 transition-transform duration-150`}
              >
                {isHearing && (
                  <div className="text-blue-600 font-semibold mb-2 animate-pulse">
                    Hearing...
                  </div>
                )}
              </div>

              <div
                className={`absolute top-100 left-1/2 transform -translate-x-1/2 p-3    w-40 flex items-center justify-center active:scale-95 transition-transform duration-150`}
              >
                {/* For TSX uncomment the commented types below */}
                <span className="countdown font-mono text-2xl">
                  <span
                    style={
                      {
                        "--value": countTime.hours,
                      } /* as React.CSSProperties */
                    }
                    aria-live="polite"
                  ></span>
                  :
                  <span
                    style={
                      {
                        "--value": countTime.minutes,
                      } /* as React.CSSProperties */
                    }
                    aria-live="polite"
                  ></span>
                  :
                  <span
                    style={
                      {
                        "--value": countTime.seconds,
                      } /* as React.CSSProperties */
                    }
                    aria-live="polite"
                  ></span>
                  {/* <span style={{ "--value": 59 } } aria-live="polite" aria-label={89}></span> */}
                  {/* aria-label={} */}
                </span>
              </div>
            </>
          )}
          {/* Bottom bar: call button + name — anchored to card bottom, responsive (no brittle top-*) */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20 flex flex-col items-center gap-2 rounded-b-2xl bg-gradient-to-t from-black/60 via-black/25 to-transparent px-2 pb-2 pt-8 sm:gap-2.5 sm:pb-3 sm:pt-10 md:pb-4 md:pt-12">
            <div
              onClick={changeBgColor}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  changeBgColor();
                }
              }}
              role="button"
              tabIndex={0}
              aria-label={clicked ? "End call" : "Start call"}
              className={`pointer-events-auto flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-full ${bgColor} p-0 text-white shadow-md transition-transform duration-150 active:scale-95 sm:h-11 sm:w-11 md:h-12 md:w-12 md:shadow-lg touch-manipulation`}
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-3.5 w-3.5 sm:h-4 sm:w-4"
                fill="currentColor"
                viewBox="0 0 16 16"
                aria-hidden
              >
                <path d="M3.654 1.328a.678.678 0 0 0-1.015-.063L1.605 2.3c-.483.484-.661 1.169-.45 1.77a17.6 17.6 0 0 0 4.168 6.608 17.6 17.6 0 0 0 6.608 4.168c.601.211 1.286.033 1.77-.45l1.034-1.034a.678.678 0 0 0-.063-1.015l-2.307-1.794a.68.68 0 0 0-.58-.122l-2.19.547a1.75 1.75 0 0 1-1.657-.459L5.482 8.062a1.75 1.75 0 0 1-.46-1.657l.548-2.19a.68.68 0 0 0-.122-.58z" />
              </svg>
            </div>
            <h1 className="pointer-events-none text-center text-base font-extrabold tracking-wide text-white drop-shadow-md sm:text-lg">
              {homeName}
            </h1>
          </div>
        </div>

        <div className="flex flex-col mt-4 gap-2 items-end ml-auto ">
          <div className="flex flex-row drawer-content mr-17 gap-2">
            <div className="shadow-lg right-17">
              <select
                value={genderValue === 0 ? "Men" : "Women"}
                className="select select-accent w-26"
                onChange={handleSelect}
              >
                <option>Men</option>
                <option>Women</option>
              </select>
            </div>
            {/* For checking output */}
          </div>

          <div
            onClick={() => handleImage(images[genderValue][0], names[genderValue][0])}
            className={`card right-3 w-40 border-2 bg-base-100 shadow-lg transition-colors hover:shadow-2xl ${homeName === names[genderValue][0] ? "border-green-500" : "border-transparent"}`}
          >
            <figure>
              <img className="h-35" src={images[genderValue][0]} alt="Shoes" />
            </figure>
            <div className="flex justify-center">
              <h2 className="card-title">{names[genderValue][0]}</h2>
            </div>
          </div>
          <div
            onClick={() => handleImage(images[genderValue][1], names[genderValue][1])}
            className={`card right-3 w-40 border-2 bg-base-100 shadow-lg transition-colors hover:shadow-2xl ${homeName === names[genderValue][1] ? "border-green-500" : "border-transparent"}`}
          >
            <figure>
              <img className="h-35" src={images[genderValue][1]} alt="Shoes" />
            </figure>
            <div className="flex justify-center">
              <h2 className="card-title">{names[genderValue][1]}</h2>
            </div>
          </div>
          <div
            onClick={() => handleImage(images[genderValue][2], names[genderValue][2])}
            className={`card right-3 w-40 border-2 bg-base-100 shadow-lg transition-colors hover:shadow-2xl ${homeName === names[genderValue][2] ? "border-green-500" : "border-transparent"}`}
          >
            <figure>
              <img className="h-35" src={images[genderValue][2]} alt="Shoes" />
            </figure>

            <div className="flex justify-center">
              <h2 className="card-title">{names[genderValue][2]}</h2>
            </div>
          </div>
        </div>
      </div>

      {/* Login Modal */}
    </>
  );
}

export default Layout;
