"""Replay the compiled Uno fixture in an authenticated, disposable WebOS desktop."""
from pathlib import Path
from tempfile import TemporaryDirectory
from hashlib import sha256
from playwright.sync_api import expect


def replay(page, out):
    hexfile = Path(__file__).resolve().parents[2] / 'examples/digital-input.hex'
    assert sha256(hexfile.read_bytes()).hexdigest() == 'ddcb5dc906d2c45416fd04a859d72c2471acab3cf74ca383b398f27cf1c7f960'
    observations = []

    def launch(app):
        wid = page.evaluate("app => desktopLab.surfaces.get('Desktop').launch(app).id", app)
        return page.locator(f'.window[data-window="{wid}"]')

    with TemporaryDirectory() as tmp:
        invalid = Path(tmp) / 'bad-checksum.hex'
        invalid.write_text(':00000001FE\n')
        files = launch('files')
        expect(files.locator('.webos-files-status')).to_contain_text('Showing account files')
        for fixture in [hexfile, invalid]:
            with page.expect_file_chooser() as chosen:
                files.get_by_role('button', name='Upload', exact=True).click()
            chosen.value.set_files(fixture)
            expect(files.locator(f'.webos-files-browser [title="{fixture.name}"]').first).to_be_visible()
    page.evaluate("async () => (await workspaceMirrorContext()).files.sync()")
    a = launch('arduino-simulator')
    a.locator('.arduino-simulator').wait_for()
    def open_hex(window, name):
        window.get_by_role('button', name='Open HEX from My files').click()
        page.get_by_role('button', name='Choose file ' + name, exact=True).click()
    def read(window, high, phase):
        label = window.locator('.arduino-led-state')
        expect(label).to_have_text('D13 LED: ' + ('on' if high else 'off'))
        expect(window.locator('wokwi-led')).to_have_js_property('value', high)
        expect(window.locator('wokwi-arduino-uno')).to_have_js_property('led13', high)
        observations.append({'phase': phase, 'wire': window.get_by_label('Switch connection').input_value(),
                             'd2': window.get_by_label('D2 input high').is_checked(),
                             'd3': window.get_by_label('D3 input high').is_checked(), 'led': label.inner_text()})
    open_hex(a, hexfile.name)
    expect(a.locator('.arduino-status')).to_contain_text('Running digital-input.hex')
    d2 = a.get_by_label('D2 input high')
    d3 = a.get_by_label('D3 input high')
    wire = a.get_by_label('Switch connection')
    for high in [False, True, False, True]:
        d2.set_checked(high)
        read(a, high, 'loaded HEX')
    wire.select_option('D3')
    read(a, False, 'moved high switch')
    label = a.locator('.arduino-led-state')
    label.evaluate("""el => {
      window.unexpectedLED = [];
      new MutationObserver(() => window.unexpectedLED.push(el.textContent))
        .observe(el, {childList: true, characterData: true, subtree: true});
    }""")
    for high in [False, True]:
        d3.set_checked(high)
        page.wait_for_timeout(250)
        read(a, False, 'negative control')
    assert page.evaluate('window.unexpectedLED.length') == 0
    a.locator('.arduino-simulator').screenshot(path=out / 'd3-negative.png')
    wire.select_option('D2')
    read(a, True, 'reconnected high')
    a.locator('.arduino-simulator').screenshot(path=out / 'd2-recovered.png')
    open_hex(a, invalid.name)
    expect(a.locator('.arduino-status')).to_contain_text('checksum')
    for high in [False, True]:
        d2.set_checked(high)
        read(a, high, 'after invalid HEX')
    b = launch('arduino-simulator')
    b.get_by_role('button', name='Run D2 input example').click()
    expect(b.locator('.arduino-status')).to_contain_text('Running Digital input example')
    read(b, False, 'second board')
    read(a, True, 'first board stays high')
    b.get_by_label('D2 input high').check()
    read(b, True, 'second board high')
    b.get_by_role('button', name='Stop', exact=True).click()
    expect(b.locator('.arduino-led-state')).to_contain_text('stopped')
    read(a, True, 'second board stopped')
    b.get_by_role('button', name='Run two-input AND example').click()
    expect(b.locator('.arduino-status')).to_contain_text('Running Two-input AND example')
    for first, second in [(False, False), (True, False), (True, True), (False, True)]:
        b.get_by_label('D2 input high').set_checked(first)
        b.get_by_label('D3 input high').set_checked(second)
        read(b, first and second, 'two-input AND')
    b.get_by_role('button', name='Run Serial Echo example').click()
    serial = b.get_by_label('Serial output', exact=True)
    expect(serial).to_contain_text('Echo ready')
    b.get_by_label('Serial input', exact=True).fill('GPIO π')
    b.get_by_role('button', name='Send', exact=True).click()
    expect(serial).to_contain_text('GPIO π')
    assert serial.text_content() == 'Echo ready\r\nGPIO π\n'
    serial.screenshot(path=out / 'uart.png')
    read(a, True, 'first board during UART')
    return {'observations': observations, 'uart': serial.text_content()}
