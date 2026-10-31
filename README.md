# Arduino Simulator

Runs ATmega328P machine code in an isolated browser worker using AVR8js and
displays its digital pin 13 through Wokwi's Uno and LED elements. Each window
owns its emulator and serial output; closing it terminates the worker. Open an
Intel HEX firmware image from My files or run the bundled Blink example.

`examples/blink.c` was compiled for a 16 MHz ATmega328P with avr-gcc and
`avr-objcopy -O ihex -R .eeprom`. `blink.ino` illustrates the equivalent
Arduino sketch; this app does not yet compile sketches. This is digital GPIO
visualization, not analog or mixed-signal circuit simulation. UART transmit is
displayed; serial input and additional peripheral models remain future work.

Build dependencies: `npm ci --prefix apps/system/arduino-simulator --ignore-scripts`.
The pinned AVR8js and Wokwi Elements packages are MIT licensed. The example
firmware is included intentionally so the simulator works without a compiler.
