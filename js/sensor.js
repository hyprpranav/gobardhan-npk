/**
 * GoBARDHAN — User-Scoped Live Sensor & Telemetry Module
 * ─────────────────────────────────────────────────────────────────────────────
 * Subscribes strictly to the currently logged-in user's Firebase RTDB path:
 *   users/{uid}/liveSensor
 * Tracks /activeHardwareSession so any logged-in farmer can link the physical
 * GoBARDHAN hardware kit to their own account without device ID confusion.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const Sensor = (() => {
  let _state = {
    nitrogen: 0,
    phosphorus: 0,
    potassium: 0,
    temperature: null,
    humidity: null,
    sensorConnected: false,
    dhtConnected: false,
    wifiConnected: false,
    esp32Online: false,
    dataAvailable: false,
    mode: "slurry",
    source: "esp32",
    ip: "Not Connected",
    firmware: "",
    timestamp: null,
    lastSuccess: null,
    activeKitSession: null,
    isLinkedToMe: false,
    errorMessage: ""
  };

  let _listeners = new Set();
  let _liveUnsub = null;
  let _sessionUnsub = null;
  let _offlineTimer = null;

  function _emit() {
    const snap = { ..._state };
    _listeners.forEach((cb) => {
      try { cb(snap); } catch (e) { console.error(e); }
    });
  }

  function _clampNPK(val) {
    const num = Number(val);
    const lim = window.CONFIG?.NPK_LIMITS || { min: 0, max: 9999 };
    return isFinite(num) && num >= lim.min && num <= lim.max ? Math.round(num) : 0;
  }

  function _handleLiveNode(live) {
    if (!live) {
      _state = {
        ..._state,
        esp32Online: false,
        errorMessage: "Waiting for ESP32 upload to your account."
      };
      _emit();
      return;
    }

    const lastSeen = Number(live.timestamp || 0);
    const threshold = window.CONFIG?.SENSOR?.OFFLINE_TIMEOUT_MS || 45000;
    const isFresh = lastSeen > 0 && (Date.now() - lastSeen <= threshold);

    _state = {
      ..._state,
      nitrogen: _clampNPK(live.nitrogen),
      phosphorus: _clampNPK(live.phosphorus),
      potassium: _clampNPK(live.potassium),
      temperature: live.temperature !== undefined && live.temperature !== null ? Number(live.temperature) : null,
      humidity: live.humidity !== undefined && live.humidity !== null ? Number(live.humidity) : null,
      sensorConnected: Boolean(live.sensorConnected),
      dhtConnected: Boolean(live.dhtConnected),
      wifiConnected: Boolean(live.wifiConnected),
      esp32Online: Boolean(live.online && isFresh),
      dataAvailable: Boolean(live.sensorConnected && live.dataValid),
      mode: live.mode === "soil" ? "soil" : "slurry",
      source: "esp32",
      ip: live.ip || "Firebase Cloud",
      firmware: live.firmware || "",
      timestamp: lastSeen || Date.now(),
      lastSuccess: lastSeen || Date.now(),
      errorMessage: !live.sensorConnected ? "NPK probe disconnected." : ""
    };
    _emit();
  }

  async function bindKitToCurrentUser() {
    const sess = window.Auth?.getSession?.() || {};
    if (!sess.uid) return false;
    return await window.FirebaseDB.claimHardwareSession(sess.uid, sess);
  }

  async function startPolling(onUpdate) {
    if (typeof onUpdate === "function") _listeners.add(onUpdate);

    await window.Auth?.init?.();
    const sess = window.Auth?.getSession?.() || {};
    if (!sess.uid || !window.FirebaseDB?.isAvailable()) {
      _emit();
      return;
    }

    if (!_sessionUnsub) {
      _sessionUnsub = window.FirebaseDB.subscribeActiveSession((activeSess) => {
        _state.activeKitSession = activeSess;
        _state.isLinkedToMe = Boolean(activeSess && activeSess.activeUid === sess.uid);
        // Auto-link kit on first session if unclaimed and non-admin user logs in
        if (!activeSess && !window.Auth.isAdmin()) {
          bindKitToCurrentUser();
        }
        _emit();
      });
    }

    if (!_liveUnsub) {
      _liveUnsub = window.FirebaseDB.subscribeUserLiveSensor(sess.uid, _handleLiveNode);
    }

    if (!_offlineTimer) {
      _offlineTimer = setInterval(() => {
        const threshold = window.CONFIG?.SENSOR?.OFFLINE_TIMEOUT_MS || 45000;
        if (_state.esp32Online && _state.lastSuccess && Date.now() - _state.lastSuccess > threshold) {
          _state.esp32Online = false;
          _emit();
        }
      }, 10000);
    }

    _emit();
  }

  function stopPolling(onUpdate) {
    if (onUpdate) _listeners.delete(onUpdate);
    if (_listeners.size === 0) {
      if (_liveUnsub) { _liveUnsub(); _liveUnsub = null; }
      if (_sessionUnsub) { _sessionUnsub(); _sessionUnsub = null; }
      if (_offlineTimer) { clearInterval(_offlineTimer); _offlineTimer = null; }
    }
  }

  async function connectSerial() {
    if (!("serial" in navigator)) {
      alert("Web Serial API requires Chrome or Edge.");
      return;
    }
    try {
      const port = await navigator.serial.requestPort();
      await port.open({ baudRate: 115200 });
      const decoder = new TextDecoderStream();
      port.readable.pipeTo(decoder.writable);
      const reader = decoder.readable.getReader();
      let buffer = "";
      _state.esp32Online = true;
      _state.ip = "USB Serial";
      _emit();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split("\n");
        buffer = lines.pop();
        for (let line of lines) {
          line = line.trim();
          if (!line.startsWith("{")) continue;
          try {
            const d = JSON.parse(line);
            if (d.type === "npk_data") {
              _state = {
                ..._state,
                nitrogen: _clampNPK(d.n),
                phosphorus: _clampNPK(d.p),
                potassium: _clampNPK(d.k),
                temperature: d.dht ? Number(d.temp) : _state.temperature,
                humidity: d.dht ? Number(d.hum) : _state.humidity,
                sensorConnected: Boolean(d.sensor),
                dhtConnected: Boolean(d.dht),
                wifiConnected: Boolean(d.wifi),
                esp32Online: true,
                dataAvailable: Boolean(d.sensor && (d.valid ?? true)),
                mode: d.mode === "soil" ? "soil" : "slurry",
                source: "esp32",
                ip: "USB Serial",
                timestamp: Date.now(),
                lastSuccess: Date.now()
              };
              _emit();
            }
          } catch { /* ignore */ }
        }
      }
    } catch (e) {
      console.error("Serial connection error:", e);
    }
  }

  function setManualData(n, p, k, temp = null, hum = null, mode = "slurry") {
    _state = {
      ..._state,
      nitrogen: _clampNPK(n),
      phosphorus: _clampNPK(p),
      potassium: _clampNPK(k),
      temperature: temp !== null && temp !== "" && isFinite(Number(temp)) ? Number(temp) : _state.temperature,
      humidity: hum !== null && hum !== "" && isFinite(Number(hum)) ? Number(hum) : _state.humidity,
      dataAvailable: true,
      sensorConnected: true,
      mode: mode === "soil" ? "soil" : "slurry",
      source: "manual",
      timestamp: Date.now(),
      lastSuccess: Date.now(),
      errorMessage: ""
    };
    _emit();
  }

  function getState() { return { ..._state }; }

  return {
    startPolling,
    stopPolling,
    bindKitToCurrentUser,
    connectSerial,
    setManualData,
    getState
  };
})();

window.Sensor = Sensor;
