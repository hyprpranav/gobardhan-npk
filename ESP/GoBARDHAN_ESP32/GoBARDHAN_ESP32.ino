/**
 * ═══════════════════════════════════════════════════════════════════════
 *  GoBARDHAN — All-in-One ESP32 Firmware (User-Bound Firebase RTDB)
 *  Hardware:
 *    - ESP32-WROOM-32 Dev Board
 *    - RS485 NPK Sensor + TTL-to-RS485 Converter (UART1: RO=4, DI=5, DE=16, RE=17)
 *    - DHT11 Temperature & Humidity Sensor (GPIO 27)
 *    - 2.4" SPI TFT 240x320 (ILI9341) + XPT2046 Touch (VSPI: 18,19,23, CS=21, DC=22, RST=25, LED=26, T_CS=32, T_IRQ=33)
 *
 *  User-Scoped Architecture (No Device ID Confusion):
 *    - Authenticates cleanly via Firebase Anonymous Auth (no user password stored on ESP32)
 *    - Reads /activeHardwareSession from Firebase RTDB to know which logged-in farmer/admin owns the current session
 *    - Streams live telemetry to /users/{activeUid}/liveSensor
 *    - On CAPTURE tap, uploads directly to /users/{activeUid}/sensorReadings
 *
 *  Required Arduino Libraries:
 *    1. LovyanGFX (by lovyan03)
 *    2. DHT sensor library (by Adafruit) + Adafruit Unified Sensor
 *
 *  Team: Hardware Project Development | Project Guide: Dr. K. Sheikh Davood
 * ═══════════════════════════════════════════════════════════════════════
 */

#include <Arduino.h>
#include <WiFi.h>
#include <WiFiClientSecure.h>
#include <HTTPClient.h>
#include <time.h>
#include <DHT.h>

#define LGFX_USE_V1
#include <LovyanGFX.hpp>

#ifndef VSPI_HOST
#define VSPI_HOST SPI3_HOST
#endif

// =======================================================================
// 1. USER CONFIGURATION (EDIT WI-FI CREDENTIALS ONLY)
// =======================================================================

#define FIRMWARE_VERSION        "2.1.0-USER-SCOPED"

// Wi-Fi Credentials
#define WIFI_SSID               "Gobardhan"
#define WIFI_PASSWORD           "12345678"
#define WIFI_CONNECT_TIMEOUT_MS 10000
#define WIFI_RECONNECT_MS       10000

// NTP Time (Asia/Kolkata IST = UTC +05:30 = 19800 seconds)
#define NTP_SERVER_1            "pool.ntp.org"
#define NTP_SERVER_2            "in.pool.ntp.org"
#define NTP_SERVER_3            "time.nist.gov"
#define IST_GMT_OFFSET_SEC      19800
#define IST_DAYLIGHT_OFFSET_SEC 0

// Live Firebase Configuration (gobardhan-npk)
#define FIREBASE_ENABLED        true
#define FIREBASE_API_KEY        "AIzaSyBS2PtBq0nHNkyMdqx_Jqpj11XkFIB_wds"
#define FIREBASE_DB_URL         "https://gobardhan-npk-default-rtdb.asia-southeast1.firebasedatabase.app"
#define CLOUD_HEARTBEAT_MS      10000
#define SESSION_POLL_MS         8000

// RS485 NPK Sensor Pins (Verified Existing Mapping)
#define NPK_BAUD                4800
#define NPK_RO_PIN              4
#define NPK_DI_PIN              5
#define NPK_DE_PIN              16
#define NPK_RE_PIN              17
#define NPK_READ_INTERVAL_MS    2500
#define NPK_TIMEOUT_MS          500
#define NPK_FAIL_THRESHOLD      2

// DHT11 Sensor Pin
#define DHT_PIN                 27
#define DHT_TYPE                DHT11
#define DHT_READ_INTERVAL_MS    2500

// 2.4" SPI TFT (240x320 Portrait) + XPT2046 Touch Pins (Shared VSPI)
// Comment TFT_DRIVER_ILI9341 and uncomment TFT_DRIVER_ST7789 if your PCB uses ST7789
#define TFT_DRIVER_ILI9341      1
// #define TFT_DRIVER_ST7789    1

#define TFT_WIDTH               240
#define TFT_HEIGHT              320
#define TFT_ROTATION            2       // 0 = Portrait, 2 = Inverted Portrait (180 deg flip)

#define TFT_SCK_PIN             18      // TFT SCK  & Touch T_CLK
#define TFT_MISO_PIN            19      // TFT MISO & Touch T_DO
#define TFT_MOSI_PIN            23      // TFT MOSI/SDI & Touch T_DIN
#define TFT_CS_PIN              21      // TFT CS
#define TFT_DC_PIN              22      // TFT DC
#define TFT_RST_PIN             25      // TFT RESET
#define TFT_LED_PIN             26      // TFT LED Backlight
#define TFT_BACKLIGHT_LEVEL     230     // 0..255

#define TOUCH_CS_PIN            32      // Touch T_CS
#define TOUCH_IRQ_PIN           33      // Touch T_IRQ
#define TOUCH_X_MIN             280
#define TOUCH_X_MAX             3850
#define TOUCH_Y_MIN             250
#define TOUCH_Y_MAX             3850
#define TOUCH_DEBOUNCE_MS       320

// =======================================================================
// 2. DATA STRUCTURES & ENUMS
// =======================================================================

struct NPKReading {
  uint16_t nitrogen      = 0;
  uint16_t phosphorus    = 0;
  uint16_t potassium     = 0;
  bool     valid         = false;
  bool     connected     = false;
  bool     everConnected = false;
  uint8_t  failCount     = 0;
  uint32_t lastSuccessMs = 0;
};

struct DHTReading {
  float    temperature = 0.0f;
  float    humidity    = 0.0f;
  bool     valid       = false;
  bool     connected   = false;
  uint32_t lastReadMs  = 0;
};

enum class CloudState {
  CLOUD_DISABLED = 0,
  CLOUD_NO_WIFI,
  CLOUD_AUTHENTICATING,
  CLOUD_NO_USER,
  CLOUD_READY,
  CLOUD_SYNCING,
  CLOUD_SYNCED,
  CLOUD_ERROR
};

enum class ScreenState {
  STARTUP_INIT = 0,
  STARTUP_READY,
  DASHBOARD
};

enum class TouchAction {
  NONE = 0,
  START_PRESSED,
  MODE_TOGGLED,
  CAPTURE_PRESSED
};

// =======================================================================
// 3. RS485 NPK SENSOR (MODBUS RTU)
// =======================================================================

static HardwareSerial rs485Serial(1);
static const uint8_t NPK_REQUEST[] = { 0x01, 0x03, 0x00, 0x00, 0x00, 0x03, 0x05, 0xCB };
static const uint8_t NPK_RESPONSE_LEN = 11;

class NPKSensor {
public:
  void begin() {
    pinMode(NPK_DE_PIN, OUTPUT);
    pinMode(NPK_RE_PIN, OUTPUT);
    setReceiveMode();
    rs485Serial.begin(NPK_BAUD, SERIAL_8N1, NPK_RO_PIN, NPK_DI_PIN);
  }

  bool poll() {
    uint32_t now = millis();
    if (_lastAttemptMs != 0 && (now - _lastAttemptMs < NPK_READ_INTERVAL_MS)) return false;
    _lastAttemptMs = now;

    if (!readModbusFrame()) {
      _data.valid = false;
      if (_data.failCount < 255) _data.failCount++;
      if (_data.failCount >= NPK_FAIL_THRESHOLD) _data.connected = false;
    }
    return true;
  }

  const NPKReading& getReading() const { return _data; }

private:
  NPKReading _data;
  uint32_t   _lastAttemptMs = 0;

  void setTransmitMode() {
    digitalWrite(NPK_DE_PIN, HIGH);
    digitalWrite(NPK_RE_PIN, HIGH);
    delayMicroseconds(10);
  }

  void setReceiveMode() {
    delayMicroseconds(200);
    digitalWrite(NPK_DE_PIN, LOW);
    digitalWrite(NPK_RE_PIN, LOW);
  }

  uint16_t crc16(const uint8_t* buf, uint8_t len) {
    uint16_t crc = 0xFFFF;
    for (uint8_t i = 0; i < len; i++) {
      crc ^= (uint16_t)buf[i];
      for (uint8_t j = 0; j < 8; j++) {
        crc = (crc & 0x0001) ? ((crc >> 1) ^ 0xA001) : (crc >> 1);
      }
    }
    return crc;
  }

  bool readModbusFrame() {
    while (rs485Serial.available()) rs485Serial.read();

    setTransmitMode();
    rs485Serial.write(NPK_REQUEST, sizeof(NPK_REQUEST));
    rs485Serial.flush();
    setReceiveMode();

    uint32_t start = millis();
    while (rs485Serial.available() < NPK_RESPONSE_LEN) {
      if (millis() - start > NPK_TIMEOUT_MS) {
        while (rs485Serial.available()) rs485Serial.read();
        return false;
      }
      delay(1);
    }

    uint8_t response[NPK_RESPONSE_LEN];
    for (uint8_t i = 0; i < NPK_RESPONSE_LEN; i++) response[i] = rs485Serial.read();
    while (rs485Serial.available()) rs485Serial.read();

    if (response[0] != 0x01 || response[1] != 0x03 || response[2] != 0x06) return false;

    uint16_t receivedCRC = (uint16_t)response[NPK_RESPONSE_LEN - 2] |
                           ((uint16_t)response[NPK_RESPONSE_LEN - 1] << 8);
    if (receivedCRC != crc16(response, NPK_RESPONSE_LEN - 2)) return false;

    _data.nitrogen      = ((uint16_t)response[3] << 8) | response[4];
    _data.phosphorus    = ((uint16_t)response[5] << 8) | response[6];
    _data.potassium     = ((uint16_t)response[7] << 8) | response[8];
    _data.valid         = true;
    _data.connected     = true;
    _data.everConnected = true;
    _data.failCount     = 0;
    _data.lastSuccessMs = millis();
    return true;
  }
};

// =======================================================================
// 4. DHT11 SENSOR
// =======================================================================

static DHT dhtDevice(DHT_PIN, DHT_TYPE);

class DHTSensor {
public:
  void begin() { dhtDevice.begin(); }

  bool poll() {
    uint32_t now = millis();
    if (_lastAttemptMs != 0 && (now - _lastAttemptMs < DHT_READ_INTERVAL_MS)) return false;
    _lastAttemptMs = now;

    float h = dhtDevice.readHumidity();
    float t = dhtDevice.readTemperature();

    if (isnan(h) || isnan(t) || h < 0.0f || h > 100.0f || t < -20.0f || t > 80.0f) {
      _data.valid = false;
      if (_failCount < 255) _failCount++;
      if (_failCount >= 3) _data.connected = false;
      return true;
    }

    _data.temperature = t;
    _data.humidity    = h;
    _data.valid       = true;
    _data.connected   = true;
    _data.lastReadMs  = now;
    _failCount        = 0;
    return true;
  }

  const DHTReading& getReading() const { return _data; }

private:
  DHTReading _data;
  uint32_t   _lastAttemptMs = 0;
  uint8_t    _failCount     = 0;
};

// =======================================================================
// 5. WI-FI & NTP TIME MANAGER (ASIA/KOLKATA IST)
// =======================================================================

class WifiManager {
public:
  void begin() {
    WiFi.mode(WIFI_STA);
    WiFi.setAutoReconnect(true);
    WiFi.begin(WIFI_SSID, WIFI_PASSWORD);

    uint32_t start = millis();
    while (WiFi.status() != WL_CONNECTED && (millis() - start < WIFI_CONNECT_TIMEOUT_MS)) {
      delay(250);
    }
    if (WiFi.status() == WL_CONNECTED) syncNTP();
    _lastReconnectAttemptMs = millis();
  }

  void loop() {
    if (WiFi.status() == WL_CONNECTED) {
      if (!_ntpConfigured) {
        syncNTP();
      } else if (!_timeSynced) {
        struct tm timeinfo;
        if (getLocalTime(&timeinfo, 10) && (timeinfo.tm_year + 1900 >= 2024)) _timeSynced = true;
      }
      return;
    }

    uint32_t now = millis();
    if (now - _lastReconnectAttemptMs >= WIFI_RECONNECT_MS) {
      _lastReconnectAttemptMs = now;
      WiFi.disconnect();
      WiFi.begin(WIFI_SSID, WIFI_PASSWORD);
    }
  }

  bool isConnected() const { return WiFi.status() == WL_CONNECTED; }
  String getIP() const { return isConnected() ? WiFi.localIP().toString() : String("Offline"); }

  bool getFormattedDate(char* buf, size_t len) const {
    struct tm timeinfo;
    if (!getLocalTime(&timeinfo, 5) || (timeinfo.tm_year + 1900 < 2024)) {
      snprintf(buf, len, "-- --- ----");
      return false;
    }
    strftime(buf, len, "%d %b %Y", &timeinfo);
    return true;
  }

  bool getFormattedTime(char* buf, size_t len) const {
    struct tm timeinfo;
    if (!getLocalTime(&timeinfo, 5) || (timeinfo.tm_year + 1900 < 2024)) {
      snprintf(buf, len, "--:--:-- IST");
      return false;
    }
    strftime(buf, len, "%H:%M:%S", &timeinfo);
    return true;
  }

  uint64_t getEpochMillis() const {
    time_t nowSec = 0;
    time(&nowSec);
    if (nowSec < 1700000000) return (uint64_t)millis();
    return (uint64_t)nowSec * 1000ULL;
  }

private:
  uint32_t _lastReconnectAttemptMs = 0;
  bool     _ntpConfigured          = false;
  bool     _timeSynced             = false;

  void syncNTP() {
    if (_ntpConfigured) return;
    configTime(IST_GMT_OFFSET_SEC, IST_DAYLIGHT_OFFSET_SEC, NTP_SERVER_1, NTP_SERVER_2, NTP_SERVER_3);
    _ntpConfigured = true;
    struct tm timeinfo;
    if (getLocalTime(&timeinfo, 2500) && (timeinfo.tm_year + 1900 >= 2024)) _timeSynced = true;
  }
};

// =======================================================================
// 6. FIREBASE ANONYMOUS AUTH + ACTIVE-USER RTDB CLIENT
// =======================================================================

class FirebaseClient {
public:
  void begin() {
    if (!FIREBASE_ENABLED) { _state = CloudState::CLOUD_DISABLED; return; }
    _state = (WiFi.status() == WL_CONNECTED) ? CloudState::CLOUD_AUTHENTICATING : CloudState::CLOUD_NO_WIFI;
  }

  void loop() {
    if (!FIREBASE_ENABLED) return;
    if (WiFi.status() != WL_CONNECTED) { _state = CloudState::CLOUD_NO_WIFI; return; }
    if (!ensureAuth()) return;

    uint32_t now = millis();
    if (_lastSessionPollMs == 0 || (now - _lastSessionPollMs >= SESSION_POLL_MS)) {
      _lastSessionPollMs = now;
      fetchActiveUserSession();
    }
  }

  bool isReady() const { return _authenticated && _idToken.length() > 0; }
  bool hasActiveUser() const { return _activeUid.length() > 0; }
  String getActiveUserName() const { return _activeUserName.length() ? _activeUserName : String("NO USER"); }
  CloudState getState() const { return _state; }

  String getStateLabel() const {
    switch (_state) {
      case CloudState::CLOUD_DISABLED:       return "OFF";
      case CloudState::CLOUD_NO_WIFI:        return "WAIT";
      case CloudState::CLOUD_AUTHENTICATING: return "AUTH";
      case CloudState::CLOUD_NO_USER:        return "BIND";
      case CloudState::CLOUD_READY:          return "READY";
      case CloudState::CLOUD_SYNCING:        return "SYNC..";
      case CloudState::CLOUD_SYNCED:         return "SYNCED";
      case CloudState::CLOUD_ERROR:          return "ERR";
      default:                               return "--";
    }
  }

  bool updateUserLiveSensor(const NPKReading& npk,
                            const DHTReading& dht,
                            const String& mode,
                            bool wifiConnected,
                            const String& ip,
                            uint64_t timestampMs) {
    if (!ensureAuth()) return false;
    if (_activeUid.length() == 0) {
      _state = CloudState::CLOUD_NO_USER;
      return false;
    }
    _state = CloudState::CLOUD_SYNCING;

    String url = String(FIREBASE_DB_URL) + "/users/" + _activeUid + "/liveSensor.json?auth=" + _idToken;
    String payload = "{";
    payload += "\"online\":true,";
    payload += "\"wifiConnected\":" + String(wifiConnected ? "true" : "false") + ",";
    payload += "\"sensorConnected\":" + String(npk.connected ? "true" : "false") + ",";
    payload += "\"dataValid\":" + String(npk.valid ? "true" : "false") + ",";
    payload += "\"dhtConnected\":" + String(dht.connected ? "true" : "false") + ",";
    payload += "\"nitrogen\":" + String(npk.nitrogen) + ",";
    payload += "\"phosphorus\":" + String(npk.phosphorus) + ",";
    payload += "\"potassium\":" + String(npk.potassium) + ",";
    payload += "\"temperature\":" + String(dht.connected ? String(dht.temperature, 1) : "null") + ",";
    payload += "\"humidity\":" + String(dht.connected ? String(dht.humidity, 1) : "null") + ",";
    payload += "\"mode\":\"" + mode + "\",";
    payload += "\"ip\":\"" + ip + "\",";
    payload += "\"firmware\":\"" + String(FIRMWARE_VERSION) + "\",";
    payload += "\"timestamp\":" + String((unsigned long long)timestampMs);
    payload += "}";

    String resp;
    int code = 0;
    bool ok = httpRequest("PATCH", url, payload, resp, code);
    if (ok) {
      _state = CloudState::CLOUD_SYNCED;
    } else {
      if (code == 401) _authenticated = false;
      _state = CloudState::CLOUD_ERROR;
    }
    return ok;
  }

  bool uploadCapture(const NPKReading& npk,
                     const DHTReading& dht,
                     const String& mode,
                     uint64_t timestampMs) {
    if (!ensureAuth() || !npk.connected || _activeUid.length() == 0) return false;
    _state = CloudState::CLOUD_SYNCING;

    String url = String(FIREBASE_DB_URL) + "/users/" + _activeUid + "/sensorReadings.json?auth=" + _idToken;
    String payload = "{";
    payload += "\"nitrogen\":" + String(npk.nitrogen) + ",";
    payload += "\"phosphorus\":" + String(npk.phosphorus) + ",";
    payload += "\"potassium\":" + String(npk.potassium) + ",";
    payload += "\"temperature\":" + String(dht.connected ? String(dht.temperature, 1) : "null") + ",";
    payload += "\"humidity\":" + String(dht.connected ? String(dht.humidity, 1) : "null") + ",";
    payload += "\"mode\":\"" + mode + "\",";
    payload += "\"timestamp\":" + String((unsigned long long)timestampMs) + ",";
    payload += "\"source\":\"esp32\"";
    payload += "}";

    String resp;
    int code = 0;
    bool ok = httpRequest("POST", url, payload, resp, code);
    if (ok) {
      _state = CloudState::CLOUD_SYNCED;
    } else {
      if (code == 401) _authenticated = false;
      _state = CloudState::CLOUD_ERROR;
    }
    return ok;
  }

private:
  CloudState _state           = CloudState::CLOUD_DISABLED;
  bool       _authenticated   = false;
  String     _idToken;
  String     _refreshToken;
  String     _activeUid;
  String     _activeUserName;
  uint32_t   _tokenExpiryMs   = 0;
  uint32_t   _lastAuthAttempt = 0;
  uint32_t   _lastSessionPollMs = 0;

  static String extractJsonString(const String& json, const String& key) {
    String pattern = "\"" + key + "\"";
    int keyIdx = json.indexOf(pattern);
    if (keyIdx < 0) return "";
    int colonIdx = json.indexOf(':', keyIdx + pattern.length());
    if (colonIdx < 0) return "";
    int q1 = json.indexOf('"', colonIdx + 1);
    if (q1 < 0) return "";
    int q2 = json.indexOf('"', q1 + 1);
    if (q2 < 0) return "";
    return json.substring(q1 + 1, q2);
  }

  bool httpRequest(const String& method, const String& url, const String& payload, String& responseOut, int& httpCodeOut) {
    WiFiClientSecure client;
    client.setInsecure();

    HTTPClient http;
    http.setTimeout(8000);
    if (!http.begin(client, url)) return false;

    if (method == "POST" || method == "PATCH" || method == "PUT") {
      http.addHeader("Content-Type", "application/json");
    }

    if (method == "POST")       httpCodeOut = http.POST(payload);
    else if (method == "PATCH") httpCodeOut = http.PATCH(payload);
    else if (method == "PUT")   httpCodeOut = http.PUT(payload);
    else                        httpCodeOut = http.GET();

    responseOut = http.getString();
    http.end();
    return (httpCodeOut >= 200 && httpCodeOut < 300);
  }

  bool signInAnonymously() {
    _state = CloudState::CLOUD_AUTHENTICATING;
    String url = String("https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=") + FIREBASE_API_KEY;
    String body = "{\"returnSecureToken\":true}";

    String resp;
    int code = 0;
    if (!httpRequest("POST", url, body, resp, code)) {
      _authenticated = false;
      _state = CloudState::CLOUD_ERROR;
      return false;
    }

    String token   = extractJsonString(resp, "idToken");
    String refresh = extractJsonString(resp, "refreshToken");
    String expStr  = extractJsonString(resp, "expiresIn");

    if (token.length() == 0) {
      _authenticated = false;
      _state = CloudState::CLOUD_ERROR;
      return false;
    }

    _idToken      = token;
    _refreshToken = refresh;
    uint32_t expSec = expStr.length() ? (uint32_t)expStr.toInt() : 3600;
    if (expSec < 120) expSec = 3600;
    _tokenExpiryMs = millis() + (expSec - 90) * 1000UL;
    _authenticated = true;
    _state         = CloudState::CLOUD_READY;
    return true;
  }

  bool refreshIdToken() {
    if (_refreshToken.length() == 0) return signInAnonymously();

    WiFiClientSecure client;
    client.setInsecure();
    HTTPClient http;
    http.setTimeout(8000);

    String url = String("https://securetoken.googleapis.com/v1/token?key=") + FIREBASE_API_KEY;
    if (!http.begin(client, url)) return signInAnonymously();

    http.addHeader("Content-Type", "application/x-www-form-urlencoded");
    int code = http.POST("grant_type=refresh_token&refresh_token=" + _refreshToken);
    String resp = http.getString();
    http.end();

    if (code < 200 || code >= 300) return signInAnonymously();

    String token   = extractJsonString(resp, "id_token");
    String refresh = extractJsonString(resp, "refresh_token");
    String expStr  = extractJsonString(resp, "expires_in");
    if (token.length() == 0) return signInAnonymously();

    _idToken = token;
    if (refresh.length()) _refreshToken = refresh;
    uint32_t expSec = expStr.length() ? (uint32_t)expStr.toInt() : 3600;
    if (expSec < 120) expSec = 3600;
    _tokenExpiryMs = millis() + (expSec - 90) * 1000UL;
    _authenticated = true;
    return true;
  }

  bool ensureAuth() {
    if (WiFi.status() != WL_CONNECTED) return false;
    uint32_t now = millis();
    if (_authenticated && (int32_t)(_tokenExpiryMs - now) > 0) return true;
    if (_lastAuthAttempt != 0 && (now - _lastAuthAttempt < 15000)) return false;
    _lastAuthAttempt = now;
    return _authenticated ? refreshIdToken() : signInAnonymously();
  }

  void fetchActiveUserSession() {
    String url = String(FIREBASE_DB_URL) + "/activeHardwareSession.json?auth=" + _idToken;
    String resp;
    int code = 0;
    if (!httpRequest("GET", url, "", resp, code)) {
      if (code == 401) _authenticated = false;
      return;
    }
    if (resp == "null" || resp.length() < 5) {
      _activeUid = "";
      _activeUserName = "";
      _state = CloudState::CLOUD_NO_USER;
      return;
    }
    String uid = extractJsonString(resp, "activeUid");
    String uname = extractJsonString(resp, "activeUserName");
    if (uid.length() > 0) {
      _activeUid = uid;
      _activeUserName = uname;
      if (_state == CloudState::CLOUD_NO_USER || _state == CloudState::CLOUD_AUTHENTICATING) {
        _state = CloudState::CLOUD_READY;
      }
    } else {
      _activeUid = "";
      _activeUserName = "";
      _state = CloudState::CLOUD_NO_USER;
    }
  }
};

// =======================================================================
// 7. LOVYANGFX 2.4" PORTRAIT TFT + XPT2046 TOUCH UI
// =======================================================================

class GoBARDHAN_LGFX : public lgfx::LGFX_Device {
#ifdef TFT_DRIVER_ST7789
  lgfx::Panel_ST7789  _panel_instance;
#else
  lgfx::Panel_ILI9341 _panel_instance;
#endif
  lgfx::Bus_SPI       _bus_instance;
  lgfx::Touch_XPT2046 _touch_instance;
  lgfx::Light_PWM     _light_instance;

public:
  GoBARDHAN_LGFX() {
    {
      auto cfg = _bus_instance.config();
      cfg.spi_host   = VSPI_HOST;
      cfg.spi_mode   = 0;
      cfg.freq_write = 40000000;
      cfg.freq_read  = 16000000;
      cfg.spi_3wire  = false;
      cfg.use_lock   = true;
      cfg.pin_sclk   = TFT_SCK_PIN;
      cfg.pin_mosi   = TFT_MOSI_PIN;
      cfg.pin_miso   = TFT_MISO_PIN;
      cfg.pin_dc     = TFT_DC_PIN;
      _bus_instance.config(cfg);
      _panel_instance.setBus(&_bus_instance);
    }
    {
      auto cfg = _panel_instance.config();
      cfg.pin_cs           = TFT_CS_PIN;
      cfg.pin_rst          = TFT_RST_PIN;
      cfg.pin_busy         = -1;
      cfg.panel_width      = TFT_WIDTH;
      cfg.panel_height     = TFT_HEIGHT;
      cfg.offset_x         = 0;
      cfg.offset_y         = 0;
      cfg.offset_rotation  = 0;
      cfg.dummy_read_pixel = 8;
      cfg.dummy_read_bits  = 1;
      cfg.readable         = true;
      cfg.invert           = false;
      cfg.rgb_order        = false;
      _panel_instance.config(cfg);
    }
    {
      auto cfg = _light_instance.config();
      cfg.pin_bl      = TFT_LED_PIN;
      cfg.invert      = false;
      cfg.freq        = 20000;
      cfg.pwm_channel = 7;
      _light_instance.config(cfg);
      _panel_instance.setLight(&_light_instance);
    }
    {
      auto cfg = _touch_instance.config();
      cfg.x_min      = TOUCH_X_MIN;
      cfg.x_max      = TOUCH_X_MAX;
      cfg.y_min      = TOUCH_Y_MIN;
      cfg.y_max      = TOUCH_Y_MAX;
      cfg.pin_int    = TOUCH_IRQ_PIN;
      cfg.bus_shared = true;
      cfg.spi_host   = VSPI_HOST;
      cfg.pin_sclk   = TFT_SCK_PIN;
      cfg.pin_mosi   = TFT_MOSI_PIN;
      cfg.pin_miso   = TFT_MISO_PIN;
      cfg.pin_cs     = TOUCH_CS_PIN;
      cfg.freq       = 1000000;
      _touch_instance.config(cfg);
      _panel_instance.setTouch(&_touch_instance);
    }
    setPanel(&_panel_instance);
  }
};

static GoBARDHAN_LGFX tft;

static const uint32_t CLR_BG          = 0x0B1512;
static const uint32_t CLR_SURFACE     = 0x13241E;
static const uint32_t CLR_SURFACE_ALT = 0x1A3129;
static const uint32_t CLR_BORDER      = 0x25473B;
static const uint32_t CLR_PRIMARY     = 0x1A6B3A;
static const uint32_t CLR_EMERALD     = 0x27AE60;
static const uint32_t CLR_TEXT        = 0xF3F7F4;
static const uint32_t CLR_MUTED       = 0x94ABA0;
static const uint32_t CLR_BLUE        = 0x2196F3;
static const uint32_t CLR_CORAL       = 0xFF5722;
static const uint32_t CLR_PURPLE      = 0xAB47BC;
static const uint32_t CLR_AMBER       = 0xF59E0B;
static const uint32_t CLR_CYAN        = 0x06B6D4;
static const uint32_t CLR_RED         = 0xEF4444;

static const int START_BTN_X = 45,  START_BTN_Y = 224, START_BTN_W = 150, START_BTN_H = 46;
static const int MODE_BTN_X  = 8,   MODE_BTN_Y  = 234, MODE_BTN_W  = 100, MODE_BTN_H  = 40;
static const int CAP_BTN_X   = 114, CAP_BTN_Y   = 234, CAP_BTN_W   = 118, CAP_BTN_H   = 40;

class DisplayUI {
public:
  void begin() {
    if (TOUCH_IRQ_PIN >= 0) pinMode(TOUCH_IRQ_PIN, INPUT_PULLUP);
    tft.init();
    tft.setRotation(TFT_ROTATION);
    tft.setBrightness(TFT_BACKLIGHT_LEVEL);
    tft.fillScreen(CLR_BG);
  }

  void showInitScreen(const char* stepLabel, bool npkReady, bool dhtReady, bool wifiReady, bool cloudReady) {
    _screen = ScreenState::STARTUP_INIT;
    static bool shellDrawn = false;
    if (!shellDrawn) {
      shellDrawn = true;
      tft.fillScreen(CLR_BG);
      tft.fillRect(0, 0, TFT_WIDTH, 96, CLR_PRIMARY);
      tft.fillCircle(215, 22, 34, 0x227F48);
      tft.fillCircle(28, 86, 20, 0x14532E);

      tft.setTextDatum(MC_DATUM);
      tft.setTextColor(CLR_TEXT, CLR_PRIMARY);
      tft.setTextSize(3);
      tft.drawString("GoBARDHAN", 120, 40);

      tft.setTextSize(1);
      tft.setTextColor(0xC8E6C9, CLR_PRIMARY);
      tft.drawString("INITIALIZING SYSTEM...", 120, 72);

      tft.setTextColor(CLR_MUTED, CLR_BG);
      tft.drawString("Hardware Project Development", 120, 302);
    }

    tft.fillRoundRect(16, 114, 208, 134, 10, CLR_SURFACE);
    tft.drawRoundRect(16, 114, 208, 134, 10, CLR_BORDER);

    auto drawRow = [](int y, const char* label, bool ok, const char* failTxt) {
      tft.setTextDatum(ML_DATUM); tft.setTextSize(1);
      tft.setTextColor(CLR_TEXT, CLR_SURFACE); tft.drawString(label, 28, y);
      tft.setTextDatum(MR_DATUM);
      tft.setTextColor(ok ? CLR_EMERALD : CLR_AMBER, CLR_SURFACE); tft.drawString(ok ? "READY" : failTxt, 212, y);
    };

    drawRow(136, "RS485 NPK Sensor", npkReady,   "WAIT");
    drawRow(162, "DHT11 Temp/Hum",   dhtReady,   "WAIT");
    drawRow(188, "Wi-Fi & IST NTP",  wifiReady,  "OFFLINE");
    drawRow(214, "Firebase Cloud",   cloudReady, "STANDBY");

    tft.fillRect(16, 258, 208, 24, CLR_BG);
    tft.setTextDatum(MC_DATUM); tft.setTextSize(1);
    tft.setTextColor(CLR_EMERALD, CLR_BG);
    tft.drawString(stepLabel, 120, 270);
  }

  void showWelcomeScreen() {
    _screen = ScreenState::STARTUP_READY;
    tft.fillScreen(CLR_BG);
    tft.fillRect(0, 0, TFT_WIDTH, 118, CLR_PRIMARY);
    tft.fillCircle(210, 20, 40, 0x227F48);

    tft.setTextDatum(MC_DATUM);
    tft.setTextColor(0xC8E6C9, CLR_PRIMARY); tft.setTextSize(1);
    tft.drawString("SMART AGRI & SLURRY INTELLIGENCE", 120, 34);
    tft.setTextColor(CLR_TEXT, CLR_PRIMARY); tft.setTextSize(3);
    tft.drawString("GoBARDHAN", 120, 72);

    tft.fillRoundRect(18, 134, 204, 72, 12, CLR_SURFACE);
    tft.drawRoundRect(18, 134, 204, 72, 12, CLR_BORDER);
    tft.setTextColor(CLR_TEXT, CLR_SURFACE); tft.setTextSize(2);
    tft.drawString("WELCOME TO", 120, 158);
    tft.setTextColor(CLR_EMERALD, CLR_SURFACE);
    tft.drawString("GoBARDHAN", 120, 184);

    tft.fillRoundRect(START_BTN_X, START_BTN_Y, START_BTN_W, START_BTN_H, 23, CLR_EMERALD);
    tft.drawRoundRect(START_BTN_X, START_BTN_Y, START_BTN_W, START_BTN_H, 23, 0x6EE7B7);
    tft.setTextColor(0x062111, CLR_EMERALD); tft.setTextSize(2);
    tft.drawString("START", 120, START_BTN_Y + 23);

    tft.setTextSize(1); tft.setTextColor(CLR_MUTED, CLR_BG);
    tft.drawString("Hardware Project Development", 120, 298);
  }

  void showDashboard() {
    _screen = ScreenState::DASHBOARD;
    _headerDrawn = _dhtDrawn = _npkDrawn = _bottomDrawn = false;
    _prevMode = _prevCloudLabel = _prevUserLabel = "";
    tft.fillScreen(CLR_BG);
    tft.drawFastHLine(0, 43, TFT_WIDTH, CLR_BORDER);
    tft.drawFastHLine(0, 281, TFT_WIDTH, CLR_BORDER);
  }

  void showCaptureFeedback(bool success, const char* message) {
    _feedbackActive = true;
    _feedbackUntilMs = millis() + 2000;

    uint32_t bg = success ? CLR_PRIMARY : CLR_RED;
    tft.fillRoundRect(8, 234, 224, 40, 8, bg);
    tft.drawRoundRect(8, 234, 224, 40, 8, 0xFFFFFF);
    tft.setTextDatum(MC_DATUM); tft.setTextSize(1);
    tft.setTextColor(0xFFFFFF, bg);
    tft.drawString(message, 120, 254);
  }

  void updateDashboard(const NPKReading& npk,
                       const DHTReading& dht,
                       const char* dateStr,
                       const char* timeStr,
                       bool wifiConnected,
                       CloudState cloudState,
                       const char* cloudLabel,
                       const char* activeUser,
                       const String& mode) {
    if (_screen != ScreenState::DASHBOARD) return;

    drawHeader(dateStr, timeStr, wifiConnected, activeUser);
    drawDHTSection(dht);
    drawNPKSection(npk);

    if (_feedbackActive && (int32_t)(millis() - _feedbackUntilMs) >= 0) {
      _feedbackActive = false;
      _prevMode = "";
    }
    if (!_feedbackActive) drawControls(mode);
    drawBottomBar(npk.connected, wifiConnected, cloudState, cloudLabel);
  }

  TouchAction pollTouch() {
    uint16_t tx = 0, ty = 0;
    if (!tft.getTouch(&tx, &ty)) return TouchAction::NONE;
    uint32_t now = millis();
    if (now - _lastTouchMs < TOUCH_DEBOUNCE_MS) return TouchAction::NONE;
    _lastTouchMs = now;

    if (_screen == ScreenState::STARTUP_READY) {
      if (tx >= START_BTN_X && tx <= START_BTN_X + START_BTN_W &&
          ty >= START_BTN_Y && ty <= START_BTN_Y + START_BTN_H) {
        return TouchAction::START_PRESSED;
      }
    } else if (_screen == ScreenState::DASHBOARD && !_feedbackActive) {
      if (tx >= MODE_BTN_X && tx <= MODE_BTN_X + MODE_BTN_W &&
          ty >= MODE_BTN_Y && ty <= MODE_BTN_Y + MODE_BTN_H) {
        return TouchAction::MODE_TOGGLED;
      }
      if (tx >= CAP_BTN_X && tx <= CAP_BTN_X + CAP_BTN_W &&
          ty >= CAP_BTN_Y && ty <= CAP_BTN_Y + CAP_BTN_H) {
        return TouchAction::CAPTURE_PRESSED;
      }
    }
    return TouchAction::NONE;
  }

  ScreenState getScreenState() const { return _screen; }

private:
  ScreenState _screen = ScreenState::STARTUP_INIT;
  uint32_t _lastTouchMs = 0, _feedbackUntilMs = 0;
  bool _feedbackActive = false;

  String _prevDate, _prevTime, _prevMode, _prevCloudLabel, _prevUserLabel;
  bool _prevWifi = false, _headerDrawn = false;
  float _prevTemp = -999.0f, _prevHum = -999.0f;
  bool _prevDhtConn = false, _dhtDrawn = false;
  uint16_t _prevN = 65535, _prevP = 65535, _prevK = 65535;
  bool _prevNpkConn = false, _prevNpkValid = false, _npkDrawn = false;
  bool _prevBottomNpk = false, _prevBottomWifi = false, _bottomDrawn = false;

  void drawHeader(const char* dateStr, const char* timeStr, bool wifiConnected, const char* activeUser) {
    String dStr(dateStr), tStr(timeStr), uStr(activeUser);
    if (_headerDrawn && dStr == _prevDate && tStr == _prevTime &&
        wifiConnected == _prevWifi && uStr == _prevUserLabel) return;
    _prevDate = dStr; _prevTime = tStr; _prevWifi = wifiConnected;
    _prevUserLabel = uStr; _headerDrawn = true;

    tft.fillRect(0, 0, TFT_WIDTH, 42, CLR_PRIMARY);
    tft.setTextDatum(ML_DATUM); tft.setTextSize(2);
    tft.setTextColor(CLR_TEXT, CLR_PRIMARY);
    tft.drawString("GoBARDHAN", 8, 13);

    // Date + Active User on lower-left
    char sub[32];
    snprintf(sub, sizeof(sub), "%s | %.10s", dateStr, activeUser);
    tft.setTextSize(1);
    tft.setTextColor(0xC8E6C9, CLR_PRIMARY);
    tft.drawString(sub, 8, 33);

    tft.fillCircle(228, 13, 5, wifiConnected ? 0x4ADE80 : CLR_RED);
    tft.setTextDatum(MR_DATUM);
    tft.setTextColor(CLR_TEXT, CLR_PRIMARY);
    tft.drawString(wifiConnected ? "WiFi" : "OFF", 218, 13);
    tft.setTextColor(0xE2F7E9, CLR_PRIMARY);
    tft.drawString(timeStr, 232, 33);
  }

  void drawDHTSection(const DHTReading& dht) {
    if (_dhtDrawn && dht.connected == _prevDhtConn &&
        fabsf(dht.temperature - _prevTemp) < 0.1f &&
        fabsf(dht.humidity - _prevHum) < 0.5f) return;
    _prevDhtConn = dht.connected; _prevTemp = dht.temperature; _prevHum = dht.humidity; _dhtDrawn = true;

    tft.fillRoundRect(8, 48, 108, 48, 8, CLR_SURFACE);
    tft.drawRoundRect(8, 48, 108, 48, 8, CLR_BORDER);
    tft.fillRect(8, 54, 4, 36, CLR_AMBER);
    tft.setTextDatum(TL_DATUM); tft.setTextSize(1); tft.setTextColor(CLR_MUTED, CLR_SURFACE);
    tft.drawString("TEMP", 18, 54);
    tft.setTextDatum(BL_DATUM); tft.setTextSize(2);
    if (dht.connected) {
      char buf[12]; snprintf(buf, sizeof(buf), "%.1f C", dht.temperature);
      tft.setTextColor(CLR_TEXT, CLR_SURFACE); tft.drawString(buf, 18, 88);
    } else {
      tft.setTextColor(CLR_AMBER, CLR_SURFACE); tft.drawString("--.- C", 18, 88);
    }

    tft.fillRoundRect(124, 48, 108, 48, 8, CLR_SURFACE);
    tft.drawRoundRect(124, 48, 108, 48, 8, CLR_BORDER);
    tft.fillRect(124, 54, 4, 36, CLR_CYAN);
    tft.setTextDatum(TL_DATUM); tft.setTextSize(1); tft.setTextColor(CLR_MUTED, CLR_SURFACE);
    tft.drawString("HUMIDITY", 134, 54);
    tft.setTextDatum(BL_DATUM); tft.setTextSize(2);
    if (dht.connected) {
      char buf[12]; snprintf(buf, sizeof(buf), "%.0f %%", dht.humidity);
      tft.setTextColor(CLR_TEXT, CLR_SURFACE); tft.drawString(buf, 134, 88);
    } else {
      tft.setTextColor(CLR_CYAN, CLR_SURFACE); tft.drawString("-- %", 134, 88);
    }
  }

  void drawNPKCard(int y, const char* sym, const char* name, uint16_t val, bool connected, bool valid, uint32_t accent) {
    tft.fillRoundRect(8, y, 224, 38, 8, CLR_SURFACE);
    tft.drawRoundRect(8, y, 224, 38, 8, CLR_BORDER);
    tft.fillRoundRect(12, y + 5, 28, 28, 6, accent);

    tft.setTextDatum(MC_DATUM); tft.setTextSize(2); tft.setTextColor(0xFFFFFF, accent);
    tft.drawString(sym, 26, y + 19);

    tft.setTextDatum(ML_DATUM); tft.setTextSize(1); tft.setTextColor(CLR_TEXT, CLR_SURFACE);
    tft.drawString(name, 48, y + 13);
    tft.setTextColor(CLR_MUTED, CLR_SURFACE);
    tft.drawString(connected ? (valid ? "mg/kg" : "mg/kg (HOLD)") : "Disconnected", 48, y + 27);

    tft.setTextDatum(MR_DATUM);
    if (connected) {
      char buf[10]; snprintf(buf, sizeof(buf), "%u", val);
      tft.setTextSize(2); tft.setTextColor(valid ? CLR_TEXT : CLR_AMBER, CLR_SURFACE);
      tft.drawString(buf, 224, y + 19);
    } else {
      tft.setTextSize(1); tft.setTextColor(CLR_RED, CLR_SURFACE);
      tft.drawString("NO PROBE", 224, y + 19);
    }
  }

  void drawNPKSection(const NPKReading& npk) {
    if (_npkDrawn && npk.nitrogen == _prevN && npk.phosphorus == _prevP &&
        npk.potassium == _prevK && npk.connected == _prevNpkConn && npk.valid == _prevNpkValid) return;
    _prevN = npk.nitrogen; _prevP = npk.phosphorus; _prevK = npk.potassium;
    _prevNpkConn = npk.connected; _prevNpkValid = npk.valid; _npkDrawn = true;

    drawNPKCard(102, "N", "Nitrogen",   npk.nitrogen,   npk.connected, npk.valid, CLR_BLUE);
    drawNPKCard(144, "P", "Phosphorus", npk.phosphorus, npk.connected, npk.valid, CLR_CORAL);
    drawNPKCard(186, "K", "Potassium",  npk.potassium,  npk.connected, npk.valid, CLR_PURPLE);
  }

  void drawControls(const String& mode) {
    if (mode == _prevMode && !_feedbackActive) return;
    _prevMode = mode;

    bool isSlurry = (mode == "slurry");
    uint32_t modeClr = isSlurry ? 0x0F766E : 0xB45309;

    tft.fillRoundRect(MODE_BTN_X, MODE_BTN_Y, MODE_BTN_W, MODE_BTN_H, 8, modeClr);
    tft.drawRoundRect(MODE_BTN_X, MODE_BTN_Y, MODE_BTN_W, MODE_BTN_H, 8, CLR_BORDER);
    tft.setTextDatum(MC_DATUM); tft.setTextSize(1); tft.setTextColor(0xD1FAE5, modeClr);
    tft.drawString("MODE (TAP)", MODE_BTN_X + MODE_BTN_W / 2, MODE_BTN_Y + 12);
    tft.setTextSize(2); tft.setTextColor(0xFFFFFF, modeClr);
    tft.drawString(isSlurry ? "SLURRY" : "SOIL", MODE_BTN_X + MODE_BTN_W / 2, MODE_BTN_Y + 28);

    tft.fillRoundRect(CAP_BTN_X, CAP_BTN_Y, CAP_BTN_W, CAP_BTN_H, 8, CLR_EMERALD);
    tft.drawRoundRect(CAP_BTN_X, CAP_BTN_Y, CAP_BTN_W, CAP_BTN_H, 8, 0x6EE7B7);
    tft.setTextColor(0x062111, CLR_EMERALD); tft.setTextSize(2);
    tft.drawString("CAPTURE", CAP_BTN_X + CAP_BTN_W / 2, CAP_BTN_Y + 20);
  }

  void drawBottomBar(bool npkConnected, bool wifiConnected, CloudState cloudState, const char* cloudLabel) {
    String cLbl(cloudLabel);
    if (_bottomDrawn && npkConnected == _prevBottomNpk && wifiConnected == _prevBottomWifi && cLbl == _prevCloudLabel) return;
    _prevBottomNpk = npkConnected; _prevBottomWifi = wifiConnected; _prevCloudLabel = cLbl; _bottomDrawn = true;

    tft.fillRect(0, 282, TFT_WIDTH, 38, CLR_SURFACE);
    auto drawPill = [](int x, const char* lbl, const char* val, uint32_t clr) {
      tft.fillRoundRect(x, 288, 72, 26, 6, CLR_SURFACE_ALT);
      tft.setTextDatum(MC_DATUM); tft.setTextSize(1);
      tft.setTextColor(CLR_MUTED, CLR_SURFACE_ALT); tft.drawString(lbl, x + 36, 295);
      tft.setTextColor(clr, CLR_SURFACE_ALT);       tft.drawString(val, x + 36, 307);
    };

    drawPill(8,   "NPK",   npkConnected ? "OK" : "ERR",  npkConnected ? CLR_EMERALD : CLR_RED);
    drawPill(84,  "WI-FI", wifiConnected ? "ON" : "OFF", wifiConnected ? CLR_EMERALD : CLR_AMBER);
    uint32_t cloudClr = (cloudState == CloudState::CLOUD_SYNCED || cloudState == CloudState::CLOUD_READY) ? CLR_EMERALD
                        : (cloudState == CloudState::CLOUD_ERROR ? CLR_RED : CLR_AMBER);
    drawPill(160, "CLOUD", cloudLabel, cloudClr);
  }
};

// =======================================================================
// 8. MAIN APPLICATION INSTANCES, SETUP & LOOP
// =======================================================================

NPKSensor      npkSensor;
DHTSensor      dhtSensor;
WifiManager    wifiMgr;
FirebaseClient fbClient;
DisplayUI      ui;

String   currentMode          = "slurry";
uint32_t lastCloudHeartbeatMs = 0;
uint32_t lastUiRefreshMs      = 0;
uint32_t lastSerialEmitMs     = 0;

void emitSerialTelemetry(const NPKReading& npk, const DHTReading& dht) {
  Serial.printf(
    "{\"type\":\"npk_data\",\"n\":%u,\"p\":%u,\"k\":%u,\"temp\":%.1f,\"hum\":%.1f,"
    "\"sensor\":%s,\"valid\":%s,\"dht\":%s,\"wifi\":%s,\"mode\":\"%s\"}\n",
    npk.nitrogen, npk.phosphorus, npk.potassium,
    dht.connected ? dht.temperature : 0.0f,
    dht.connected ? dht.humidity : 0.0f,
    npk.connected ? "true" : "false",
    npk.valid ? "true" : "false",
    dht.connected ? "true" : "false",
    wifiMgr.isConnected() ? "true" : "false",
    currentMode.c_str()
  );
}

void setup() {
  Serial.begin(115200);
  delay(200);
  Serial.println("{\"type\":\"log\",\"message\":\"[GoBARDHAN] v2.1.0 User-Scoped TFT Firmware booting...\"}");

  ui.begin();
  ui.showInitScreen("Initializing sensors...", false, false, false, false);

  npkSensor.begin();
  dhtSensor.begin();
  npkSensor.poll();
  dhtSensor.poll();
  ui.showInitScreen("Connecting Wi-Fi & IST NTP...",
                    npkSensor.getReading().connected,
                    dhtSensor.getReading().connected,
                    false, false);

  wifiMgr.begin();
  ui.showInitScreen("Connecting Firebase Cloud...",
                    npkSensor.getReading().connected,
                    dhtSensor.getReading().connected,
                    wifiMgr.isConnected(), false);

  fbClient.begin();
  fbClient.loop();
  ui.showInitScreen("System ready!",
                    npkSensor.getReading().connected,
                    dhtSensor.getReading().connected,
                    wifiMgr.isConnected(), fbClient.isReady());
  delay(600);

  ui.showWelcomeScreen();
}

void loop() {
  uint32_t now = millis();

  wifiMgr.loop();
  fbClient.loop();

  bool dhtUpdated = dhtSensor.poll();
  bool npkUpdated = npkSensor.poll();

  const NPKReading& npk = npkSensor.getReading();
  const DHTReading& dht = dhtSensor.getReading();

  if ((dhtUpdated || npkUpdated) && (now - lastSerialEmitMs >= 2000)) {
    lastSerialEmitMs = now;
    emitSerialTelemetry(npk, dht);
  }

  TouchAction act = ui.pollTouch();
  if (act == TouchAction::START_PRESSED) {
    ui.showDashboard();
  } else if (act == TouchAction::MODE_TOGGLED) {
    currentMode = (currentMode == "slurry") ? "soil" : "slurry";
  } else if (act == TouchAction::CAPTURE_PRESSED) {
    if (!npk.connected) {
      ui.showCaptureFeedback(false, "NPK PROBE DISCONNECTED!");
    } else if (!wifiMgr.isConnected()) {
      ui.showCaptureFeedback(false, "NO WI-FI! CANNOT SYNC");
    } else if (!fbClient.hasActiveUser()) {
      ui.showCaptureFeedback(false, "CONNECT USER ON WEB FIRST");
    } else {
      ui.showCaptureFeedback(true, "CAPTURING & UPLOADING...");
      uint64_t ts = wifiMgr.getEpochMillis();
      bool ok = fbClient.uploadCapture(npk, dht, currentMode, ts);
      fbClient.updateUserLiveSensor(npk, dht, currentMode, wifiMgr.isConnected(), wifiMgr.getIP(), ts);
      ui.showCaptureFeedback(ok, ok ? "SAVED TO YOUR ACCOUNT!" : "CLOUD UPLOAD FAILED!");
    }
  }

  if (wifiMgr.isConnected() && (now - lastCloudHeartbeatMs >= CLOUD_HEARTBEAT_MS)) {
    lastCloudHeartbeatMs = now;
    fbClient.updateUserLiveSensor(npk, dht, currentMode, wifiMgr.isConnected(), wifiMgr.getIP(), wifiMgr.getEpochMillis());
  }

  if (ui.getScreenState() == ScreenState::DASHBOARD && (now - lastUiRefreshMs >= 500)) {
    lastUiRefreshMs = now;
    char dateBuf[16], timeBuf[16];
    wifiMgr.getFormattedDate(dateBuf, sizeof(dateBuf));
    wifiMgr.getFormattedTime(timeBuf, sizeof(timeBuf));

    ui.updateDashboard(
      npk, dht, dateBuf, timeBuf,
      wifiMgr.isConnected(), fbClient.getState(),
      fbClient.getStateLabel().c_str(),
      fbClient.getActiveUserName().c_str(),
      currentMode
    );
  }
}
