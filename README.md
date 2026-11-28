# Arduino Simulator

[Galaxy S10+ walkthrough and WebOS Files verification](docs/webos-qa/PHONE.md)

Runs ATmega328P machine code in an isolated browser worker using AVR8js and
displays its digital pin 13 through Wokwi's Uno and LED elements. Each window
owns its emulator and serial output; closing it terminates the worker. Open an
Intel HEX firmware image from My files or run the bundled Blink example. Upload from your computer in Files, or open a `.hex` file there directly. Save firmware writes the currently loaded image to My files, with conflict checks and a folder picker; it does not save the simulator’s live state. Invalid HEX leaves the current simulation running.

`examples/blink.c` was compiled for a 16 MHz ATmega328P with avr-gcc and
`avr-objcopy -O ihex -R .eeprom`. `blink.ino` illustrates the equivalent
Arduino sketch; this app does not yet compile sketches. **Run Serial Echo
example** runs the included `serial-echo.c` firmware, configured for a 16 MHz
clock and 9600 baud. Enter text in the serial monitor and choose Send or press
Enter; the example echoes it. The monitor encodes and decodes UTF-8 and can
append a newline. Send accepts up to 256 UTF-8 bytes at a time. The 1,024-byte
input queue waits for the emulated receiver to
be enabled and for the firmware to read each byte. A full queue keeps the
unsent text; restarting clears the queue. Queued does not mean the firmware
has read the bytes. **Save serial output** stores a snapshot of the visible decoded output as a `.txt` file in My files. Open it in Text Editor or choose another folder before saving. The monitor retains only the most recent 32,768 UTF-16 code units and warns when earlier output was trimmed; starting or restarting firmware clears it. This is not a complete raw-byte or timestamped serial recording. This is digital GPIO visualization, not analog or
mixed-signal circuit simulation. Additional peripheral models remain future
work.

Build dependencies: `npm ci --prefix apps/system/arduino-simulator --ignore-scripts`.
The pinned AVR8js and Wokwi Elements packages are MIT licensed. The example
firmware is included intentionally so the simulator works without a compiler.

Local and live desktop and emulated-phone tests cover the example LED, upload, invalid firmware, independent windows, saving and account sync, and reopening in a fresh browser session. Only the supported ATmega328P firmware and modeled peripherals are represented; physical-phone touch and hardware behavior remain unverified.

To rebuild the bundled serial example with an AVR toolchain, run
`avr-gcc -mmcu=atmega328p -Os -o serial-echo.elf examples/serial-echo.c`
followed by `avr-objcopy -O ihex -R .eeprom serial-echo.elf examples/serial-echo.hex`.
The ELF is an intermediate build artifact and is not needed at runtime.

Local desktop and emulated-phone tests and a live emulated-phone account test check Unicode echo, saving the visible output, cancellation and output arriving during save, sync and opening the captured snapshot in Text. The bounded buffer has a separate Unicode-boundary unit test.

## Digital input example

Select **Run D2 input example**, then toggle **D2 input high**. The firmware reads the simulated Uno D2 input and copies its logical state to the D13 LED. Each simulator window has its own input. The switch supplies a driven high or low level; it does not model floating pins, voltage, resistors, contact bounce, wiring or electrical damage. **Save example C** places the selected bundled example’s C source in My files for inspection in Text; an existing file requires confirmation. This app runs the included compiled HEX and does not compile that source.

The included HEX was produced from `examples/digital-input.c` with `avr-gcc -mmcu=atmega328p -Os -o digital-input.elf examples/digital-input.c` and `avr-objcopy -O ihex -R .eeprom digital-input.elf examples/digital-input.hex` (GCC 7.3.0 and binutils 2.26.20160125 here). Local desktop, emulated-phone and 4K and live emulated-phone account tests cover changing D2, the real AVR firmware and LED, independent windows, stop/restart, saving source and HEX, sync, fresh-session reopen and serial echo. This is not a physical-phone or hardware test.

Firmware saves capture the selected HEX, destination and prior version when Save is pressed. If a new image is loaded or the filename is edited while storage responds, the earlier save remains separate. Overwrite checks use metadata, and an immediate conflict is reported for resolution in Files.

Select Blink, Serial Echo or D2, then choose **Save example C** to save the C
source that produced that bundled firmware. Choose another filename or folder
under Save location. The button is disabled for arbitrary opened HEX files
because their source cannot be inferred. Changing the C file does not change
the running firmware: compilation is not available here yet. Local desktop,
emulated-phone and 4K and live emulated-phone account tests cover all three
source files, a firmware change while source saving is delayed, serial echo,
D2 behavior and reopening source in Text. Conflict responses for source and
serial saves were injected in separate local and live phone-sized checks.

Firmware, example C source, and serial output replacement use desktop confirmations. Cancelling keeps the existing file; a file changed while confirmation is open is not overwritten. The simulation does not establish physical wiring or hardware fidelity.

The app displays a persistent notice when My files detects that
the opened or saved firmware changed, was deleted, or has conflicting copies.
The emulator keeps the previously loaded bytes until another firmware is
opened or an example is selected. Detection depends on mirror synchronization;
it is not an instantaneous server notification. Switching to an example or
closing the window releases the file watch.

The local serial-monitor candidate follows new output while scrolled to the
bottom. Scrolling up pauses following so older output stays in view; returning
to the bottom resumes it. The monitor is still a bounded text tail, and a long
stream can remove older lines when that limit is reached.

Layout recovery updates the saved firmware reference when a
HEX file is opened or saved and clears it when a bundled example is selected.
Previously, opening a HEX from Files and then selecting an example could cause
the earlier HEX to start again after refresh. Local desktop, emulated-phone and
4K account tests cover the real AVR worker, D2 input and LED, an example after
an opened HEX, refresh/sign-in behavior, firmware sync and worker cleanup. The
previous source fails the stale-reference check. Unsaved example selection and
live microcontroller state are not persisted across a refresh; reopen the HEX
or choose an example to start again. A public phone-sized account check passed.

Closing the window during a firmware, example-source or serial-output save
asks for confirmation. A write already sent to storage may still complete if
you choose to close; keep the window open until saving finishes for a clear
result.

Enter used to finish input-method composition stays with the keyboard and does
not send serial input. Press Enter again or select Send after composition.
Firmware may have its own character and encoding limitations.

The operation status remains visible while scrolling the simulator, including
on narrow screens, so file and simulation errors are not hidden below the
controls. The status is announced to assistive technology. The desktop and
emulated-phone account workflows test visibility after an invalid HEX upload.

Starting or restarting firmware asks before clearing serial output that has not
been saved. Save serial output first to keep the visible text in My files; if more
text arrives afterward, it again counts as unsaved. The confirmation also covers
output received while it is open. Local desktop and emulated-phone tests use the
real Serial Echo firmware, cancel a replacement and a HEX open, save and append
output, and confirm a restart. Closing also asks before discarding unsaved serial output; cancelling keeps the
window open, while a saved and unchanged monitor closes without that warning.
A page reload does not preserve the monitor, and physical hardware is untested.

If a window starts with a missing or invalid HEX file, the broken restore
reference is cleared and the source file is left unchanged. Choose an example
or another firmware file; save it to My files to restore it after a refresh.
Desktop and emulated-phone tests exercise invalid and missing firmware, the
simulated Blink LED, server sync and refresh. Physical touch and hardware
behavior remain unverified.

The serial output can receive keyboard focus for scrolling. After scrolling up,
**Jump to latest** returns to the end and resumes following incoming output;
scrolling back to the bottom also resumes following. A local real-firmware
account test covers mouse and emulated-phone scrolling, the jump control,
server sync and reopening the captured output in Text. This does not establish
physical-phone behavior or real-time timing: the simulation runs in bounded
browser-worker batches, and execution speed depends on the device.

A conflict or temporary storage error during firmware restore retains the
saved reference, so it can be recovered later. Local account tests inject both
failures and check that the reference remains; they do not model every server
outage. Missing or invalid HEX continues to clear the broken reference.

The D13 indicator shows a digital driven-high output, rather than the PORT
latch or an input pull-up. The simulation does not model the analog current or
brightness of a physical Uno LED. Local desktop and emulated-phone account
tests run actual AVR instructions for both input pull-up and output-high,
then save, sync and reopen the firmware; physical hardware is not tested.

If the restored firmware cannot be read because storage is temporarily
unavailable or the copies conflict, **Retry saved firmware** lets you try again
without choosing the file again. Invalid or missing firmware still clears the
broken reference. Starting an example or successfully saving different firmware
clears the retry target. Local registered-account desktop and phone-sized tests
used an injected temporary error, the actual AVR Blink firmware, sync, retry,
and window close/reopen; conflict retry and physical touch remain unverified.

A **Try a digital input** lesson explains the D2 example and saving its source.
D13 also has an on/off text label, so interpreting the simulated output does not
rely on LED color. When stopped, the label says the simulation is stopped;
this is not a measurement of a physical pin. Local registered-account desktop
and emulated-phone tests ran the real D2 firmware, checked both LED states,
independent windows, stop/restart, source and firmware sync, and fresh reopen.
Physical touch and hardware behavior remain unverified.

The in-app **Try serial echo** exercise explains the included 9600-baud
example, sending a message and saving the visible output to My files. Local
registered-account desktop and emulated-phone tests ran the real AVR echo,
saved and synced the output, reopened it in Text in a fresh browser session,
and closed the simulator. Physical touch and hardware timing are unverified.

Closing a simulator with text still in the serial input asks for confirmation,
even when the output was already saved. Choosing Keep editing retains the text;
it has not been sent or saved. This protection applies to closing the app
window, not a browser reload or crash. Local desktop and emulated-phone
registered-account tests also ran the real echo firmware, saved and synced the
output, and reopened it in Text from a fresh browser session.

Only one folder picker can be active in each simulator window. If the filename
or simulation changes while choosing, the late folder choice is ignored and
the user can choose again. Saves wait for that picker to close. Local desktop
and emulated-phone account tests ran two independent AVR echo windows, tested
filename and board changes during selection, and reopened the separate synced
serial outputs in a fresh browser session. Physical touch remains unverified.

**Run two-input AND example** runs actual compiled ATmega328P firmware. D13 is
on only when both the driven D2 and D3 controls are high; try all four switch
combinations. The controls are ideal driven digital levels, including low when
unchecked; floating pins, wiring and analog electrical behavior are not
modeled. **Save example C** and **Save firmware** keep the source and HEX in My
files. Editing the saved source does not rebuild the firmware in this app.
Local registered-account desktop and emulated-phone tests exercised all four
cases, stop/restart, server synchronization, and reopening the firmware in a
fresh session. Physical hardware, physical touch, and real-time timing remain
unverified.

The included `examples/two-input-and.hex` was built from its adjacent C source
with AVR GCC 7.3.0 and AVR GNU objcopy 2.26.20160125:

```sh
avr-gcc -Os -mmcu=atmega328p examples/two-input-and.c -o /tmp/two-input-and.elf
avr-objcopy -O ihex -R .eeprom /tmp/two-input-and.elf examples/two-input-and.hex
```

## Browser commands

The signed-in desktop's in-page command registry provides `inspect`,
`set-input` for simulated D2/D3, and `read-serial` for bounded retained serial
text. Setting an input queues it for the worker; firmware reacts asynchronously.
Starting or replacing firmware and saving remain normal user actions so the
existing serial-output confirmation applies. Each open window has its own
simulator. This is digital simulation, not an electrical measurement, physical
hardware check or remote agent connection.

### Replay the editable switch circuit

1. Select **Run D2 input example**. With **Switch connection** on D2,
   toggle its checkbox low → high → low → high. The virtual LED and D13
   text should follow off → on → off → on.
2. Move the high switch to D3. D2 is now driven low. Toggle D3 low and
   high. D13 should stay off. Reconnect the high switch to D2 and verify
   D13 lights again. The selector and driven levels belong to this window.
3. Save firmware to My files and open the HEX in a second simulator.
   Its switch starts low. Toggle it independently. Use **Run Serial Echo
   example** in that window, wait for `Echo ready`, then send `GPIO π`
   with Add newline checked and verify the returned line.

The fixture is the original paired C and compiled HEX from
`65853479b5012598ba938b8ad5279c9285d6f95f`. SHA-256 of
`examples/digital-input.hex` is
`ddcb5dc906d2c45416fd04a859d72c2471acab3cf74ca383b398f27cf1c7f960`.
The AVR toolchain recipe above rebuilds it. The switch writes PD2 or
PD3 in AVR8js. The firmware reads PIND and writes PORTB. PB5 in driven
output-high mode lights D13. The expandable second input remains available
for the AND firmware.

The automated Chromium scenario in `tests/browser/gpio_circuit.py` accepts
a signed-in disposable WebOS page and a directory for screenshots. It
uploads the pinned HEX through Files, synchronizes the browser mirror,
uses the HEX picker, and checks both the board element and D13 text.
It also exercises checksum rejection, two workers in separate windows,
the four AND switch combinations, and exact UART echo.
