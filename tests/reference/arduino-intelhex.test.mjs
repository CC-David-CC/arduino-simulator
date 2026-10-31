import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {parseHex} from '../apps/system/arduino-simulator/intelhex.mjs';
const hex=await readFile(new URL('../apps/system/arduino-simulator/examples/blink.hex',import.meta.url),'utf8');
assert.equal(parseHex(hex).length,32768);
assert.throws(()=>parseHex(hex.replace(/:10/,':11')));
assert.throws(()=>parseHex(hex.replace(/:00000001FF\s*$/,'')));
assert.throws(()=>parseHex(':020000040001F9\n:0100000001FE\n:00000001FF\n'));
console.log('PASS Intel HEX checksum, termination and ATmega328P flash limits');
