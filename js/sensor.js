/**
 * GoBARDHAN NPK — ESP32 Sensor Communication Module
 * ─────────────────────────────────────────────────────────────────────────────
 * Responsible for: handling Web Serial API for NPK sensing and updating state.
 * ─────────────────────────────────────────────────────────────────────────────
 */

const Sensor = (() => {

    // ─── State ────────────────────────────────────────────────────────────────
    let _state = {
        nitrogen: 0,
        phosphorus: 0,
        potassium: 0,
        sensorConnected: false,
        wifiConnected: false,
        ip: "Not Connected (Serial Only)",
        timestamp: null,
        lastSuccess: null,
        esp32Online: false,
        dataAvailable: false,
        errorMessage: ""
    };

    let _onUpdateCb = null;

    // ─── Validation ───────────────────────────────────────────────────────────
    function _validateNPK(raw) {
        const n = Number(raw.nitrogen) || Number(raw.n);
        const p = Number(raw.phosphorus) || Number(raw.p);
        const k = Number(raw.potassium) || Number(raw.k);
        const limits = window.CONFIG?.NPK_LIMITS || { min: 0, max: 9999 };

        return {
            nitrogen: (isFinite(n) && n >= limits.min && n <= limits.max) ? n : 0,
            phosphorus: (isFinite(p) && p >= limits.min && p <= limits.max) ? p : 0,
            potassium: (isFinite(k) && k >= limits.min && k <= limits.max) ? k : 0
        };
    }

    // ─── Demo mode ───────────────────────────────────────────────────────────
    function _applyDemoData() {
        const d = window.CONFIG?.DEMO_DATA || {};
        _state = {
            ..._state,
            nitrogen: d.nitrogen ?? 120,
            phosphorus: d.phosphorus ?? 42,
            potassium: d.potassium ?? 78,
            sensorConnected: true,
            wifiConnected: true,
            ip: "USB Serial (Demo)",
            timestamp: Date.now(),
            lastSuccess: Date.now(),
            esp32Online: true,
            dataAvailable: true,
            errorMessage: ""
        };
        if (_onUpdateCb) _onUpdateCb({ ..._state });
    }

    // ─── USB Serial Port Connectivity ─────────────────────────────────────────
    let _serialPort = null;
    let _serialReader = null;
    let _serialConnected = false;

    async function connectSerial() {
        if (!('serial' in navigator)) {
            alert('Your browser does not support Web Serial API. Please use Chrome or Edge.');
            return;
        }

        try {
            // Prompt user to select port
            _serialPort = await navigator.serial.requestPort();
            await _serialPort.open({ baudRate: 115200 });
            _serialConnected = true;

            _state = {
                ..._state,
                esp32Online: true,
                errorMessage: '',
                ip: 'USB Serial Connected'
            };
            if (_onUpdateCb) _onUpdateCb({ ..._state });

            // Start reading loop
            _readSerialLoop();
        } catch (e) {
            console.error('Serial connection failed:', e);
            _serialConnected = false;
        }
    }

    async function _readSerialLoop() {
        const textDecoder = new TextDecoderStream();
        const readableStreamClosed = _serialPort.readable.pipeTo(textDecoder.writable);
        _serialReader = textDecoder.readable.getReader();

        let buffer = '';

        try {
            while (true) {
                const { value, done } = await _serialReader.read();
                if (done) {
                    _serialReader.releaseLock();
                    break;
                }

                buffer += value;
                let lines = buffer.split('\n');
                buffer = lines.pop(); // keep the last incomplete line

                for (let line of lines) {
                    line = line.trim();
                    if (!line) continue;

                    try {
                        const data = JSON.parse(line);
                        // We only process NPK data messages
                        if (data.type === 'log') {
                            console.log('ESP32 Log:', data.message);
                            continue;
                        }

                        const validNPK = _validateNPK(data);

                        // Treat the sensor connection valid if ESP returns true for sensor
                        const isSensorValid = data.sensor || data.sensorConnected === true || data.sensor === 'true';

                        _state = {
                            ..._state,
                            nitrogen: validNPK.nitrogen,
                            phosphorus: validNPK.phosphorus,
                            potassium: validNPK.potassium,
                            sensorConnected: isSensorValid,
                            wifiConnected: false,
                            ip: 'USB Serial',
                            timestamp: data.timestamp || Date.now(),
                            lastSuccess: Date.now(),
                            esp32Online: true,
                            dataAvailable: validNPK.nitrogen > 0 || validNPK.phosphorus > 0 || validNPK.potassium > 0,
                            errorMessage: ''
                        };


                        if (_onUpdateCb) _onUpdateCb({ ..._state });
                    } catch (e) {
                        // ignore unparseable lines
                    }
                }
            }
        } catch (error) {
            console.error('Serial read error:', error);
        } finally {
            _serialConnected = false;
        }
    }

    // ─── Public API ───────────────────────────────────────────────────────────
    function startPolling(onUpdate) {
        _onUpdateCb = onUpdate;

        if (window.CONFIG?.DEMO_MODE) {
            _applyDemoData();
            setInterval(_applyDemoData, 3000);
            return;
        }

        // No HTTP polling, just initial State push
        if (_onUpdateCb) _onUpdateCb({ ..._state });
    }

    function stopPolling() {
        // Does nothing in serial mode
    }

    function getState() { return { ..._state }; }
    function isOnline() { return _state.esp32Online; }

    function setManualData(n, p, k) {
        const limits = window.CONFIG?.NPK_LIMITS || { min: 0, max: 9999 };
        const clamp = (v) => {
            const num = Number(v);
            return isFinite(num) ? Math.max(limits.min, Math.min(limits.max, num)) : 0;
        };
        _state = {
            ..._state,
            nitrogen: clamp(n),
            phosphorus: clamp(p),
            potassium: clamp(k),
            dataAvailable: true,
            timestamp: Date.now()
        };
        if (_onUpdateCb) _onUpdateCb({ ..._state });
    }

    return { startPolling, stopPolling, getState, isOnline, setManualData, connectSerial };
})();

window.Sensor = Sensor;
