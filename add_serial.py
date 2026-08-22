import re

code = open('js/sensor.js', 'r', encoding='utf-8').read()

serial_addition = '''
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
                let lines = buffer.split('\\n');
                buffer = lines.pop(); // keep the last incomplete line

                for (let line of lines) {
                    line = line.trim();
                    if (!line) continue;
                    
                    try {
                        const data = JSON.parse(line);
                        const validNPK = _validateNPK(data);

                        _state = {
                            ..._state,
                            nitrogen: validNPK.nitrogen,
                            phosphorus: validNPK.phosphorus,
                            potassium: validNPK.potassium,
                            sensorConnected: !!data.sensorConnected,
                            wifiConnected: !!data.wifiConnected,
                            ip: 'USB Serial',
                            timestamp: data.timestamp || Date.now(),
                            lastSuccess: Date.now(),
                            esp32Online: true,
                            dataAvailable: validNPK.nitrogen > 0 || validNPK.phosphorus > 0 || validNPK.potassium > 0,
                            errorMessage: ''
                        };
                        
                        // Disable IP polling if serial is active
                        if (_isPolling) stopPolling();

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
'''

code = code.replace('// ─── Public API ───────────────────────────────────────────────────────────', serial_addition + '\n    // ─── Public API ───────────────────────────────────────────────────────────')
code = code.replace('return { startPolling, stopPolling, getState, isOnline, setManualData };', 'return { startPolling, stopPolling, getState, isOnline, setManualData, connectSerial };')

with open('js/sensor.js', 'w', encoding='utf-8') as f:
    f.write(code)
