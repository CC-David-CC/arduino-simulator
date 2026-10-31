import {CPU,avrInstruction,AVRIOPort,portBConfig,portCConfig,portDConfig,AVRTimer,timer0Config,timer1Config,timer2Config,AVRUSART,usart0Config} from 'avr8js';
import {parseHex} from './intelhex.mjs';
let cpu=null,serial=null,timer=null,epoch=0;
function stop(){epoch++;clearTimeout(timer);timer=null;cpu=null;serial=null;}
function start(hex){
  stop();const flash=parseHex(hex),words=new Uint16Array(flash.length/2);
  for(let i=0;i<words.length;i++)words[i]=flash[2*i]|flash[2*i+1]<<8;
  cpu=new CPU(words);const chip=cpu,portB=new AVRIOPort(chip,portBConfig);
  new AVRIOPort(chip,portCConfig);new AVRIOPort(chip,portDConfig);
  new AVRTimer(chip,timer0Config);new AVRTimer(chip,timer1Config);new AVRTimer(chip,timer2Config);
  serial=new AVRUSART(chip,usart0Config,16000000);let last=-1,output='';
  serial.onByteTransmit=value=>{output+=String.fromCharCode(value);};
  portB.addListener(value=>{const led=(value&32)!==0;if(led!==last){last=led;postMessage({type:'led',on:led});}});
  const runEpoch=epoch;postMessage({type:'started'});
  function run(){if(runEpoch!==epoch)return;try{
    // Bound each turn so stop, serial input and other apps remain responsive.
    for(let n=0;n<30000;n++){avrInstruction(chip);chip.tick();}
    if(output){postMessage({type:'serial',text:output.slice(0,8192)});output='';}
    timer=setTimeout(run,0);
  }catch(error){stop();postMessage({type:'error',message:String(error?.message||error)});}}
  run();
}
onmessage=event=>{try{const m=event.data;if(m?.type==='start')start(m.hex);else if(m?.type==='stop'){stop();postMessage({type:'stopped'});}else if(m?.type==='serial'&&serial&&typeof m.text==='string'){for(const char of m.text.slice(0,128))serial.writeByte(char.charCodeAt(0)&255);}}catch(error){stop();postMessage({type:'error',message:String(error?.message||error)});}};
