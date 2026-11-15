import assert from 'node:assert/strict';
import {appendSerial} from '../apps/system/arduino-simulator/serial-buffer.mjs';
assert.deepEqual(appendSerial('abc','de',5),{text:'abcde',truncated:false});
assert.deepEqual(appendSerial('abc','def',5),{text:'bcdef',truncated:true});
assert.deepEqual(appendSerial('a🚀','bc',3),{text:'bc',truncated:true});
assert.deepEqual(appendSerial('a','🚀b',3),{text:'🚀b',truncated:true});
console.log('PASS bounded serial output and Unicode boundaries');
