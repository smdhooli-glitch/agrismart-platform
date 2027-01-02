(function () {
  // Replace with your deployed Supabase Edge Function URL
  const AI_ENDPOINT = "https://bfkjmukvbspymkqibyav.supabase.co/functions/v1/ask-ai";

  // 1. Styles (Floating button, chat box, mic pulse animation)
  const style = document.createElement('style');
  style.textContent = `
    #aiFab {
      position: fixed;
      bottom: 24px;
      right: 24px;
      width: 58px;
      height: 58px;
      border-radius: 50%;
      background: linear-gradient(135deg, #064e3b 0%, #16a34a 100%);
      color: white;
      border: 2px solid rgba(255,255,255,0.65);
      font-size: 1.6rem;
      box-shadow: 0 8px 24px rgba(6, 78, 59, 0.35);
      cursor: pointer;
      z-index: 2000;
      display: grid;
      place-items: center;
      transition: transform 0.2s ease;
    }
    #aiFab:hover { transform: scale(1.08); }

    #aiChatBox {
      display: none;
      position: fixed;
      bottom: 92px;
      right: 24px;
      width: 350px;
      max-width: calc(100vw - 32px);
      background: white;
      border-radius: 18px;
      box-shadow: 0 14px 40px rgba(0,0,0,0.22);
      border: 1px solid rgba(21,128,61,0.2);
      overflow: hidden;
      z-index: 2000;
      flex-direction: column;
    }
    .ai-header {
      background: linear-gradient(120deg, #064e3b, #15803d);
      color: white;
      padding: 12px 15px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-weight: 700;
      font-size: 0.94rem;
    }
    .ai-header button {
      background: none;
      border: none;
      color: white;
      font-size: 1.1rem;
      cursor: pointer;
    }
    #aiMessages {
      height: 270px;
      overflow-y: auto;
      padding: 12px;
      background: #f8fafc;
      font-size: 0.85rem;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .ai-msg {
      padding: 8px 11px;
      border-radius: 12px;
      max-width: 88%;
      line-height: 1.44;
    }
    .ai-msg.bot {
      background: #dcfce7;
      color: #064e3b;
      align-self: flex-start;
      border-bottom-left-radius: 4px;
    }
    .ai-msg.user {
      background: #0f5132;
      color: white;
      align-self: flex-end;
      border-bottom-right-radius: 4px;
    }
    .ai-chips {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      padding: 8px 10px 4px;
      background: white;
      border-top: 1px solid #e2e8f0;
    }
    .ai-chip {
      background: #f0fdf4;
      color: #15803d;
      border: 1px solid #bbf7d0;
      border-radius: 99px;
      padding: 4px 10px;
      font-size: 0.74rem;
      font-weight: 600;
      cursor: pointer;
    }
    .ai-chip:hover { background: #dcfce7; }
    .ai-input-row {
      display: flex;
      padding: 8px 10px 10px;
      background: white;
      gap: 6px;
      align-items: center;
    }
    #aiMicBtn {
      background: #e2e8f0;
      color: #0f172a;
      border: none;
      padding: 8px 10px;
      border-radius: 10px;
      font-size: 1rem;
      cursor: pointer;
    }
    #aiMicBtn.listening {
      background: #dc2626;
      color: white;
      animation: micPulse 1.2s infinite;
    }
    @keyframes micPulse {
      0% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0.6); }
      70% { box-shadow: 0 0 0 10px rgba(220, 38, 38, 0); }
      100% { box-shadow: 0 0 0 0 rgba(220, 38, 38, 0); }
    }
    .ai-input-row input {
      flex: 1;
      padding: 8px 11px;
      border: 1.5px solid #cbd5e1;
      border-radius: 10px;
      font-size: 0.86rem;
    }
    .ai-input-row #aiSendBtn {
      background: #15803d;
      color: white;
      border: none;
      padding: 8px 13px;
      border-radius: 10px;
      font-weight: 700;
      cursor: pointer;
    }
  `;
  document.head.appendChild(style);

  // 2. Multilingual UI labels + Offline fallback rules
  const aiData = {
    en: {
      title: "🤖 AgriSmart Gemini AI",
      placeholder: "Ask anything or tap 🎤...",
      send: "Send",
      thinking: "⏳ Thinking...",
      welcome: "Hi! Ask me any farming question—like when to harvest wheat, how to manage waterlogged soil, or tap 🎤 to speak.",
      chips: ["When to harvest wheat?", "Best time for tomato?", "Too much water in soil"],
      fallback: "Offline mode: Try checking the Crop Advisor sliders, or ask about soil pH, Fall Armyworm, neem oil, or urea.",
      rules: [
        { keys: ["ph", "acid", "alkaline"], ans: "Most crops prefer pH 6.0–7.5. Add lime if acidic (< 5.5), or gypsum and compost if alkaline (> 8.0)." },
        { keys: ["armyworm", "pest", "worm"], ans: "For Fall Armyworm, inspect leaf whorls early and spray neem oil (3–5 ml/litre) or use pheromone traps." },
        { keys: ["water", "waterlog", "flood"], ans: "Drain excess water immediately by opening field channels, avoid walking in soggy soil, and wait before applying urea." },
        { keys: ["neem"], ans: "Mix 3–5 ml neem oil + 1 ml mild liquid soap per litre of water (45–75 ml per 15 L pump). Spray in the evening." }
      ]
    },
    kn: {
      title: "🤖 ಅಗ್ರಿಸ್ಮಾರ್ಟ್ Gemini AI",
      placeholder: "ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ ಅಥವಾ 🎤 ಒತ್ತಿ...",
      send: "ಕಳುಹಿಸಿ",
      thinking: "⏳ ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ...",
      welcome: "ನಮಸ್ಕಾರ! ಗೋಧಿ ಕೊಯ್ಲು, ಟೊಮೆಟೊ ಬೆಳೆಯುವ ಸಮಯ, ಅಥವಾ ಮಣ್ಣಿನಲ್ಲಿ ಹೆಚ್ಚು ನೀರಾದರೆ ಏನು ಮಾಡಬೇಕು ಎಂಬ ಯಾವುದೇ ಪ್ರಶ್ನೆ ಕೇಳಿ.",
      chips: ["ಗೋಧಿ ಕೊಯ್ಲು ಯಾವಾಗ?", "ಟೊಮೆಟೊ ಬೆಳೆಯುವ ಸಮಯ", "ಹೆಚ್ಚು ನೀರಾದರೆ ಏನು ಮಾಡಬೇಕು?"],
      fallback: "ಆಫ್‌ಲೈನ್ ಮೋಡ್: ದಯವಿಟ್ಟು 'ಬೆಳೆ ಸಲಹೆಗಾರ' ಸ್ಲೈಡರ್‌ಗಳನ್ನು ಬಳಸಿ ಅಥವಾ pH, ಸೈನಿಕ ಹುಳು, ಬೇವಿನ ಎಣ್ಣೆ ಬಗ್ಗೆ ಕೇಳಿ.",
      rules: [
        { keys: ["ph", "ಆಮ್ಲ"], ans: "ಹೆಚ್ಚಿನ ಬೆಳೆಗಳಿಗೆ pH 6.0–7.5 ಉತ್ತಮ. ಹುಳಿಯಾಗಿದ್ದರೆ ಸುಣ್ಣ, ಕ್ಷಾರವಾಗಿದ್ದರೆ ಜಿಪ್ಸಮ್ ಮತ್ತು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಬಳಸಿ." },
        { keys: ["ಸೈನಿಕ", "ಹುಳು", "ಕೀಟ"], ans: "ಸೈನಿಕ ಹುಳು ನಿಯಂತ್ರಣಕ್ಕೆ ಬೆಳಿಗ್ಗೆ ಸುಳಿ ಪರಿಶೀಲಿಸಿ ಬೇವಿನ ಎಣ್ಣೆ (3–5 ಮಿ.ಲೀ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ." },
        { keys: ["ನೀರು", "water"], ans: "ಹೆಚ್ಚುವರಿ ನೀರು ಹೊರಹೋಗಲು ಕಾಲುವೆಗಳನ್ನು ತೆರೆಯಿರಿ ಮತ್ತು ನೀರು ನಿಂತಿರುವಾಗ ಯೂರಿಯಾ ಹಾಕಬೇಡಿ." }
      ]
    },
    hi: {
      title: "🤖 एग्रीस्मार्ट Gemini AI",
      placeholder: "कुछ भी पूछें या 🎤 दबाएँ...",
      send: "भेजें",
      thinking: "⏳ सोच रहा हूँ...",
      welcome: "नमस्ते! गेहूँ की कटाई, टमाटर उगाने का सही समय, या खेत में अधिक पानी होने पर क्या करें—कोई भी प्रश्न पूछें।",
      chips: ["गेहूँ की कटाई कब करें?", "टमाटर लगाने का समय?", "मिट्टी में ज्यादा पानी"],
      fallback: "ऑफ़लाइन मोड: कृपया 'फसल सलाहकार' स्लाइडर का उपयोग करें या pH, आर्मीवर्म, नीम तेल के बारे में पूछें।",
      rules: [
        { keys: ["ph", "मिट्टी"], ans: "अधिकतर फसलों के लिए pH 6.0–7.5 सही है। अम्लीय हो तो चूना और क्षारीय हो तो जिप्सम व गोबर खाद मिलाएँ।" },
        { keys: ["आर्मीवर्म", "कीट"], ans: "फॉल आर्मीवर्म के लिए सुबह पत्तियों की जांच करें और नीम तेल (3–5 ml/लीटर) का छिड़काव करें।" },
        { keys: ["पानी", "water"], ans: "अतिरिक्त पानी निकालने के लिए तुरंत नालियाँ खोलें और जलभराव में यूरिया न डालें।" }
      ]
    }
  };

  // 3. Inject UI into page
  const container = document.createElement('div');
  container.innerHTML = `
    <button id="aiFab" type="button" title="AgriSmart Gemini AI">🤖</button>
    <div id="aiChatBox">
      <div class="ai-header">
        <span id="aiTitle">🤖 AgriSmart Gemini AI</span>
        <button type="button" id="aiCloseBtn">✕</button>
      </div>
      <div id="aiMessages"></div>
      <div class="ai-chips" id="aiChips"></div>
      <div class="ai-input-row">
        <button type="button" id="aiMicBtn" title="Speak your question">🎤</button>
        <input type="text" id="aiInput" placeholder="Ask anything..." />
        <button type="button" id="aiSendBtn">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  function currentLang() {
    return (typeof state !== 'undefined' && state.lang && aiData[state.lang]) ? state.lang : 'en';
  }

  function refreshAiUI() {
    const a = aiData[currentLang()];
    document.getElementById('aiTitle').textContent = a.title;
    document.getElementById('aiInput').placeholder = a.placeholder;
    document.getElementById('aiSendBtn').textContent = a.send;
    const chipsEl = document.getElementById('aiChips');
    chipsEl.innerHTML = a.chips.map(c => `<button type="button" class="ai-chip">${c}</button>`).join('');
    chipsEl.querySelectorAll('.ai-chip').forEach(btn => {
      btn.onclick = () => {
        document.getElementById('aiInput').value = btn.textContent;
        sendAiMsg(false);
      };
    });
    const msgs = document.getElementById('aiMessages');
    if (msgs.children.length === 0) {
      msgs.innerHTML = `<div class="ai-msg bot">${a.welcome}</div>`;
    }
  }

  function toggleAiChat() {
    const box = document.getElementById('aiChatBox');
    const isOpen = box.style.display === 'flex';
    box.style.display = isOpen ? 'none' : 'flex';
    if (!isOpen) refreshAiUI();
  }

  const speechLangMap = { en: 'en-IN', kn: 'kn-IN', hi: 'hi-IN' };
  function speakReply(htmlText) {
    if (!('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const plain = htmlText.replace(/<[^>]*>/g, '').replace(/\*/g, '');
    const utter = new SpeechSynthesisUtterance(plain);
    utter.lang = speechLangMap[currentLang()] || 'en-IN';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  }

  async function sendAiMsg(shouldSpeak = false) {
    const input = document.getElementById('aiInput');
    const text = input.value.trim();
    if (!text) return;
    const msgs = document.getElementById('aiMessages');
    msgs.innerHTML += `<div class="ai-msg user">${text}</div>`;
    input.value = '';

    const lang = currentLang();
    const a = aiData[lang];
    const ph = document.getElementById('soilPh')?.value || 6.5;
    const temp = document.getElementById('temp')?.value || 26;
    const soil = (typeof state !== 'undefined' && state.soil) ? state.soil : 'black';
    const water = (typeof state !== 'undefined' && state.water) ? state.water : 'high';
    const season = (typeof state !== 'undefined' && state.season) ? state.season : 'kharif';
    let alertCount = 0;
    try { alertCount = JSON.parse(localStorage.getItem('agriSmartReports') || '[]').length; } catch (e) {}
    const liveContext = `Soil pH: ${ph}, Temp: ${temp}°C, Soil type: ${soil}, Water: ${water}, Season: ${season}, Active pest alerts on map: ${alertCount}`;

    const loadingId = "ai-load-" + Date.now();
    msgs.innerHTML += `<div class="ai-msg bot" id="${loadingId}">${a.thinking}</div>`;
    msgs.scrollTop = msgs.scrollHeight;

    let reply = "";
    try {
      const res = await fetch(AI_ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: text, lang, context: liveContext }),
      });
      const data = await res.json();
      if (!data.reply) throw new Error("Empty reply");
      reply = data.reply
        .replace(/\*\*(.*?)\*\*/g, "<b>$1</b>")
        .replace(/\n/g, "<br>");
    } catch (err) {
      // Offline fallback if Wi-Fi drops during demo
      const q = text.toLowerCase();
      reply = a.fallback;
      for (const r of a.rules) {
        if (r.keys.some(k => q.includes(k))) { reply = r.ans; break; }
      }
    }

    document.getElementById(loadingId).innerHTML = reply;
    msgs.scrollTop = msgs.scrollHeight;
    if (shouldSpeak) speakReply(reply);
  }

  // 4. Voice Input (Web Speech API)
  const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
  const micBtn = document.getElementById('aiMicBtn');
  if (SpeechRec) {
    const recognition = new SpeechRec();
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    micBtn.onclick = () => {
      recognition.lang = speechLangMap[currentLang()] || 'en-IN';
      micBtn.classList.add('listening');
      recognition.start();
    };
    recognition.onresult = (e) => {
      document.getElementById('aiInput').value = e.results[0][0].transcript;
      sendAiMsg(true);
    };
    recognition.onerror = () => micBtn.classList.remove('listening');
    recognition.onend = () => micBtn.classList.remove('listening');
  } else {
    micBtn.style.display = 'none';
  }

  document.getElementById('aiFab').onclick = toggleAiChat;
  document.getElementById('aiCloseBtn').onclick = toggleAiChat;
  document.getElementById('aiSendBtn').onclick = () => sendAiMsg(false);
  document.getElementById('aiInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') sendAiMsg(false);
  });

  window.refreshAiUI = refreshAiUI;
  refreshAiUI();
})();