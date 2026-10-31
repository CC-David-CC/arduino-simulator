# Arduino Simulator

Runs ATmega328P machine code in an isolated browser worker using AVR8js and
displays its digital pin 13 through Wokwi's Uno and LED elements. Each window
owns its emulator and serial output; closing it terminates the worker. Open an
Intel HEX firmware image from My files or run the bundled Blink example. Upload from your computer in Files, or open a `.hex` file there directly. Save firmware writes the currently loaded image to My files, with conflict checks and a folder picker; it does not save the simulator’s live state. Invalid HEX leaves the current simulation running.

`examples/blink.c` was compiled for a 16 MHz ATmega328P with avr-gcc and
`avr-objcopy -O ihex -R .eeprom`. `blink.ino` illustrates the equivalent
Arduino sketch; this app does not yet compile sketches. This is digital GPIO
visualization, not analog or mixed-signal circuit simulation. UART transmit is
displayed; serial input and additional peripheral models remain future work.

Build dependencies: `npm ci --prefix apps/system/arduino-simulator --ignore-scripts`.
The pinned AVR8js and Wokwi Elements packages are MIT licensed. The example
firmware is included intentionally so the simulator works without a compiler.

Local and live desktop and emulated-phone tests cover the example LED, upload, invalid firmware, independent windows, saving and account sync, and reopening in a fresh browser session. Only the supported ATmega328P firmware and modeled peripherals are represented; physical-phone touch and hardware behavior remain unverified.
