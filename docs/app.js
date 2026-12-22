const video = document.getElementById("cam");
const canvas = document.getElementById("snap");
const resultEl = document.getElementById("result");
const scanBtn = document.getElementById("scanBtn");
let products = [];

async function init() {
  const res = await fetch("./products.json");
  products = await res.json();
  const stream = await navigator.mediaDevices.getUserMedia({
    video: { facingMode: { ideal: "environment" } },
    audio: false,
  });
  video.srcObject = stream;
}

scanBtn.addEventListener("click", async () => {
  if (!video.videoWidth) return;
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  canvas.getContext("2d").drawImage(video, 0, 0);
  resultEl.textContent = "Okunuyor...";
  const { data } = await Tesseract.recognize(canvas, "tur+eng");
  const rawText = (data.text || "").toLowerCase();
  const matches = products.filter((p) =>
    (p.title || "").toLowerCase().split(/\s+/).some((w) => w.length > 3 && rawText.includes(w))
  );
  if (!matches.length) {
    resultEl.innerHTML = `Eşleşme bulunamadı.<br><small>Okunan: ${rawText.slice(0, 120)}</small>`;
    return;
  }
  resultEl.innerHTML = matches.slice(0, 3).map((p) => `
    <div style="margin-bottom:10px">
      <strong>${p.title}</strong><br>
      <span>Fiyat: ${p.price || "Belirtilmemiş"}</span><br>
      <small>${p.specs || ""}</small>
    </div>
  `).join("");
});

init().catch((err) => { resultEl.textContent = "Kamera açılamadı: " + err.message; });
