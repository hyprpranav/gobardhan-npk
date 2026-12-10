/**
 * GoBARDHAN — Live Camera Viewfinder Modal (WebRTC getUserMedia)
 * ─────────────────────────────────────────────────────────────────────────────
 * Opens an actual live camera viewfinder on both laptops (webcam) and mobile
 * phones instead of opening the OS file folder.
 * Falls back cleanly to a system file picker only if no camera is accessible.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const CameraModal = (() => {
  let _stream = null;
  let _facingMode = "environment";
  let _onSnap = null;
  let _modalEl = null;

  function _ensureModal() {
    if (_modalEl) return _modalEl;
    const div = document.createElement("div");
    div.id = "gobardhanCameraModal";
    div.style.cssText =
      "display:none;position:fixed;inset:0;z-index:1000;align-items:center;justify-content:center;background:rgba(0,0,0,0.72);backdrop-filter:blur(5px);padding:16px;";
    div.innerHTML = `
      <div class="card card-lg" style="max-width:520px;width:100%;padding:18px;display:flex;flex-direction:column;gap:12px;">
        <div style="display:flex;justify-content:space-between;align-items:center;">
          <h3 style="font-family:var(--font-display);margin:0;">📷 Live Camera</h3>
          <button type="button" class="btn btn-ghost btn-sm" id="camCloseBtn">✕ Close</button>
        </div>
        <div style="position:relative;background:#000;border-radius:var(--radius-md);overflow:hidden;min-height:240px;display:flex;align-items:center;justify-content:center;">
          <video id="camVideoEl" autoplay playsinline muted style="width:100%;max-height:360px;object-fit:cover;display:block;"></video>
          <div id="camErrorMsg" style="display:none;color:#fff;padding:18px;text-align:center;font-size:0.9rem;"></div>
        </div>
        <div style="display:flex;gap:10px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-lg" id="camSnapBtn" style="flex:1;min-height:50px;">📸 Capture Photo</button>
          <button type="button" class="btn btn-secondary" id="camSwitchBtn" style="min-height:50px;">🔄 Flip</button>
        </div>
        <div style="text-align:center;">
          <button type="button" id="camFallbackPickerBtn" style="font-size:0.8rem;color:var(--clr-primary);text-decoration:underline;">
            Or choose from device camera/files instead
          </button>
          <input type="file" id="camFallbackInput" accept="image/*" capture="environment" style="display:none;" />
        </div>
      </div>`;
    document.body.appendChild(div);
    _modalEl = div;

    div.querySelector("#camCloseBtn").onclick = close;
    div.querySelector("#camSnapBtn").onclick = _captureFrame;
    div.querySelector("#camSwitchBtn").onclick = () => {
      _facingMode = _facingMode === "environment" ? "user" : "environment";
      _startStream();
    };
    div.querySelector("#camFallbackPickerBtn").onclick = () => {
      div.querySelector("#camFallbackInput").click();
    };
    div.querySelector("#camFallbackInput").onchange = async (e) => {
      const f = e.target.files?.[0];
      if (!f) return;
      try {
        const compressed = await window.AIService.compressImageFile(f, 640, 0.72);
        close();
        if (_onSnap) _onSnap(compressed);
      } catch (err) {
        window.showToast?.(err.message, "error");
      }
      e.target.value = "";
    };
    return _modalEl;
  }

  async function _startStream() {
    _stopStream();
    const video = _modalEl.querySelector("#camVideoEl");
    const errEl = _modalEl.querySelector("#camErrorMsg");
    const snapBtn = _modalEl.querySelector("#camSnapBtn");
    errEl.style.display = "none";
    video.style.display = "block";
    snapBtn.disabled = false;

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      video.style.display = "none";
      errEl.style.display = "block";
      errEl.textContent = "Camera API not supported in this browser (HTTPS required). Use the fallback button below.";
      snapBtn.disabled = true;
      return;
    }

    try {
      _stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: _facingMode }, width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false
      });
    } catch {
      try {
        _stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: false });
      } catch (err2) {
        video.style.display = "none";
        errEl.style.display = "block";
        errEl.textContent = `Camera permission blocked or no webcam found (${err2.message}). Allow camera permission or use fallback below.`;
        snapBtn.disabled = true;
        return;
      }
    }

    video.srcObject = _stream;
  }

  function _stopStream() {
    if (_stream) {
      _stream.getTracks().forEach((t) => t.stop());
      _stream = null;
    }
  }

  function _captureFrame() {
    const video = _modalEl.querySelector("#camVideoEl");
    if (!video || !video.videoWidth) return;

    const maxDim = 640;
    let w = video.videoWidth;
    let h = video.videoHeight;
    if (w > maxDim || h > maxDim) {
      if (w > h) { h = Math.round((h * maxDim) / w); w = maxDim; }
      else { w = Math.round((w * maxDim) / h); h = maxDim; }
    }

    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(video, 0, 0, w, h);

    const dataUrl = canvas.toDataURL("image/jpeg", 0.74);
    const base64 = dataUrl.split(",")[1];
    close();
    if (_onSnap) _onSnap({ dataUrl, base64, mimeType: "image/jpeg" });
  }

  function open(onSnapCallback, preferredFacing = "environment") {
    _onSnap = onSnapCallback;
    _facingMode = preferredFacing;
    const modal = _ensureModal();
    modal.style.display = "flex";
    _startStream();
  }

  function close() {
    _stopStream();
    if (_modalEl) _modalEl.style.display = "none";
  }

  return { open, close };
})();

window.CameraModal = CameraModal;
