class ESP32Service {
    constructor() {
        this.port = null;
        this.reader = null;

        // DOM Elements
        this.dot = document.getElementById('esp-dot');
        this.statusText = document.getElementById('esp-status-text');
        this.sensorText = document.getElementById('esp-sensor');
        this.lastUpdate = document.getElementById('esp-last-update');

        this.valN = document.getElementById('val-n');
        this.valP = document.getElementById('val-p');
        this.valK = document.getElementById('val-k');

        // Listeners for data updates
        this.dataListeners = [];
    }

    async connectSerial() {
        if (!('serial' in navigator)) {
            alert('Your browser does not support Web Serial API. Please use Chrome or Edge.');
            return;
        }

        try {
            this.port = await navigator.serial.requestPort();
            await this.port.open({ baudRate: 115200 });

            this.updateUI(null, true);
            this.readSerialLoop();
        } catch (e) {
            console.error('Serial connection failed:', e);
            this.updateUI(null, false);
        }
    }

    async readSerialLoop() {
        const textDecoder = new TextDecoderStream();
        const readableStreamClosed = this.port.readable.pipeTo(textDecoder.writable);
        this.reader = textDecoder.readable.getReader();

        let buffer = '';

        try {
            while (true) {
                const { value, done } = await this.reader.read();
                if (done) break;

                buffer += value;
                let lines = buffer.split('\n');
                buffer = lines.pop(); // keep last incomplete line

                for (let line of lines) {
                    line = line.trim();
                    if (!line || !line.startsWith('{')) continue;

                    try {
                        const data = JSON.parse(line);
                        if (data.type === 'npk_data') {
                            this.updateUI(data, true);
                        }
                    } catch (e) {
                        // ignore unparseable lines
                    }
                }
            }
        } catch (error) {
            console.error('Serial read error:', error);
        } finally {
            this.reader.releaseLock();
            this.updateUI(null, false);
        }
    }

    updateUI(data, isOnline) {
        const timeStr = new Date().toLocaleTimeString();
        if (!isOnline) {
            if (this.dot) this.dot.className = 'dot';
            if (this.statusText) this.statusText.textContent = "ESP32 Offline";
            if (this.sensorText) this.sensorText.textContent = "Disconnected";
            return;
        }

        if (this.dot) this.dot.className = 'dot connected';
        if (this.statusText) this.statusText.textContent = "Connected via USB";
        if (this.lastUpdate) this.lastUpdate.textContent = timeStr;

        if (data && data.sensor) {
            if (this.sensorText) this.sensorText.textContent = "Data Receiving";
            if (this.valN) this.valN.textContent = data.n;
            if (this.valP) this.valP.textContent = data.p;
            if (this.valK) this.valK.textContent = data.k;

            // Notify listeners
            this.dataListeners.forEach(cb => cb(data));
        } else if (data) {
            // Got a reading but sensor missing
            if (this.sensorText) this.sensorText.textContent = "No Data Found";
            if (this.valN) this.valN.textContent = 0;
            if (this.valP) this.valP.textContent = 0;
            if (this.valK) this.valK.textContent = 0;
        }
    }

    onData(callback) {
        this.dataListeners.push(callback);
    }
}

const esp32 = new ESP32Service();
