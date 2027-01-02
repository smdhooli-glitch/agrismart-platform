(function () {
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
      height: 265px;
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

  // 2. Multilingual Q&A Data (English, Kannada, Hindi)
  const aiData = {
    en: {
      title: "🤖 AgriSmart AI Helper",
      placeholder: "Speak or type: my soil, alerts...",
      send: "Send",
      welcome: "Hi! Tap 🎤 to speak or type below. I read your live Crop Advisor sliders and Pest Map pins.",
      chips: ["Analyze my soil", "Active pest alerts", "Yellow leaves", "Urea for 2 acres"],
      fallback: "Try asking: 'Analyze my soil', 'Active pest alerts', 'Yellow leaves', 'Neem oil spray', or 'Urea for 2 acres'.",
      rules: [
        { keys: ["yellow", "chlorosis"], ans: "Yellowing leaves usually signal Nitrogen deficiency, waterlogging, or early root stress. Check drainage first, then consider a light split dose of Urea." },
        { keys: ["wilt", "droop"], ans: "Sudden wilting can mean underwatering, root rot, or stem borer damage. Feel the soil 3 inches deep—if dry, irrigate gently; if soggy, improve drainage." },
        { keys: ["armyworm", "worm", "whorl"], ans: "For Fall Armyworm in maize, inspect leaf whorls early in the morning. Spray neem oil (3–5 ml/litre) or set up 4–5 pheromone traps per acre." },
        { keys: ["whitefly", "sticky", "mosaic"], ans: "For Whitefly, place 6–8 yellow sticky traps per acre near field borders and avoid excess Nitrogen." },
        { keys: ["neem"], ans: "Standard neem oil spray: mix 3–5 ml neem oil + 1 ml mild liquid soap per litre of water (45–75 ml per 15 L pump). Spray in the evening." },
        { keys: ["fertilizer", "dap", "npk"], ans: "Apply Farmyard Manure (FYM) before sowing, DAP/Potash as basal dose, and split Urea into 2–3 doses so nitrogen isn't wasted." },
        { keys: ["scheme", "pm-kisan", "subsidy", "insurance"], ans: "Key schemes: PM-KISAN (income support), PMFBY (crop insurance), Soil Health Card, and Karnataka's Raitha Siri." }
      ]
    },
    kn: {
      title: "🤖 ಅಗ್ರಿಸ್ಮಾರ್ಟ್ AI ಸಹಾಯಕ",
      placeholder: "ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ...",
      send: "ಕಳುಹಿಸಿ",
      welcome: "ನಮಸ್ಕಾರ! 🎤 ಬಟನ್ ಒತ್ತಿ ಮಾತನಾಡಿ ಅಥವಾ ಟೈಪ್ ಮಾಡಿ. ನಾನು ನಿಮ್ಮ ಮಣ್ಣಿನ pH ಮತ್ತು ಕೀಟ ನಕ್ಷೆಯ ಪಿನ್‌ಗಳನ್ನು ಓದುತ್ತೇನೆ.",
      chips: ["ನನ್ನ ಮಣ್ಣು ಪರಿಶೀಲಿಸಿ", "ಕೀಟ ಎಚ್ಚರಿಕೆಗಳು", "ಹಳದಿ ಎಲೆಗಳು", "2 ಎಕರೆಗೆ ಯೂರಿಯಾ"],
      fallback: "ಹೀಗೆ ಕೇಳಿ: 'ನನ್ನ ಮಣ್ಣು ಪರಿಶೀಲಿಸಿ', 'ಕೀಟ ಎಚ್ಚರಿಕೆಗಳು', 'ಹಳದಿ ಎಲೆಗಳು', ಅಥವಾ '2 ಎಕರೆಗೆ ಯೂರಿಯಾ'.",
      rules: [
        { keys: ["ಹಳದಿ", "yellow"], ans: "ಎಲೆಗಳು ಹಳದಿಯಾಗುವುದು ಸಾರಜನಕದ ಕೊರತೆ ಅಥವಾ ನೀರು ನಿಲ್ಲುವಿಕೆಯ ಲಕ್ಷಣ. ಮೊದಲು ನೀರು ಬಸಿದುಹೋಗುವಂತೆ ನೋಡಿ, ನಂತರ ಸ್ವಲ್ಪ ಯೂರಿಯಾ ನೀಡಿ." },
        { keys: ["ಬಾಡುವುದು", "wilt"], ans: "ಗಿಡ ಬಾಡುತ್ತಿದ್ದರೆ ನೀರಿನ ಕೊರತೆ ಅಥವಾ ಬೇರು ಕೊಳೆ ರೋಗವಿರಬಹುದು. 3 ಇಂಚು ಆಳದಲ್ಲಿ ಮಣ್ಣಿನ ತೇವಾಂಶ ಪರೀಕ್ಷಿಸಿ." },
        { keys: ["ಸೈನಿಕ", "ಹುಳು", "armyworm"], ans: "ಮೆಕ್ಕೆಜೋಳದಲ್ಲಿ ಸೈನಿಕ ಹುಳು ನಿಯಂತ್ರಣಕ್ಕೆ ಬೆಳಿಗ್ಗೆ ಸುಳಿ ಪರಿಶೀಲಿಸಿ. ಬೇವಿನ ಎಣ್ಣೆ (3–5 ಮಿ.ಲೀ/ಲೀಟರ್) ಸಿಂಪಡಿಸಿ." },
        { keys: ["ಬಿಳಿ ನೊಣ", "whitefly"], ans: "ಬಿಳಿ ನೊಣ ನಿಯಂತ್ರಣಕ್ಕೆ ಎಕರೆಗೆ 6–8 ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ." },
        { keys: ["ಬೇವಿನ", "neem"], ans: "15 ಲೀಟರ್ ಪಂಪ್‌ಗೆ 45–75 ಮಿ.ಲೀ ಬೇವಿನ ಎಣ್ಣೆ + ಸ್ವಲ್ಪ ಸಾಬೂನು ನೀರು ಬೆರೆಸಿ ಸಂಜೆ ಸಿಂಪಡಿಸಿ." },
        { keys: ["ಗೊಬ್ಬರ", "dap", "npk", "fertilizer"], ans: "ಬಿತ್ತನೆಗೂ ಮುನ್ನ ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ (FYM), ಆರಂಭದಲ್ಲಿ DAP/ಪೊಟ್ಯಾಶ್ ಮತ್ತು ಯೂರಿಯಾವನ್ನು 2–3 ಹಂತಗಳಲ್ಲಿ ನೀಡಿ." },
        { keys: ["ಯೋಜನೆ", "ಸಬ್ಸಿಡಿ", "ವಿಮೆ", "scheme"], ans: "ಪ್ರಮುಖ ಯೋಜನೆಗಳು: PM-KISAN, PMFBY ಬೆಳೆ ವಿಮೆ, ಮಣ್ಣು ಆರೋಗ್ಯ ಕಾರ್ಡ್ ಮತ್ತು ರೈತ ಸಿರಿ." }
      ]
    },
    hi: {
      title: "🤖 एग्रीस्मार्ट AI सहायक",
      placeholder: "बोलें या लिखें: मेरी मिट्टी, अलर्ट...",
      send: "भेजें",
      welcome: "नमस्ते! 🎤 दबाकर बोलें या टाइप करें। मैं आपके फसल सलाहकार स्लाइडर और कीट मैप पिन पढ़ सकता हूँ।",
      chips: ["मेरी मिट्टी देखें", "सक्रिय कीट अलर्ट", "पीली पत्तियाँ", "2 एकड़ यूरिया"],
      fallback: "ऐसे पूछें: 'मेरी मिट्टी देखें', 'सक्रिय कीट अलर्ट', 'पीली पत्तियाँ', या '2 एकड़ यूरिया'।",
      rules: [
        { keys: ["पीली", "पीला", "yellow"], ans: "पत्तियाँ पीली पड़ना नाइट्रोजन की कमी या जलभराव का संकेत है। पहले जल निकासी सुधारें, फिर हल्की मात्रा में यूरिया दें।" },
        { keys: ["मुरझा", "wilt"], ans: "अचानक मुरझाना पानी की कमी, जड़ सड़न या तना छेदक के कारण हो सकता है। 3 इंच नीचे मिट्टी की नमी जांचें।" },
        { keys: ["आर्मीवर्म", "कीट", "armyworm"], ans: "मक्का में फॉल आर्मीवर्म के लिए सुबह पत्तियों की जांच करें और नीम तेल (3–5 ml/लीटर) का छिड़काव करें।" },
        { keys: ["सफेद मक्खी", "whitefly"], ans: "सफेद मक्खी के लिए प्रति एकड़ 6–8 पीले चिपचिपे ट्रैप लगाएँ।" },
        { keys: ["नीम", "neem"], ans: "15 लीटर पंप के लिए 45–75 ml नीम तेल + थोड़ा तरल साबुन मिलाएँ और शाम को छिड़कें।" },
        { keys: ["उर्वरक", "खाद", "dap", "npk", "fertilizer"], ans: "बुवाई से पहले गोबर खाद (FYM), बेसल में DAP/पोटाश और यूरिया को 2–3 किस्तों में दें।" },
        { keys: ["योजना", "सब्सिडी", "बीमा", "scheme"], ans: "प्रमुख योजनाएँ: PM-KISAN, PMFBY फसल बीमा और मृदा स्वास्थ्य कार्ड।" }
      ]
    }
  };

  // 3. Inject UI into body
  const container = document.createElement('div');
  container.innerHTML = `
    <button id="aiFab" type="button" title="AgriSmart AI Helper">🤖</button>
    <div id="aiChatBox">
      <div class="ai-header">
        <span id="aiTitle">🤖 AgriSmart AI Helper</span>
        <button type="button" id="aiCloseBtn">✕</button>
      </div>
      <div id="aiMessages"></div>
      <div class="ai-chips" id="aiChips"></div>
      <div class="ai-input-row">
        <button type="button" id="aiMicBtn" title="Speak your question">🎤</button>
        <input type="text" id="aiInput" placeholder="Speak or type..." />
        <button type="button" id="aiSendBtn">Send</button>
      </div>
    </div>
  `;
  document.body.appendChild(container);

  function currentLang() {
    return (typeof state !== 'undefined' && state.lang && aiData[state.lang]) ? state.lang : 'en';
  }

  function analyzeLiveSoil(lang) {
    const ph = document.getElementById('soilPh') ? Number(document.getElementById('soilPh').value) : 6.5;
    const temp = document.getElementById('temp') ? Number(document.getElementById('temp').value) : 26;
    const soil = (typeof state !== 'undefined' && state.soil) ? state.soil : 'black';
    const water = (typeof state !== 'undefined' && state.water) ? state.water : 'high';
    const season = (typeof state !== 'undefined' && state.season) ? state.season : 'kharif';

    let phNote = { en: "Neutral (ideal for most crops).", kn: "ಸಮತೋಲನದಲ್ಲಿದೆ (ಹೆಚ್ಚಿನ ಬೆಳೆಗಳಿಗೆ ಸೂಕ್ತ).", hi: "संतुलित है (अधिकतर फसलों के लिए सही)।" }[lang];
    if (ph < 5.5) phNote = { en: "Too acidic — add agricultural lime.", kn: "ಹೆಚ್ಚು ಆಮ್ಲೀಯ — ಸುಣ್ಣ ಸೇರಿಸಿ.", hi: "अधिक अम्लीय — कृषि चूना मिलाएँ।" }[lang];
    else if (ph > 7.8) phNote = { en: "Alkaline — gypsum and compost will help.", kn: "ಕ್ಷಾರೀಯ — ಜಿಪ್ಸಮ್ ಮತ್ತು ಕೊಟ್ಟಿಗೆ ಗೊಬ್ಬರ ಬಳಸಿ.", hi: "क्षारीय — जिप्सम और गोबर खाद मिलाएँ।" }[lang];

    if (lang === 'kn') return `ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಆಯ್ಕೆ: pH <b>${ph}</b>, ತಾಪಮಾನ <b>${temp}°C</b>, ಮಣ್ಣು: <b>${soil}</b>, ನೀರು: <b>${water}</b>, ಹಂಗಾಮು: <b>${season}</b>. ${phNote}`;
    if (lang === 'hi') return `आपकी वर्तमान सेटिंग्स: pH <b>${ph}</b>, तापमान <b>${temp}°C</b>, मिट्टी: <b>${soil}</b>, पानी: <b>${water}</b>, मौसम: <b>${season}</b>। ${phNote}`;
    return `Live settings: pH <b>${ph}</b>, Temp <b>${temp}°C</b>, Soil: <b>${soil}</b>, Water: <b>${water}</b>, Season: <b>${season}</b>. ${phNote}`;
  }

  function checkLiveAlerts(lang) {
    let saved = [];
    try { saved = JSON.parse(localStorage.getItem('agriSmartReports') || '[]'); } catch (e) {}
    if (saved.length === 0) {
      if (lang === 'kn') return "ನಕ್ಷೆಯಲ್ಲಿ ಇನ್ನೂ ಯಾವುದೇ ಕೀಟ ಎಚ್ಚರಿಕೆಗಳಿಲ್ಲ.";
      if (lang === 'hi') return "मानचित्र पर अभी कोई कीट अलर्ट नहीं है।";
      return "No pest alerts pinned on the map yet. Open the Pest & Disease Map tab to add a pin.";
    }
    const latest = saved[saved.length - 1];
    if (lang === 'kn') return `ಪ್ರಸ್ತುತ ನಕ್ಷೆಯಲ್ಲಿ <b>${saved.length}</b> ಸಕ್ರಿಯ ಎಚ್ಚರಿಕೆಗಳಿವೆ. ಇತ್ತೀಚಿನದು: <b>${latest.pestKey}</b> (${latest.severity}).`;
    if (lang === 'hi') return `मानचित्र पर अभी <b>${saved.length}</b> सक्रिय अलर्ट हैं। ताज़ा रिपोर्ट: <b>${latest.pestKey}</b> (${latest.severity})।`;
    return `There are <b>${saved.length}</b> active pest alert(s) on the map. Latest: <b>${latest.pestKey}</b> (${latest.severity} severity at ${latest.time}).`;
  }

  function calcUreaDose(text, lang) {
    const match = text.match(/(\d+(\.\d+)?)/);
    const acres = match ? Number(match[1]) : 1;
    const kg = Math.round(acres * 50);
    const bags = Math.max(1, Math.round((kg / 45) * 10) / 10);
    if (lang === 'kn') return `<b>${acres} ಎಕರೆಗೆ</b> ಸಾಮಾನ್ಯ ಉಲ್ಲೇಖ: ಸುಮಾರು <b>${kg} ಕೆಜಿ ಯೂರಿಯಾ</b> (~${bags} ಚೀಲಗಳು). 2–3 ಹಂತಗಳಲ್ಲಿ ನೀಡಿ.`;
    if (lang === 'hi') return `<b>${acres} एकड़</b> के लिए सामान्य संदर्भ: लगभग <b>${kg} किलो यूरिया</b> (~${bags} बोरी)। इसे 2–3 किस्तों में दें।`;
    return `General reference for <b>${acres} acre(s)</b>: roughly <b>${kg} kg Urea</b> (~${bags} standard 45 kg bags). Split into 2–3 doses based on soil test.`;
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
    const utter = new SpeechSynthesisUtterance(htmlText.replace(/<[^>]*>/g, ''));
    utter.lang = speechLangMap[currentLang()] || 'en-IN';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  }

  function sendAiMsg(shouldSpeak = false) {
    const input = document.getElementById('aiInput');
    const text = input.value.trim();
    if (!text) return;
    const msgs = document.getElementById('aiMessages');
    msgs.innerHTML += `<div class="ai-msg user">${text}</div>`;
    input.value = '';

    const lang = currentLang();
    const a = aiData[lang];
    const q = text.toLowerCase();
    let reply = a.fallback;

    if (q.includes('my soil') || q.includes('analyze') || q.includes('slider') || q.includes('ನನ್ನ ಮಣ್ಣು') || q.includes('मेरी मिट्टी')) {
      reply = analyzeLiveSoil(lang);
    } else if (q.includes('alert') || q.includes('map') || q.includes('pin') || q.includes('ಎಚ್ಚರಿಕೆ') || q.includes('अलर्ट')) {
      reply = checkLiveAlerts(lang);
    } else if (q.includes('urea') || q.includes('ಯೂರಿಯಾ') || q.includes('यूरिया')) {
      reply = calcUreaDose(q, lang);
    } else {
      for (const r of a.rules) {
        if (r.keys.some(k => q.includes(k))) { reply = r.ans; break; }
      }
    }

    setTimeout(() => {
      msgs.innerHTML += `<div class="ai-msg bot">${reply}</div>`;
      msgs.scrollTop = msgs.scrollHeight;
      if (shouldSpeak) speakReply(reply);
    }, 250);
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