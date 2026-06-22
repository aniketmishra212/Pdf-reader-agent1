"use client";
import { useState, useRef, useEffect } from "react";

const ACCENT = "#FF6B35";
const BG = "#0F0F0F";
const SURFACE = "#1A1A1A";
const BORDER = "#2A2A2A";
const TEXT = "#F0EDE8";
const MUTED = "#888";

export default function PDFReaderAgent() {
  const [pdfBase64, setPdfBase64] = useState(null);
  const [pdfName, setPdfName] = useState("");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [pdfLoading, setPdfLoading] = useState(false);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const handleFile = async (file) => {
    if (!file || file.type !== "application/pdf") {
      alert("Sirf PDF files allowed hain!");
      return;
    }
    setPdfLoading(true);
    const reader = new FileReader();
    reader.onload = (e) => {
      const base64 = e.target.result.split(",")[1];
      setPdfBase64(base64);
      setPdfName(file.name);
      setMessages([
        {
          role: "assistant",
          content: `**${file.name}** load ho gaya! 🎉\n\nAb koi bhi sawaal pucho is document ke baare mein.`,
        },
      ]);
      setPdfLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const sendMessage = async () => {
    if (!input.trim() || !pdfBase64 || loading) return;

    const userMsg = { role: "user", content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages.slice(1), // skip welcome msg
          pdfBase64,
        }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "Kuch error aa gaya, dobara try karo." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Network error! Dobara try karo." },
      ]);
    }
    setLoading(false);
  };

  const formatMessage = (text) =>
    text
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\n/g, "<br/>");

  const quickQuestions = [
    "Is document ka summary do",
    "Main points kya hain?",
    "Key findings batao",
    "Important numbers kya hain?",
  ];

  return (
    <div style={{ minHeight: "100vh", background: BG, color: TEXT, fontFamily: "'Inter', system-ui, sans-serif", display: "flex", flexDirection: "column" }}>
      {/* Header */}
      <div style={{ padding: "16px 24px", borderBottom: `1px solid ${BORDER}`, display: "flex", alignItems: "center", gap: "12px", background: SURFACE }}>
        <div style={{ width: "36px", height: "36px", background: ACCENT, borderRadius: "8px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "18px" }}>📄</div>
        <div>
          <div style={{ fontWeight: "700", fontSize: "16px" }}>PDF Reader AI</div>
          <div style={{ fontSize: "12px", color: MUTED }}>{pdfName ? `📄 ${pdfName}` : "Koi PDF upload karo"}</div>
        </div>
        {pdfBase64 && (
          <button onClick={() => { setPdfBase64(null); setPdfName(""); setMessages([]); }}
            style={{ marginLeft: "auto", background: "transparent", border: `1px solid ${BORDER}`, color: MUTED, borderRadius: "6px", padding: "6px 12px", fontSize: "12px", cursor: "pointer" }}>
            New PDF
          </button>
        )}
      </div>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {!pdfBase64 ? (
          <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "24px" }}>
            <div
              onDrop={handleDrop}
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onClick={() => fileInputRef.current?.click()}
              style={{ border: `2px dashed ${dragOver ? ACCENT : BORDER}`, borderRadius: "16px", padding: "48px 32px", textAlign: "center", cursor: "pointer", background: dragOver ? "rgba(255,107,53,0.05)" : "transparent", maxWidth: "400px", width: "100%" }}>
              {pdfLoading ? (
                <div style={{ color: ACCENT, fontSize: "16px" }}>Loading PDF... ⏳</div>
              ) : (
                <>
                  <div style={{ fontSize: "48px", marginBottom: "16px" }}>📤</div>
                  <div style={{ fontSize: "18px", fontWeight: "600", marginBottom: "8px" }}>PDF yahan drop karo</div>
                  <div style={{ color: MUTED, fontSize: "14px", marginBottom: "20px" }}>ya click karke select karo</div>
                  <div style={{ display: "inline-block", background: ACCENT, color: "#fff", padding: "10px 24px", borderRadius: "8px", fontSize: "14px", fontWeight: "600" }}>
                    PDF Upload Karo
                  </div>
                  <div style={{ marginTop: "16px", fontSize: "12px", color: MUTED }}>Any language PDF supported</div>
                </>
              )}
            </div>
            <input ref={fileInputRef} type="file" accept="application/pdf" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
          </div>
        ) : (
          <>
            {/* Chat Messages */}
            <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px", display: "flex", flexDirection: "column", gap: "16px" }}>
              {messages.map((msg, i) => (
                <div key={i} style={{ display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start", gap: "8px", alignItems: "flex-start" }}>
                  {msg.role === "assistant" && (
                    <div style={{ width: "28px", height: "28px", background: ACCENT, borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0, fontSize: "14px" }}>✨</div>
                  )}
                  <div
                    style={{ maxWidth: "80%", padding: "12px 16px", borderRadius: msg.role === "user" ? "16px 16px 4px 16px" : "4px 16px 16px 16px", background: msg.role === "user" ? ACCENT : SURFACE, fontSize: "14px", lineHeight: "1.6", border: msg.role === "assistant" ? `1px solid ${BORDER}` : "none" }}
                    dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
                  />
                </div>
              ))}
              {loading && (
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <div style={{ width: "28px", height: "28px", background: ACCENT, borderRadius: "6px", display: "flex", alignItems: "center", justifyContent: "center", fontSize: "14px" }}>✨</div>
                  <div style={{ padding: "12px 16px", borderRadius: "4px 16px 16px 16px", background: SURFACE, border: `1px solid ${BORDER}`, color: MUTED, fontSize: "14px" }}>
                    Soch raha hoon...
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Quick Questions */}
            {messages.length <= 1 && (
              <div style={{ padding: "0 16px 12px", display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {quickQuestions.map((q, i) => (
                  <button key={i} onClick={() => setInput(q)}
                    style={{ background: "transparent", border: `1px solid ${BORDER}`, color: MUTED, borderRadius: "20px", padding: "6px 14px", fontSize: "12px", cursor: "pointer" }}>
                    {q}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            <div style={{ padding: "12px 16px 16px", borderTop: `1px solid ${BORDER}`, background: SURFACE }}>
              <div style={{ display: "flex", gap: "10px", alignItems: "flex-end", background: BG, border: `1px solid ${BORDER}`, borderRadius: "12px", padding: "10px 12px" }}>
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); } }}
                  placeholder="PDF ke baare mein kuch bhi pucho..."
                  rows={1}
                  style={{ flex: 1, background: "transparent", border: "none", outline: "none", color: TEXT, fontSize: "14px", resize: "none", fontFamily: "inherit", lineHeight: "1.5" }}
                />
                <button onClick={sendMessage} disabled={!input.trim() || loading}
                  style={{ background: input.trim() && !loading ? ACCENT : BORDER, border: "none", borderRadius: "8px", width: "36px", height: "36px", display: "flex", alignItems: "center", justifyContent: "center", cursor: input.trim() && !loading ? "pointer" : "not-allowed", color: "#fff", fontSize: "16px" }}>
                  ➤
                </button>
              </div>
              <div style={{ textAlign: "center", fontSize: "11px", color: "#555", marginTop: "8px" }}>Enter to send • Shift+Enter for new line</div>
            </div>
          </>
        )}
      </div>
      <style>{`* { box-sizing: border-box; } ::-webkit-scrollbar { width: 4px; } ::-webkit-scrollbar-thumb { background: #333; border-radius: 2px; }`}</style>
    </div>
  );
}
