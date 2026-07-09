import { useState } from "react";
import axios from "axios";

function App() {

  const [question, setQuestion] = useState("");
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);

  // STOP GENERATION
  const [controller, setController] = useState(null);

  // SEND MESSAGE
  const sendMessage = async () => {

    if (!question.trim() || loading) return;

    const userMessage = {
      role: "user",
      content: question
    };

    setMessages((prev) => [...prev, userMessage]);

    const currentQuestion = question;

    setQuestion("");
    setLoading(true);

    try {

      const abortController = new AbortController();

      setController(abortController);

      const response = await axios.post(
        "http://127.0.0.1:8000/chat",
        {
          question: currentQuestion
        },
        {
          signal: abortController.signal
        }
      );

      const aiMessage = {
        role: "ai",
        content: response.data.answer
      };

      setMessages((prev) => [...prev, aiMessage]);

    } catch (error) {

      if (error.name === "CanceledError") {

        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            content: "Generation stopped."
          }
        ]);

      } else {

        setMessages((prev) => [
          ...prev,
          {
            role: "ai",
            content: "Backend connection failed"
          }
        ]);
      }
    }

    setLoading(false);
  };

  // STOP BUTTON
  const stopGeneration = () => {

    if (controller) {

      controller.abort();

      setLoading(false);
    }
  };

  // ENTER KEY SUPPORT
  const handleKeyDown = (e) => {

    if (e.key === "Enter" && !loading) {
      sendMessage();
    }
  };

  // PDF UPLOAD
  const handleFileUpload = async (e) => {

    const file = e.target.files[0];

    if (!file) return;

    const formData = new FormData();

    formData.append("file", file);

    try {

      const response = await axios.post(
        "http://127.0.0.1:8000/upload",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data"
          }
        }
      );

      alert(response.data.message);

    } catch (error) {

      console.log(error);

      alert("Upload failed");

    }
  };

  return (

    <div className="h-screen bg-[#0B1120] text-white flex overflow-hidden">

      {/* SIDEBAR */}
      <div className="w-[280px] bg-[#111827] border-r border-slate-800 flex flex-col">

        {/* LOGO */}
        <div className="p-6 border-b border-slate-800">

          <h1 className="text-2xl font-bold">
            AI Assistant
          </h1>

          <p className="text-slate-400 text-sm mt-1">
            Your smart study companion
          </p>

        </div>

        {/* NEW CHAT */}
        <div className="p-4">

          <button
            onClick={() => setMessages([])}
            className="w-full bg-emerald-600 hover:bg-emerald-700 transition-all p-4 rounded-2xl font-semibold"
          >
            + New Chat
          </button>

        </div>

        {/* SIDEBAR ITEMS */}
        <div className="flex-1 overflow-y-auto px-4 space-y-3">

          {/* SEMANTIC SEARCH */}
          <button
            onClick={() => {
              setQuestion("Explain semantic search");
            }}
            className="w-full text-left bg-slate-800 hover:bg-slate-700 transition-all p-4 rounded-2xl cursor-pointer"
          >
            📘 Semantic Search
          </button>

          {/* AI */}
          <button
            onClick={() => {
              setQuestion("What is Artificial Intelligence?");
            }}
            className="w-full text-left bg-slate-800 hover:bg-slate-700 transition-all p-4 rounded-2xl cursor-pointer"
          >
            🤖 Artificial Intelligence
          </button>

          {/* PDF UPLOAD */}
          <label className="bg-slate-800 hover:bg-slate-700 transition-all p-4 rounded-2xl cursor-pointer block">

            📄 Upload Notes

            <input
              type="file"
              accept=".pdf"
              hidden
              onChange={handleFileUpload}
            />

          </label>

        </div>

        {/* FOOTER */}
        <div className="p-5 border-t border-slate-800 text-sm text-slate-400">

          Powered by TinyLlama AI

        </div>

      </div>

      {/* MAIN AREA */}
      <div className="flex-1 flex flex-col">

        {/* HEADER */}
        <div className="p-6 border-b border-slate-800 backdrop-blur-xl">

          <h1 className="text-2xl font-bold">
            AI Student Assistant
          </h1>

        </div>

        {/* CHAT AREA */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {messages.length === 0 && (

            <div className="h-full flex flex-col items-center justify-center text-center">

              <h1 className="text-5xl font-bold mb-5 bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Ask Anything
              </h1>

              <p className="text-slate-400 text-lg">
                Chat with your AI-powered notes assistant
              </p>

            </div>

          )}

          {messages.map((msg, index) => (

            <div
              key={index}
              className={`max-w-[75%] p-5 rounded-3xl text-[15px] leading-relaxed shadow-lg ${
                msg.role === "user"
                  ? "bg-emerald-600 ml-auto"
                  : "bg-slate-800"
              }`}
            >
              {msg.content}
            </div>

          ))}

          {loading && (

            <div className="bg-slate-800 p-5 rounded-3xl w-fit animate-pulse">

              AI is generating response...

            </div>

          )}

        </div>

        {/* INPUT */}
        <div className="p-5 border-t border-slate-800 bg-[#0F172A]">

          <div className="flex items-center gap-3 bg-slate-900 p-3 rounded-3xl border border-slate-700">

            <input
              type="text"
              placeholder="Ask anything..."
              className="flex-1 bg-transparent outline-none text-white px-3 text-lg"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              onKeyDown={handleKeyDown}
            />

            {/* SEND BUTTON */}
            <button
              onClick={sendMessage}
              disabled={loading}
              className="bg-emerald-600 hover:bg-emerald-700 transition-all px-8 py-3 rounded-2xl font-semibold disabled:opacity-50"
            >
              {loading ? "..." : "Send"}
            </button>

            {/* STOP BUTTON */}
            {loading && (

              <button
                onClick={stopGeneration}
                className="bg-red-600 hover:bg-red-700 transition-all px-6 py-3 rounded-2xl font-semibold"
              >
                Stop
              </button>

            )}

          </div>

        </div>

      </div>

    </div>
  );
}

export default App;