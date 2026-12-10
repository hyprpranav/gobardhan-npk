# GoBARDHAN ESP32 — 2.4" TFT Touch + DHT11 + RS485 NPK Firmware

## Hardware Modules
1. **ESP32-WROOM-32** Development Board (30-pin or 38-pin)
2. **RS485 NPK Soil/Slurry Sensor** + **TTL-to-RS485 Converter**
3. **DHT11** Temperature & Humidity Sensor
4. **2.4" SPI TFT Colour Display (240 × 320, ILI9341 + XPT2046 Touch)**

> The previous SSD1306 OLED (`GPIO 25/26`) has been completely replaced.

---

## Verified GPIO Mapping

### 1. TTL-to-RS485 Converter → ESP32 (UART1, 4800 baud)
| RS485 Pin | ESP32 GPIO | Function |
|---|---|---|
| `RO` | **GPIO 4** | UART1 RX2 |
| `DI` | **GPIO 5** | UART1 TX2 |
| `DE` | **GPIO 16** | RS485 Drive Enable |
| `RE` | **GPIO 17** | RS485 Receive Enable |
| `VCC` | `3.3V` (or `5V` if converter requires) | Logic supply |
| `GND` | `GND` | Common ground |

**NPK Sensor Cable:**
- **Brown:** +12V external supply
- **Black:** Common GND
- **Yellow:** RS485 A
- **Blue:** RS485 B

### 2. DHT11 → ESP32
| DHT11 Pin | ESP32 GPIO | Notes |
|---|---|---|
| `VCC` | `3.3V` | Regulated 3.3V |
| `DATA` | **GPIO 27** | Safe bidirectional RTC GPIO (use 4.7kΩ–10kΩ pull-up if bare sensor) |
| `GND` | `GND` | Common ground |

### 3. 2.4" SPI TFT + XPT2046 Touch → ESP32 (Shared VSPI)
| TFT / Touch Label | ESP32 GPIO | Notes |
|---|---|---|
| `VCC` | `3.3V` (or `5V` if board LDO `J1` open) | Check `J1` jumper; ESP32 logic is 3.3V |
| `GND` | `GND` | Common ground |
| `SCK` + `T_CLK` | **GPIO 18** | Shared VSPI Clock |
| `MISO` + `T_DO` | **GPIO 19** | Shared VSPI MISO |
| `MOSI / SDI` + `T_DIN` | **GPIO 23** | Shared VSPI MOSI |
| `CS` | **GPIO 21** | Display Chip Select |
| `DC` | **GPIO 22** | Display Data/Command |
| `RESET` | **GPIO 25** | Display Reset |
| `LED` | **GPIO 26** | Backlight PWM (or tie to `3.3V` for always-on full brightness) |
| `T_CS` | **GPIO 32** | Touch Chip Select |
| `T_IRQ` | **GPIO 33** | Touch Interrupt (`INPUT_PULLUP`) |

---

## Required Arduino IDE Libraries

Install via **Arduino IDE → Tools → Manage Libraries**:
1. **`LovyanGFX`** (by lovyan03) — handles ILI9341/ST7789 + XPT2046 on shared VSPI without editing external `User_Setup.h` files.
2. **`DHT sensor library`** (by Adafruit) + **`Adafruit Unified Sensor`** (dependency).

Built-in ESP32 Core libraries (no install needed):
- `WiFi.h`, `WiFiClientSecure.h`, `HTTPClient.h`, `time.h`, `HardwareSerial.h`

---

## Setup & Flash Steps

1. Open `ESP/GoBARDHAN_ESP32/GoBARDHAN_ESP32.ino` in Arduino IDE.
2. Edit the **USER CONFIGURATION** section at the top of `GoBARDHAN_ESP32.ino`:
   - `WIFI_SSID` & `WIFI_PASSWORD`
   - `FIREBASE_API_KEY` & `FIREBASE_DB_URL`
   - `FIREBASE_DEVICE_EMAIL` & `FIREBASE_DEVICE_PASS`
3. Select **Board → ESP32 Dev Module** (Upload Speed `921600` or `460800`).
4. Upload to ESP32.

> If your 2.4" TFT screen shows inverted orientation, change `TFT_ROTATION` at the top of `GoBARDHAN_ESP32.ino` between `0` and `2`. If it shows a white screen with `ILI9341`, comment `#define TFT_DRIVER_ILI9341 1` and uncomment `#define TFT_DRIVER_ST7789 1`.
