# GoBARDHAN NPK — ESP32 Hardware Folder

This folder contains all firmware and configuration for the **ESP32 + NPK Sensor** hardware component of the GoBARDHAN NPK Slurry Intelligence Platform.

## Structure

```
ESP/
└── ESP32/
    ├── gobardhan_npk_esp32.ino   ← Main Arduino sketch
    ├── config.h                   ← ALL configuration (Wi-Fi, pins, timing)
    └── README.md                  ← Detailed wiring, setup, and API documentation
```

## Quick Start

1. Open `config.h` and set your Wi-Fi credentials and verify GPIO pin assignments.
2. Open `gobardhan_npk_esp32.ino` in Arduino IDE.
3. Select **Tools → Board → ESP32 Dev Module**.
4. Install required libraries (`Adafruit SSD1306`, `Adafruit GFX`).
5. Upload to your ESP32.
6. Open the web dashboard and set the ESP32 IP in **Settings**.

## Data Flow

```
NPK Sensor (12V RS485)
  → TTL-to-RS485 Converter
    → ESP32 UART1 (GPIO 4,5,16,17)
      → Modbus RTU Read
        → JSON API (/api/npk, /api/status)
          → Frontend JavaScript (Analysis & Recommendations)
```

See `ESP32/README.md` for complete documentation.
