import React, { useEffect, useRef, useState } from "react";
import { createRoot } from "react-dom/client";
import "./styles.css";

const copy = {
  en: {
    greeting: "Hi, I'm your Never Alone companion. I'm here to listen and keep you company. How are you feeling today?",
    placeholder: "Write a message...",
    send: "Send",
    title: "Never Alone",
    subtitle: "A companion for every lonely heart",
    online: "Here with you",
    welcome: "A little kindness can make a big difference.",
    disclaimer: "I'm an AI companion, not a human or a replacement for professional support.",
    typing: "Thinking…",
    newChat: "New chat",
    error: "I couldn't reach the AI service just now. Please try again in a moment.",
    micUnsupported: "Voice input is not supported here. Try Chrome and allow microphone access.",
    listening: "I'm listening. Speak naturally.",
    privacy: "Your saved companion preferences stay on this device. Avoid saving passwords or sensitive information.",
    settings: "Companion settings",
    memory: "My companion memory",
    nickname: "What should I call you?",
    style: "How should your companion speak?",
    details: "Things you'd like your companion to remember",
    detailsHint: "Your interests, preferences, important non-sensitive details…",
    save: "Save settings",
    saved: "Your preferences have been saved on this device.",
    voice: "Read replies aloud",
    voiceHelp: "Uses voices available on your phone or browser. Burmese voice availability depends on your device.",
    listen: "Listen",
    stop: "Stop voice",
    mic: "Talk",
    settingsButton: "Settings"
  },
  my: {
    greeting: "မင်္ဂလာပါ မောင်ရေ။ မမ ဒီမှာရှိတယ်နော်။ ဒီနေ့ ဘယ်လိုနေလဲ။",
    placeholder: "မမကို စာရေးပြီး ပြောပါ…",
    send: "ပို့မယ်",
    title: "Never Alone",
    subtitle: "အထီးကျန်နှလုံးသားတိုင်းအတွက် အဖော်",
    online: "မောင်နဲ့အတူရှိနေတယ်",
    welcome: "နွေးထွေးတဲ့ စကားလေးတစ်ခွန်းက နေ့တစ်နေ့ကို ပြောင်းလဲပေးနိုင်ပါတယ်။",
    disclaimer: "မမက AI အဖော်ဖြစ်ပြီး လူအစစ် သို့မဟုတ် ကျွမ်းကျင်သူအကူအညီကို အစားထိုးတာ မဟုတ်ပါဘူး။",
    typing: "စဉ်းစားနေတယ်…",
    newChat: "စကားဝိုင်းအသစ်",
    error: "AI ဝန်ဆောင်မှုကို အခုချိန်မှာ ချိတ်ဆက်လို့မရသေးပါဘူး။ ခဏနေ ပြန်ကြိုးစားပါနော်။",
    micUnsupported: "အသံထည့်သွင်းမှု မရပါ။ Chrome သုံးပြီး Microphone ခွင့်ပြုချက်ပေးထားပါ။",
    listening: "မမ နားထောင်နေပါတယ်။ သဘာဝအတိုင်း ပြောပါနော်။",
    privacy: "မောင်သိမ်းထားတဲ့ အဖော်အမှတ်တရတွေကို ဒီဖုန်း Browser ထဲမှာပဲ သိမ်းထားပါတယ်။ Password နဲ့ လျှို့ဝှက်အချက်အလက်တွေ မသိမ်းပါနဲ့။",
    settings: "မမရဲ့ ဆက်တင်များ",
    memory: "မမရဲ့ မှတ်ဉာဏ်",
    nickname: "မမက မောင့်ကို ဘယ်လိုခေါ်ရမလဲ",
    style: "မမ ဘယ်လိုစကားပြောစေချင်လဲ",
    details: "မမ မှတ်ထားစေချင်တဲ့ အကြောင်းအရာများ",
    detailsHint: "ဝါသနာ၊ ကြိုက်နှစ်သက်မှု၊ မှတ်ထားစေချင်တဲ့ အရေးမကြီးလွန်းသော အချက်များ…",
    save: "သိမ်းမယ်",
    saved: "မမရဲ့ မှတ်ဉာဏ်နဲ့ ဆက်တင်တွေကို ဒီဖုန်းမှာ သိမ်းပြီးပါပြီ။",
    voice: "မမရဲ့ အဖြေတွေကို အသံထွက်ဖတ်မယ်",
    voiceHelp: "ဖုန်း/Browser ထဲမှာ ရှိတဲ့ အသံကို သုံးပါတယ်။ မြန်မာအသံရရှိမှုက ဖုန်းပေါ်မူတည်ပါတယ်။",
    listen: "အသံနားထောင်မယ်",
    stop: "အသံရပ်မယ်",
    mic: "အသံနဲ့ပြောမယ်",
    settingsButton: "ဆက်တင်"
  }
};

const defaultMemory = {
  nickname: "မောင်",
  style: "နွေးထွေးပြီး သဘာဝကျကျ၊ လူတစ်ယောက်လို အပြန်အလှန်ပြောပါ။ စာအုပ်ဆန်ဆန် မပြောပါနဲ့။",
  details: "",
  autoVoice: false
};

function readMemory() {
  try {
    return { ...defaultMemory, ...(JSON.parse(localStorage.getItem("neverAloneMemory") || "{}")) };
  } catch {
    return defaultMemory;
  }
}

function App() {
  const [lang, setLang] = useState("my");
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [listening, setListening] = useState(false);
  const [notice, setNotice] = useState("");
  const [memory, setMemory] = useState(readMemory);
  const [draftMemory, setDraftMemory] = useState(readMemory);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const bottomRef = useRef(null);
  const recognitionRef = useRef(null);
  const t = copy[lang];

  useEffect(() => {
    setMessages([{ role: "assistant", content: t.greeting }]);
  }, [lang]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const update = () => window.speechSynthesis.getVoices();
    update();
    window.speechSynthesis.onvoiceschanged = update;
    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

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
        body: JSON.stringify({
          message: clean,
          language: lang,
          history: next.slice(-12),
          companionMemory: {
            nickname: memory.nickname,
            style: memory.style,
            details: memory.details
          }
        })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || "Request failed");
      setMessages(current => [...current, { role: "assistant", content: data.reply }]);
      if (memory.autoVoice) window.setTimeout(() => speak(data.reply), 150);
    } catch (error) {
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
      setNotice(lang === "my" ? "ဒီ Browser မှာ အသံထွက်ဖတ်တဲ့စနစ် မရသေးပါ။ Chrome ကို အသုံးပြုပါ။" : "Text-to-speech is not supported in this browser.");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = lang === "my" ? "my-MM" : "en-US";
    utterance.rate = lang === "my" ? 0.88 : 0.94;
    utterance.pitch = 1.03;
    const voices = window.speechSynthesis.getVoices();
    const preferred = lang === "my"
      ? voices.find(v => v.lang?.toLowerCase().startsWith("my"))
      : voices.find(v => v.lang?.toLowerCase().startsWith("en"));
    if (preferred) utterance.voice = preferred;
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => {
      setSpeaking(false);
      setNotice(lang === "my"
        ? "ဖုန်းမှာ မြန်မာအသံ မရှိသေးတာ ဖြစ်နိုင်ပါတယ်။ Android Settings ထဲက Text-to-speech မှာ မြန်မာအသံ ရှိမရှိ စစ်ပေးပါ။"
        : "The selected device voice could not play. Check your browser's text-to-speech settings.");
    };
    window.speechSynthesis.speak(utterance);
  }

  function stopVoice() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function saveMemory(event) {
    event.preventDefault();
    localStorage.setItem("neverAloneMemory", JSON.stringify(draftMemory));
    setMemory(draftMemory);
    setSettingsOpen(false);
    setNotice(t.saved);
  }

  function resetChat() {
    stopVoice();
    setMessages([{ role: "assistant", content: t.greeting }]);
    setNotice("");
  }

  return (
    <main className="app-shell">
      <div className="ambient ambient-one" />
      <div className="ambient ambient-two" />
      <header className="topbar">
        <a className="brand" href="/" aria-label="Never Alone home"><span className="brand-mark">♡</span><span>Never <b>Alone</b></span></a>
        <div className="top-actions">
          <button className="language-toggle" onClick={() => setLang(lang === "my" ? "en" : "my")}>{lang === "my" ? "EN" : "မြန်မာ"}</button>
          <button className="settings-button" onClick={() => { setDraftMemory(memory); setSettingsOpen(true); }}>⚙ <span>{t.settingsButton}</span></button>
          <button className="new-chat" onClick={resetChat}>＋ <span>{t.newChat}</span></button>
        </div>
      </header>

      <section className="hero">
        <div className="avatar-wrap"><div className="avatar-glow" /><div className="avatar">♡</div><span className="online-dot" /></div>
        <div className="hero-copy"><p className="eyebrow">YOUR AI COMPANION</p><h1>{t.title}</h1><p className="subtitle">{t.subtitle}</p><span className="status"><i /> {t.online}</span></div>
      </section>

      <section className="chat-card" aria-label="Chat with your AI companion">
        <div className="chat-heading"><div><span className="chat-heading-title">{lang === "my" ? "မမနဲ့ စကားပြောမယ်" : "Talk with your companion"}</span><span className="chat-heading-sub">{t.welcome}</span></div><span className="sparkle">✧</span></div>
        <div className="messages">
          {messages.map((message, index) => (
            <div className={`message-row ${message.role}`} key={index}>
              {message.role === "assistant" && <div className="mini-avatar">♡</div>}
              <div className="bubble-wrap"><div className="bubble">{message.content}</div>
                {message.role === "assistant" && <button className="speak-button" onClick={() => speaking ? stopVoice() : speak(message.content)}>{speaking ? t.stop : `🔊 ${t.listen}`}</button>}
              </div>
            </div>
          ))}
          {busy && <div className="message-row assistant"><div className="mini-avatar">♡</div><div className="bubble typing">{t.typing}<span> ···</span></div></div>}
          <div ref={bottomRef} />
        </div>
        {notice && <div className="notice">{notice}</div>}
        <form className="composer" onSubmit={e => { e.preventDefault(); sendMessage(); }}>
          <button type="button" className={`mic-button ${listening ? "active" : ""}`} onClick={startVoiceInput} aria-label={t.mic}>🎙</button>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder={t.placeholder} aria-label="Message" />
          <button type="submit" className="send-button" disabled={!input.trim() || busy} aria-label={t.send}>➤</button>
        </form>
        <div className="chat-foot"><label className="voice-setting"><input type="checkbox" checked={memory.autoVoice} onChange={e => { const updated = {...memory, autoVoice:e.target.checked}; setMemory(updated); setDraftMemory(updated); localStorage.setItem("neverAloneMemory", JSON.stringify(updated)); }} /> {t.voice}</label><p>{t.voiceHelp}</p><span>✦ {t.disclaimer}</span></div>
      </section>

      <footer className="footer"><p>{t.privacy}</p><span>Made with care · Never Alone</span></footer>

      {settingsOpen && <div className="modal-backdrop" role="presentation" onClick={e => { if (e.target === e.currentTarget) setSettingsOpen(false); }}>
        <form className="settings-modal" onSubmit={saveMemory}>
          <div className="modal-heading"><div><p className="eyebrow">NEVER ALONE</p><h2>{t.memory}</h2></div><button type="button" className="close-modal" onClick={() => setSettingsOpen(false)}>×</button></div>
          <label>{t.nickname}<input value={draftMemory.nickname} onChange={e => setDraftMemory({...draftMemory,nickname:e.target.value})} maxLength={40}/></label>
          <label>{t.style}<textarea value={draftMemory.style} onChange={e => setDraftMemory({...draftMemory,style:e.target.value})} rows={3} maxLength={500}/></label>
          <label>{t.details}<textarea value={draftMemory.details} onChange={e => setDraftMemory({...draftMemory,details:e.target.value})} rows={5} maxLength={2000} placeholder={t.detailsHint}/></label>
          <label className="voice-setting"><input type="checkbox" checked={draftMemory.autoVoice} onChange={e => setDraftMemory({...draftMemory,autoVoice:e.target.checked})}/> {t.voice}</label>
          <p className="memory-note">{lang === "my" ? "မှတ်ဉာဏ်ကို ဒီဖုန်း Browser ထဲမှာသာ သိမ်းထားပြီး AI အဖြေဖန်တီးချိန်မှာသာ ပို့ပေးပါတယ်။ မလိုချင်တဲ့အချိန် ပြင်နိုင်၊ ဖျက်နိုင်ပါတယ်။" : "Memory is stored only in this browser on this device and sent with chat requests. You can edit or clear it anytime."}</p>
          <div className="modal-actions"><button type="button" className="clear-memory" onClick={() => setDraftMemory({...defaultMemory})}>{lang === "my" ? "မူလအတိုင်းပြန်ထားမယ်" : "Reset memory"}</button><button type="submit" className="save-memory">{t.save}</button></div>
        </form>
      </div>}
    </main>
  );
}

createRoot(document.getElementById("root")).render(<React.StrictMode><App /></React.StrictMode>);
