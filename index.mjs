import '@wokwi/elements/dist/esm/arduino-uno-element.js';
import '@wokwi/elements/dist/esm/led-element.js';
import './style.css';
import {parseHex} from './intelhex.mjs';

export function mount(host){
  const {make,textButton}=host.ui,{mirrorFileContext,signedInSubject}=host.storage;
  const owner=signedInSubject(),body=make('div','window-content arduino-simulator'),bar=make('div','arduino-toolbar');host.w.ownerSub=owner;
  const status=make('p','arduino-status'),stage=make('div','arduino-stage'),board=document.createElement('wokwi-arduino-uno'),led=document.createElement('wokwi-led');
  const serial=document.createElement('pre');serial.className='arduino-serial';serial.setAttribute('aria-label','Serial output');
  board.ledPower=true;led.color='red';led.label='D13';led.value=false;stage.append(board,led);
  const state=host.w.arduinoSimulator??={hex:'',name:'Blink example'};let worker=null,disposed=false,generation=0;
  const valid=()=>!disposed&&!host.signal.aborted&&owner===signedInSubject();
  const tell=message=>{if(valid())status.textContent=message;};
  function stop(){generation++;worker?.terminate();worker=null;board.led13=false;led.value=false;}
  function run(){
    try{parseHex(state.hex);stop();const current=generation;serial.textContent='';worker=new Worker(new URL('./workers/avr.mjs',import.meta.url),{type:'module'});
      worker.onmessage=event=>{if(!valid()||current!==generation)return;const m=event.data;
        if(m.type==='led'){board.led13=!!m.on;led.value=!!m.on;}
        else if(m.type==='serial')serial.textContent=(serial.textContent+m.text).slice(-32768);
        else if(m.type==='started')tell('Running '+state.name+' on the simulated ATmega328P.');
        else if(m.type==='error'){stop();tell('Simulation stopped: '+m.message);}
      };
      worker.onerror=()=>{if(current===generation){stop();tell('The simulation worker could not start.');}};
      worker.postMessage({type:'start',hex:state.hex});
    }catch(error){tell('Cannot run firmware: '+error.message);}
  }
  async function example(){try{const response=await fetch(new URL('./examples/blink.hex',import.meta.url));if(!response.ok)throw Error('Example unavailable');const hex=await response.text();if(!valid())return;parseHex(hex);state.hex=hex;state.name='Blink example';run();}catch(error){tell('Could not load example: '+error.message);}}
  async function open(){try{const path=await host.storage.pickFile({extensions:['.hex'],signal:host.signal});if(!path||!valid())return;const context=await mirrorFileContext(),file=await context.files.read(path);if(!valid()||!context.valid())return;if(file.data.byteLength>262144)throw Error('Firmware HEX is too large.');const hex=new TextDecoder('utf-8',{fatal:true}).decode(file.data);parseHex(hex);state.hex=hex;state.name=path.split('/').pop();run();}catch(error){tell('Could not open firmware: '+error.message);}}
  bar.append(textButton('Run Blink example',example),textButton('Open HEX from My files',open),textButton('Run',run),textButton('Stop',()=>{stop();tell('Simulation stopped.');}));
  const note=make('p','arduino-note','Runs compiled ATmega328P firmware locally. The LEDs show digital pin 13; this is not an analog circuit simulation. Sketch compilation is not available here yet.');
  const heading=make('h3','','Serial output');body.append(bar,note,stage,heading,serial,status);tell('Choose the Blink example or open a compiled .hex file.');
  return {element:body,dispose(){disposed=true;stop();}};
}
