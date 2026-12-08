import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const copy = {
  en: {
    greeting: "Hi, I'm your Never Alone companion. I'm here to listen, chat, and keep you company. How are you feeling today?",
    placeholder: "Write a message...",
    send: "Send",
    title: "Never Alone",
    subtitle: "A companion for every lonely heart",
    online: "Here with you",
    welcome: "A little kindness can make a big difference.",
    disclaimer: "I'm an AI companion, not a human or a replacement for professional support.",
    voiceOn: "Speak",
    voiceOff: "Listening…",
    typing: "Thinking…",
    newChat: "New chat",
    error: "I couldn't reach the AI service just now. Please try again in a moment.",
    setup: "AI service is not connected yet. Add GEMINI_API_KEY to the server environment to enable AI replies.",
    micUnsupported: "Voice input is not supported in this browser. Try Chrome.",
    listening: "I'm listening. Speak naturally.",
    privacy: "This demo keeps chat history only in this browser tab. Avoid sharing passwords or sensitive personal information."
  },
  my: {
    greeting: "မင်္ဂလာပါ မောင်ရေ။ မမက နားထောင်ပေးဖို့၊ စကားပြောဖို့နဲ့ အဖော်ပြုပေးဖို့ ဒီမှာရှိနေပါတယ်။ ဒီနေ့ ဘယ်လိုခံစားနေရလဲ။",
    placeholder: "မမကို စာရေးပြီး ပြောပါ…",
    send: "ပို့မယ်",
    title: "Never Alone",
    subtitle: "အထီးကျန်နှလုံးသားတိုင်းအတွက် အဖော်",
    online: "မောင်နဲ့အတူရှိနေတယ်",
    welcome: "နွေးထွေးတဲ့ စကားလေးတစ်ခွန်းက နေ့တစ်နေ့ကို ပြောင်းလဲပေးနိုင်ပါတယ်။",
    disclaimer: "မမက AI အဖော်ဖြစ်ပြီး လူအစစ် သို့မဟုတ် ကျွမ်းကျင်သူအကူအညီကို အစားထိုးတာ မဟုတ်ပါဘူး။",
    voiceOn: "အသံနဲ့ပြောမယ်",
    voiceOff: "နားထောင်နေတယ်…",
    typing: "စဉ်းစားနေတယ်…",
    newChat: "စကားဝိုင်းအသစ်",
    error: "AI ဝန်ဆောင်မှုကို အခုချိန်မှာ ချိတ်ဆက်လို့မရသေးပါဘူး။ ခဏနေ ပြန်ကြိုးစားပါနော်။",
    setup: "AI ကို မချိတ်ဆက်ရသေးပါ။ AI အဖြေများရဖို့ Server မှာ GEMINI_API_KEY ထည့်ပေးပါ။",
    micUnsupported: "ဒီ Browser မှာ အသံထည့်သွင်းမှု မရနိုင်သေးပါ။ Chrome ကို အသုံးပြုကြည့်ပါ။",
    listening: "မမ နားထောင်နေပါတယ်။ သဘာဝအတိုင်း ပြောပါနော်။",
    privacy: "ဒီစမ်းသပ်ဗားရှင်းမှာ စကားဝိုင်းကို ဒီ Browser Tab ထဲမှာပဲ ယာယီထားပါတယ်။ Password နဲ့ ကိုယ်ရေးကိုယ်တာအရေးကြီးအချက်အလက်တွေ မပို့ပါနဲ့။"
  }
};

function App() {
  const [lang, setLang] = useState("my");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const t = copy[lang];

  useEffect(() => {
    setMessages([{ role: "assistant", content: t.greeting }]);
  }, [lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function sendMessage(text = input) {
    const clean = text.trim();
    if (!clean || busy) return;
    const next = [...messages, { role: "user", content: clean }];
    setMessages(next);
    setInput("");
    setBusy(true);
    setNotice("");
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: clean, language: lang, history: next.slice(-12) })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        if (response.status === 503 && data.setupRequired) setNotice(t.setup);
        else throw new Error(data.error || "Request failed");
      } else {
        setMessages(current => [...current, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setMessages(current => [...current, { role: "assistant", content: t.error }]);
    } finally {
      setBusy(false);
    }
  }

  function startVoiceInput() {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setNotice(t.micUnsupported);
      return;
    }
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = lang === "my" ? "my-MM" : "en-US";
    recognition.interimResults = true;
    recognition.continuous = false;
    recognition.onstart = () => { setListening(true); setNotice(t.listening); };
    recognition.onresult = event => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i++) transcript += event.results[i][0].transcript;
      setInput(transcript);
    };
    recognition.onerror = () => { setListening(false); setNotice(t.micUnsupported); };
    recognition.onend = () => setListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  }

  function speak(text) {
    if (!("speechSynthesis" in window)) {
      setNotice("Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "my" ? "my-MM" : "en-US";
    utterance.rate = 0.94;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find(v => lang === "my" ? v.lang.toLowerCase().startsWith("my") : v.lang.toLowerCase().startsWith("en"));
    if (preferred) utterance.voice = preferred;
    window.speechSynthesis.speak(utterance);
  }

  function resetChat() {
    window.speechSynthesis?.cancel();
    setMessages([{ role: "assistant", content: t.greeting }]);
    setNotice("");
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="Never Alone home">
          <span className="brand-mark">♡</span>
          <span>Never <b>Alone</b></span>
        </a>
        <div className="top-actions">
          <button className="language-toggle" onClick={() => setLang(lang === "my" ? "en" : "my")}>
            {lang === "my" ? "EN" : "မြန်မာ"}
          </button>
          <button className="new-chat" onClick={resetChat}>＋ <span>{t.newChat}</span></button>
        </div>
      </header>

      <section className="hero">
        <div className="avatar-wrap">
          <div className="avatar-glow" />
          <div className="avatar">♡</div>
          <span className="online-dot" />
        </div>
        <div className="hero-copy">
          <p className="eyebrow">YOUR AI COMPANION</p>
          <h1>{t.title}</h1>
          <p className="subtitle">{t.subtitle}</p>
          <span className="status"><i /> {t.online}</span>
        </div>
      </section>

      <section className="chat-card" aria-label="Chat with your AI companion">
        <div className="chat-heading">
          <div><span className="chat-heading-title">{lang === "my" ? "မမနဲ့ စကားပြောမယ်" : "Talk with your companion"}</span><span className="chat-heading-sub">{t.welcome}</span></div>
          <span className="sparkle">✧</span>
        </div>
        <div className="messages">
          {messages.map((message, index) => (
            <div className={`message-row ${message.role}`} key={index}>
              {message.role === "assistant" && <div className="mini-avatar">♡</div>}
              <div className="bubble-wrap">
                <div className="bubble">{message.content}</div>
                {message.role === "assistant" && <button className="speak-button" onClick={() => speak(message.content)}>🔊 {lang === "my" ? "အသံနားထောင်မယ်" : "Listen"}</button>}
              </div>
            </div>
          ))}
          {busy && <div className="message-row assistant"><div className="mini-avatar">♡</div><div className="bubble typing">{t.typing}<span> ···</span></div></div>}
          <div ref={bottomRef} />
        </div>
        {notice && <div className="notice">{notice}</div>}
        <form className="composer" onSubmit={e => { e.preventDefault(); sendMessage(); }}>
          <button type="button" className={`mic-button ${listening ? "active" : ""}`} onClick={startVoiceInput} aria-label="Voice input">🎙</button>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder={t.placeholder} aria-label="Message" />
          <button type="submit" className="send-button" disabled={!input.trim() || busy} aria-label={t.send}>➤</button>
        </form>
        <div className="chat-foot"><span>✦ {t.disclaimer}</span></div>
      </section>

      <footer className="footer">
        <p>{t.privacy}</p>
        <span>Made with care · Never Alone</span>
      </footer>
    </main>
  );
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);