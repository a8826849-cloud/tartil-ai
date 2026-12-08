const verses = {
  1: "بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ",
  2: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ",
  3: "الرَّحْمَٰنِ الرَّحِيمِ",
  4: "مَالِكِ يَوْمِ الدِّينِ",
  5: "إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ",
  6: "اهْدِنَا الصِّرَاطَ الْمُسْتَقِيمَ",
  7: "صِرَاطَ الَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوبِ عَلَيْهِمْ وَلَا الضَّالِّينَ"
};
const select = document.getElementById("verseSelect");
const arabicText = document.getElementById("arabicText");
const verseLabel = document.getElementById("verseLabel");
const startBtn = document.getElementById("startBtn");
const stopBtn = document.getElementById("stopBtn");
const statusBox = document.getElementById("status");
const meterBar = document.getElementById("meterBar");
const meterValue = document.getElementById("meterValue");
const recordingInfo = document.getElementById("recordingInfo");
const playback = document.getElementById("playback");

let stream = null, audioContext = null, analyser = null, animationId = null;
let recorder = null, chunks = [], startedAt = 0, recordingUrl = null;

select.addEventListener("change", () => {
  const n = Number(select.value);
  if (n === 0) {
    arabicText.textContent = Object.values(verses).join(" ۝ ");
    verseLabel.textContent = "Sourate Al-Fatiha — versets 1 à 7";
  } else {
    arabicText.textContent = verses[n];
    verseLabel.textContent = `Sourate Al-Fatiha — verset ${n}`;
  }
});

function setStatus(message, active=false) {
  statusBox.textContent = message;
  statusBox.classList.toggle("active", active);
}

function updateMeter() {
  if (!analyser) return;
  const data = new Uint8Array(analyser.fftSize);
  analyser.getByteTimeDomainData(data);
  let sum = 0;
  for (const value of data) {
    const sample = (value - 128) / 128;
    sum += sample * sample;
  }
  const rms = Math.sqrt(sum / data.length);
  const percent = Math.min(100, Math.round(rms * 230));
  meterBar.style.width = percent + "%";
  meterValue.textContent = percent + " %";
  animationId = requestAnimationFrame(updateMeter);
}

async function startMic() {
  if (!navigator.mediaDevices?.getUserMedia) {
    setStatus("Ce navigateur ne permet pas l'accès au micro. Ouvre l'application avec Safari en HTTPS.");
    return;
  }
  try {
    stream = await navigator.mediaDevices.getUserMedia({audio: { echoCancellation: true, noiseSuppression: true }, video: false});
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    audioContext = new AudioContextClass();
    const source = audioContext.createMediaStreamSource(stream);
    analyser = audioContext.createAnalyser();
    analyser.fftSize = 1024;
    source.connect(analyser);
    updateMeter();

    chunks = [];
    const mime = MediaRecorder.isTypeSupported("audio/mp4") ? "audio/mp4" :
                 (MediaRecorder.isTypeSupported("audio/webm") ? "audio/webm" : "");
    recorder = new MediaRecorder(stream, mime ? {mimeType: mime} : undefined);
    recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
    recorder.onstop = saveRecording;
    recorder.start(500);
    startedAt = Date.now();
    startBtn.disabled = true;
    stopBtn.disabled = false;
    setStatus("Microphone actif — tu peux commencer à réciter.", true);
  } catch (error) {
    const message = error.name === "NotAllowedError" ? "Accès au microphone refusé. Autorise le micro dans les réglages de Safari." :
      error.name === "NotFoundError" ? "Aucun microphone détecté." : "Impossible d'activer le microphone. Réessaie en HTTPS.";
    setStatus(message);
  }
}

function stopMic() {
  if (recorder && recorder.state !== "inactive") recorder.stop();
  if (stream) stream.getTracks().forEach(track => track.stop());
  if (audioContext) audioContext.close();
  if (animationId) cancelAnimationFrame(animationId);
  stream = null; audioContext = null; analyser = null; animationId = null;
  startBtn.disabled = false;
  stopBtn.disabled = true;
  meterBar.style.width = "0%";
  meterValue.textContent = "0 %";
  setStatus("Récitation terminée.");
}

function saveRecording() {
  if (!chunks.length) {
    recordingInfo.textContent = "Aucun son n'a été enregistré.";
    return;
  }
  const blob = new Blob(chunks, {type: chunks[0].type || "audio/mp4"});
  if (recordingUrl) URL.revokeObjectURL(recordingUrl);
  recordingUrl = URL.createObjectURL(blob);
  playback.src = recordingUrl;
  playback.hidden = false;
  const seconds = Math.max(1, Math.round((Date.now() - startedAt) / 1000));
  recordingInfo.textContent = `Enregistrement prêt · environ ${seconds} seconde(s). Il reste dans cette session de navigateur.`;
}

startBtn.addEventListener("click", startMic);
stopBtn.addEventListener("click", stopMic);

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./service-worker.js").catch(() => {}));
}
