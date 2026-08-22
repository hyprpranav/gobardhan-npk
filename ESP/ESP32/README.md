# GoBARDHAN NPK — ESP32 Firmware

## Overview

This firmware runs on an **ESP32** connected to an **RS485 NPK soil/slurry sensor** and an **SSD1306 OLED display**.

The ESP32's sole responsibilities are:
1. **Read** NPK sensor via Modbus RTU over RS485
2. **Validate** sensor responses (CRC, timeout, register count)
3. **Connect** to Wi-Fi and attempt reconnection if lost
4. **Serve** NPK data and status via a lightweight HTTP API
5. **Display** current readings and connectivity status on OLED

> All agricultural analysis, crop recommendations, and calculations happen in the **frontend JavaScript**. This firmware stays minimal.

---

## Required Libraries

Install these via **Arduino IDE → Library Manager** or **PlatformIO**:

| Library | Author | Purpose |
|---------|--------|---------|
| `Adafruit SSD1306` | Adafruit | OLED display driver |
| `Adafruit GFX Library` | Adafruit | Graphics primitives |

Built-in ESP32 libraries used (no install needed):
- `WiFi.h`
- `WebServer.h`
- `Wire.h`
- `HardwareSerial` (for UART1 / RS485)

---

## Configuration

**Edit only `config.h`** — never scatter credentials in the sketch.

```cpp
// Wi-Fi
#define WIFI_SSID     "YOUR_WIFI_SSID"
#define WIFI_PASSWORD "YOUR_WIFI_PASSWORD"

// RS485 Pins to ESP32
#define RO_PIN  4    // Receive Output  → GPIO 4
#define DI_PIN  5    // Data Input      → GPIO 5
#define DE_PIN  16   // Drive Enable    → GPIO 16
#define RE_PIN  17   // Receive Enable  → GPIO 17

// OLED I²C Pins
#define SDA_PIN 25
#define SCL_PIN 26
```

---

## Hardware Wiring

### NPK Sensor → TTL-to-RS485 Converter

| NPK Sensor Wire | Connect To |
|-----------------|------------|
| 🟤 Brown         | 12V supply (positive) |
| ⚫ Black         | GND (common ground) |
| 🟡 Yellow        | RS485 Converter — A |
| 🔵 Blue          | RS485 Converter — B |

> ⚡ **The NPK sensor requires a 12V supply.** The ESP32 itself runs on 3.3V/5V. Use a separate 12V supply for the sensor. A missing 12V supply will cause all readings to be 0.

### TTL-to-RS485 Converter → ESP32

| Converter Pin | ESP32 GPIO |
|---------------|------------|
| RO            | GPIO 4 |
| RE            | GPIO 17 |
| DE            | GPIO 16 |
| DI            | GPIO 5 |
| VCC           | 5V or 3.3V (check your converter's spec) |
| GND           | GND |

### OLED Display (SSD1306 128×64, I²C) → ESP32

| OLED Pin | ESP32 GPIO |
|----------|------------|
| VCC      | 3.3V or 5V |
| GND      | GND |
| SDA      | GPIO 25 |
| SCL      | GPIO 26 |

---

## HTTP API

Once connected to Wi-Fi, the ESP32 exposes:

### `GET /api/npk`
Returns current NPK readings and status.
```json
{
  "nitrogen":        124,
  "phosphorus":       42,
  "potassium":        87,
  "sensorConnected": true,
  "wifiConnected":   true,
  "ip":              "192.168.1.100",
  "timestamp":       312000
}
```

### `GET /api/status`
Returns connectivity summary.
```json
{
  "wifi":          true,
  "sensor":        true,
  "dataValid":     true,
  "ip":            "192.168.1.100",
  "dataAvailable": true
}
```

CORS is enabled on all endpoints for browser access.

---

## OLED Layout

```
┌─────────────────┐
│ GoBARDHAN NPK   │
├─────────────────┤
│ N:  124   mg/kg │
│ P:  42    OK    │
│ K:  87          │
├─────────────────┤
│ WiFi: OK        │
│ 192.168.1.100   │
└─────────────────┘
```

If data is unavailable:
```
│ N:  --          │
│ P:  --  No Data │
│ K:  --          │
```

---

## Modbus RTU Protocol

**Sensor query frame:**
```
01 03 00 00 00 03 05 CB
```
- `01` — Slave address
- `03` — Function code (Read Holding Registers)
- `00 00` — Starting register
- `00 03` — Register count (N, P, K)
- `05 CB` — CRC16 (Modbus)

**Expected response:**
```
01 03 06 [N Hi] [N Lo] [P Hi] [P Lo] [K Hi] [K Lo] [CRC Lo] [CRC Hi]
```
Total: 11 bytes.

---

## Troubleshooting

| Symptom | Likely Cause |
|---------|-------------|
| All values = 0 | 12V sensor supply missing |
| No Wi-Fi | Incorrect SSID/password in config.h |
| No OLED output | Check SDA/SCL pin wiring, I²C address (0x3C or 0x3D) |
| Timeout reading sensor | Wrong baud rate (try 4800 or 9600), RS485 wiring issue |
| CRC error | Electrical noise, loose RS485 A/B connections |
| Browser CORS error | Ensure frontend fetches from correct IP |

---

## Important Notes

- Do **not** add crop logic, fertilizer databases, or recommendation engines to this firmware.
- The sensor **requires 12V** — failing to provide this is the most common issue.
- RE and DE pins must be **both LOW** to receive and **both HIGH** to transmit.
- Wi-Fi connection failure does NOT stop sensor reading. Readings continue and are displayed on OLED.
