import {CPU,avrInstruction,AVRIOPort,portBConfig,portCConfig,portDConfig,AVRTimer,timer0Config,timer1Config,timer2Config,AVRUSART,usart0Config,PinState} from 'avr8js';
import {parseHex} from './intelhex.mjs';
let cpu=null,serial=null,portD=null,timer=null,epoch=0,receive=[];
function stop(){epoch++;clearTimeout(timer);timer=null;cpu=null;serial=null;portD=null;receive=[];}
function start(hex,inputHigh,inputD3High){
  stop();const flash=parseHex(hex),words=new Uint16Array(flash.length/2);
  for(let i=0;i<words.length;i++)words[i]=flash[2*i]|flash[2*i+1]<<8;
  cpu=new CPU(words);const chip=cpu,portB=new AVRIOPort(chip,portBConfig);
  new AVRIOPort(chip,portCConfig);portD=new AVRIOPort(chip,portDConfig);portD.setPin(2,!!inputHigh);portD.setPin(3,!!inputD3High);
  new AVRTimer(chip,timer0Config);new AVRTimer(chip,timer1Config);new AVRTimer(chip,timer2Config);
  serial=new AVRUSART(chip,usart0Config,16000000);let last=-1,output=[];
  serial.onByteTransmit=value=>{output.push(value);};
  portB.addListener(value=>{const led=portB.pinState(5)===PinState.High;if(led!==last){last=led;postMessage({type:'led',on:led});}});
  const runEpoch=epoch;postMessage({type:'started'});
  function run(){if(runEpoch!==epoch)return;try{
    // Bound each turn so stop, serial input and other apps remain responsive.
    for(let n=0;n<30000;n++){
      // The emulated receiver has a single-byte register. Wait until the
      // previous byte is delivered and consumed before scheduling another.
      if((n&63)===0&&receive.length&&!serial.rxBusy&&serial.rxEnable&&!(chip.data[usart0Config.UCSRA]&0x80)){
        if(serial.writeByte(receive[0]))receive.shift();
      }
      avrInstruction(chip);chip.tick();
    }
    if(output.length){const bytes=Uint8Array.from(output);output=[];postMessage({type:'serial',bytes},[bytes.buffer]);}
    timer=setTimeout(run,0);
  }catch(error){stop();postMessage({type:'error',message:String(error?.message||error)});}}
  run();
}
onmessage=event=>{try{const m=event.data;if(m?.type==='start')start(m.hex,m.inputHigh,m.inputD3High);else if(m?.type==='connect-switch'&&portD){
  // Apply both levels between instruction batches so firmware sees one wiring change.
  portD.setPin(2,!!m.d2);
  portD.setPin(3,!!m.d3);
}else if(m?.type==='input-d2'&&portD)portD.setPin(2,!!m.high);else if(m?.type==='input-d3'&&portD)portD.setPin(3,!!m.high);else if(m?.type==='stop'){stop();postMessage({type:'stopped'});}else if(m?.type==='serial'&&serial){const data=m.bytes;if(!(data instanceof Uint8Array)||data.length>256||receive.length+data.length>1024){postMessage({type:'serial-queued',id:m.id,accepted:false});return;}receive.push(...data);postMessage({type:'serial-queued',id:m.id,accepted:true});}}catch(error){stop();postMessage({type:'error',message:String(error?.message||error)});}};
