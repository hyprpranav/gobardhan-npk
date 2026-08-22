/**
 * ═══════════════════════════════════════════════════════════════════════
 *  GoBARDHAN NPK — ESP32 Firmware
 *  gobardhan_npk_esp32.ino
 *
 *  Hardware:
 *    ESP32 DevKit
 *    NPK Sensor (RS485 / Modbus RTU)
 *    TTL-to-RS485 Converter
 *    SSD1306 OLED (128×64, I²C)
 *
 *  Responsibilities (ONLY):
 *    1. Read NPK sensor via Modbus RTU over RS485
 *    2. Validate sensor response
 *    3. Output JSON data over standard Serial (for Web Serial API)
 *    4. Display status on OLED
 *
 *  All agricultural analysis, recommendations and calculations
 *  happen in the FRONTEND. Keep this firmware minimal.
 *
 *  Author:  GoBARDHAN Project Team
 *  Version: 1.1.0 (Serial Mode)
 *  Date:    2026-08-22
 * ═══════════════════════════════════════════════════════════════════════
 */

#include <Wire.h>
#include <Adafruit_GFX.h>
#include <Adafruit_SSD1306.h>

// ─── Configuration Settings ──────────────────────────────────────────
#define SENSOR_BAUD             4800
#define RO_PIN                  4
#define DI_PIN                  5
#define DE_PIN                  16
#define RE_PIN                  17
#define SDA_PIN                 25
#define SCL_PIN                 26
#define SENSOR_READ_INTERVAL_MS 3000
#define SENSOR_TIMEOUT_MS       500
#define OLED_UPDATE_INTERVAL_MS 1000

// ─── OLED Setup ────────────────────────────────────────────────────────
#define OLED_WIDTH  128
#define OLED_HEIGHT  64
#define OLED_RESET   -1

Adafruit_SSD1306 oled(OLED_WIDTH, OLED_HEIGHT, &Wire, OLED_RESET);

// ─── RS485 Serial ─────────────────────────────────────────────────────
HardwareSerial rs485Serial(1);   // UART1

// ─── NPK State ────────────────────────────────────────────────────────
struct NPKData {
  uint16_t nitrogen    = 0;
  uint16_t phosphorus  = 0;
  uint16_t potassium   = 0;
  bool     valid       = false;   // true = last read returned proper data
  bool     sensorFound = false;   // true = at least one valid response ever
  uint32_t lastReadMs  = 0;
};

NPKData npkData;

// ─── Timing (non-blocking) ────────────────────────────────────────────
uint32_t lastSensorReadMs = 0;
uint32_t lastOledUpdateMs = 0;

// ─── Modbus RTU — NPK Sensor Query ────────────────────────────────────
// Standard RS485 NPK sensor Modbus RTU query frame
// Reads registers 0x0000–0x0002 (N, P, K)
static const uint8_t NPK_REQUEST[] = {
  0x01,   // Slave address
  0x03,   // Function code: Read Holding Registers
  0x00,   // Register start Hi
  0x00,   // Register start Lo
  0x00,   // Register count Hi
  0x03,   // Register count Lo: 3 registers (N, P, K)
  0x05,   // CRC Lo  (pre-computed for above bytes)
  0xCB    // CRC Hi
};

static const uint8_t NPK_RESPONSE_LEN = 11;  // Expected response length

// ─── CRC16 (Modbus) ───────────────────────────────────────────────────
uint16_t crc16(const uint8_t* buf, uint8_t len) {
  uint16_t crc = 0xFFFF;
  for (uint8_t i = 0; i < len; i++) {
    crc ^= (uint16_t)buf[i];
    for (uint8_t j = 0; j < 8; j++) {
      if (crc & 0x0001) {
        crc >>= 1;
        crc  ^= 0xA001;
      } else {
        crc >>= 1;
      }
    }
  }
  return crc;
}

// ─── RS485 Direction Control ───────────────────────────────────────────
inline void setTransmitMode() {
  digitalWrite(DE_PIN, HIGH);
  digitalWrite(RE_PIN, HIGH);
  delayMicroseconds(10);
}

inline void setReceiveMode() {
  // Small delay to ensure last byte is flushed before switching
  delayMicroseconds(200);
  digitalWrite(DE_PIN, LOW);
  digitalWrite(RE_PIN, LOW);
}

// ─── Read NPK Sensor ──────────────────────────────────────────────────
bool readNPKSensor() {
  // 1. Enable transmit, send Modbus request
  setTransmitMode();
  rs485Serial.write(NPK_REQUEST, sizeof(NPK_REQUEST));
  rs485Serial.flush();  // Wait until all bytes are transmitted

  // 2. Switch to receive
  setReceiveMode();

  // 3. Wait for response (up to SENSOR_TIMEOUT_MS)
  uint32_t start = millis();
  while (rs485Serial.available() < NPK_RESPONSE_LEN) {
    if (millis() - start > SENSOR_TIMEOUT_MS) {
      // Flush any partial garbage
      while (rs485Serial.available()) rs485Serial.read();
      return false;  // Timeout — no data
    }
    delay(1);
  }

  // 4. Read response bytes
  uint8_t response[NPK_RESPONSE_LEN];
  for (uint8_t i = 0; i < NPK_RESPONSE_LEN; i++) {
    response[i] = rs485Serial.read();
  }

  // Flush any extra bytes
  while (rs485Serial.available()) rs485Serial.read();

  // 5. Validate: slave address + function code
  if (response[0] != 0x01 || response[1] != 0x03 || response[2] != 0x06) {
    return false;
  }

  // 6. Validate CRC
  uint16_t receivedCRC = (uint16_t)response[NPK_RESPONSE_LEN - 2] |
                         ((uint16_t)response[NPK_RESPONSE_LEN - 1] << 8);
  uint16_t calcCRC     = crc16(response, NPK_RESPONSE_LEN - 2);
  if (receivedCRC != calcCRC) {
    return false;
  }

  // 7. Parse N, P, K from data bytes 3–8
  npkData.nitrogen   = ((uint16_t)response[3] << 8) | response[4];
  npkData.phosphorus = ((uint16_t)response[5] << 8) | response[6];
  npkData.potassium  = ((uint16_t)response[7] << 8) | response[8];
  npkData.valid      = true;
  npkData.sensorFound= true;
  npkData.lastReadMs = millis();
  return true;
}

// ─── OLED Display ────────────────────────────────────────────────────
void updateOLED() {
  oled.clearDisplay();
  oled.setTextColor(SSD1306_WHITE);

  // ── Title ──
  oled.setTextSize(1);
  oled.setCursor(8, 0);
  oled.print("GoBARDHAN NPK");

  oled.drawLine(0, 9, OLED_WIDTH - 1, 9, SSD1306_WHITE);

  // ── NPK Values ──
  oled.setTextSize(1);

  oled.setCursor(0, 13);
  oled.print("N:");
  oled.setCursor(18, 13);
  if (npkData.valid) {
    oled.print(npkData.nitrogen);
  } else {
    oled.print("--");
  }

  oled.setCursor(0, 24);
  oled.print("P:");
  oled.setCursor(18, 24);
  if (npkData.valid) {
    oled.print(npkData.phosphorus);
  } else {
    oled.print("--");
  }

  oled.setCursor(0, 35);
  oled.print("K:");
  oled.setCursor(18, 35);
  if (npkData.valid) {
    oled.print(npkData.potassium);
  } else {
    oled.print("--");
  }

  // ── Status area on right side ──
  oled.setCursor(70, 13);
  oled.print("mg/kg");

  oled.setCursor(70, 28);
  if (!npkData.valid) {
    oled.print("No Data");
  } else {
    oled.print("OK");
  }

  oled.drawLine(0, 45, OLED_WIDTH - 1, 45, SSD1306_WHITE);

  // ── Serial Status ──
  oled.setCursor(0, 48);
  oled.print("Mode: Data Cable");
  
  oled.display();
}

// ─── Setup ────────────────────────────────────────────────────────────
void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println("{\"type\":\"log\",\"message\":\"[GoBARDHAN NPK] Firmware v1.1.0 starting (Serial Mode)…\"}");

  // 1. GPIO
  pinMode(DE_PIN, OUTPUT);
  pinMode(RE_PIN, OUTPUT);
  setReceiveMode();

  // 2. OLED
  Wire.begin(SDA_PIN, SCL_PIN);
  if (!oled.begin(SSD1306_SWITCHCAPVCC, 0x3C)) {
    Serial.println("{\"type\":\"log\",\"message\":\"[OLED] Init FAILED\"}");
  } else {
    oled.clearDisplay();
    oled.setTextSize(1);
    oled.setTextColor(SSD1306_WHITE);
    oled.setCursor(16, 20);
    oled.print("GoBARDHAN NPK");
    oled.setCursor(24, 34);
    oled.print("Starting...");
    oled.display();
    Serial.println("{\"type\":\"log\",\"message\":\"[OLED] Initialized\"}");
  }

  // 3. RS485 Serial (UART1)
  rs485Serial.begin(SENSOR_BAUD, SERIAL_8N1, RO_PIN, DI_PIN);
  Serial.println("{\"type\":\"log\",\"message\":\"[RS485] Initialized\"}");

  // 4. Initial OLED update
  updateOLED();

  Serial.println("{\"type\":\"log\",\"message\":\"[Setup] Complete. Entering main loop.\"}");
}

// ─── Loop ─────────────────────────────────────────────────────────────
void loop() {
  uint32_t now = millis();

  // ── Read NPK sensor periodically ──────────────────────────────────
  if (now - lastSensorReadMs >= SENSOR_READ_INTERVAL_MS) {
    lastSensorReadMs = now;

    bool ok = readNPKSensor();
    if (ok) {
      // Print JSON so frontend Web Serial can parse it easily
      Serial.printf("{\"type\":\"npk_data\",\"n\":%u,\"p\":%u,\"k\":%u,\"sensor\":true}\n", 
                    npkData.nitrogen, npkData.phosphorus, npkData.potassium);
    } else {
      // Serial.println("{\"type\":\"log\",\"message\":\"[Sensor] Read failed or timeout\"}");
      // Do NOT clear previous values immediately — mark as invalid
      npkData.valid = false;
    }
  }

  // ── OLED refresh ─────────────────────────────────────────────────
  if (now - lastOledUpdateMs >= OLED_UPDATE_INTERVAL_MS) {
    lastOledUpdateMs = now;
    updateOLED();
  }
}
