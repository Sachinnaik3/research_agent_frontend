import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeRaw from "rehype-raw";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL;

function App() {
  const [query, setQuery] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setContent("");

    try {
      const res = await fetch(`${API_URL}/research`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ topic: query }),
      });

      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }

      const data = await res.json();
      setContent(data.response);

    } catch (err) {
      console.error("Error:", err);
      alert("Error generating blog. Check backend logs.");
    }

    setLoading(false);
  };

  return (
    <div className="app">
      
      {/* HEADER */}
      <div className="header">
        <h1>AI Blog Generator</h1>
      </div>

      {/* MAIN */}
      <div className="main">

        {/* INPUT AREA */}
        <div className="inputSection">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Ask anything... (e.g. AI in cybersecurity)"
            onKeyDown={(e) => {
              if (e.key === "Enter") handleSubmit();
            }}
          />

          <button onClick={handleSubmit} disabled={loading}>
            {loading ? "Generating..." : "Generate"}
          </button>
        </div>

        {/* OUTPUT */}
        <div className="chatContainer">

          {loading && (
            <div className="thinking">
              🤖 Thinking... generating your blog
            </div>
          )}

          {content && (
            <div className="responseCard">

              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeRaw]}
                components={{
                  img: ({ node, ...props }) => {
                    let src = props.src || "";

                    // ✅ Use dynamic backend URL
                    if (src.startsWith("images/")) {
                      src = `${API_URL}/${src}`;
                    }

                    return (
                      <img
                        src={src}
                        alt={props.alt || ""}
                        loading="lazy"
                      />
                    );
                  }
                }}
              >
                {content}
              </ReactMarkdown>

            </div>
          )}

        </div>
      </div>
    </div>
  );
}

export default App;