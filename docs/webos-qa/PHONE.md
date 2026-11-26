# Arduino Simulator on the Galaxy S10+

Open **Electronics → Arduino Simulator** and select **Run Blink**. The
real ATmega328P worker drives the simulated D13 LED high and low. Select
**Stop** to end it. **D2 input** copies the checked D2 state to D13.
**Two-input AND** lights D13 when both D2 and D3 are high.

![The hosted phone reopening the saved Blink HEX and showing D13 on](phone-blink.png)

![D2 high and the simulated D13 LED on](phone-d2.png)

## Save and open the bench files

1. Run **Serial Echo**. When the monitor shows `Echo ready`, send
   `Lantern π`. The AVR firmware returns the same UTF-8 text.
2. Open **Save location**. Type a bare firmware name and select **Save
   firmware**. Type a bare source name and choose **Save example C**.
   Use **Serial output save location** and **Save serial output** for the
   text snapshot. The three actions append `.hex`, `.c` and `.txt`.
3. In a fresh signed-in session, find the files in **My files** and open
   them. HEX starts Arduino Simulator. C and TXT open in Text Editor.
   Re-saving the reopened firmware keeps the same path and bytes.

![The exported UTF-8 serial line reopened in Text Editor on the S10+](phone-serial.png)

A wrong extension gives a visible error so the name can be corrected.
The Android toolbar uses shorter captions, and the board and D13 label
stay in their own space. The status follows the desktop color scheme
and shows progress while Files checks the destination.

## Verification

The physical Galaxy S10+ ran Chrome 158.0.8127.92. The wider checks used
Chromium 158.0.8127.36 at 820 and 1300 CSS pixels. The isolated registered
sessions loaded a real Blink HEX and rejected an invalid checksum while
the previous board still responded. They ran the D2 and two-input examples,
checked exact UTF-8 echo, synchronized the HEX, C, and TXT contents and
opened all three in a fresh sign-in. Desktop testing also stopped and
closed one Arduino window while the other kept its own D13 state.

The phone covers seven of nine workflow groups. Desktop covers eight of
nine, including independent windows. Conflict and interrupted restore
recovery remain open at this release pin. The two repository reference
checks passed Intel HEX parsing and bounded Unicode serial output. The
hosted guest replay ran Blink, saved a bare HEX name in temporary My files,
and opened it again in Arduino Simulator.

Runtime source is `48e47f1b528ff5a76855724d3d1ee932791fab23`. The viewer
is `a204a6b266d44028661852afd9b0d66ccee981b2df5bd139604e2eba7ae99547`.
The mounted app bundles `index.mjs`, `style.css` and the pinned Wokwi
elements. AVR8js runs in `workers/avr.mjs`. Physical board behavior,
sketch compilation and other AVR models have their own scope.

[WebOS release and rollback](https://github.com/CC-David-CC/WebOS/blob/webos/arduino-phone-files/deploy/ACTIVE-RELEASE.md#arduino-simulator-phone-controls-and-files)
