/** Strict Intel HEX loader for a 32 KiB ATmega328P program image. */
export function parseHex(text){
  if(typeof text!=='string'||text.length>262144)throw Error('Firmware must be a small Intel HEX text file.');
  const flash=new Uint8Array(32768).fill(255),written=new Uint8Array(32768);let base=0,ended=false,count=0;
  for(const line of text.split(/\r?\n/)){
    if(!line.trim())continue;
    if(ended||!/^:[0-9a-f]+$/i.test(line)||line.length%2!==1)throw Error('Invalid Intel HEX record.');
    const bytes=Uint8Array.from(line.slice(1).match(/../g),n=>parseInt(n,16));
    if(bytes.length<5||bytes[0]+5!==bytes.length||bytes.reduce((sum,n)=>(sum+n)&255,0)!==0)throw Error('Invalid Intel HEX length or checksum.');
    const length=bytes[0],address=(bytes[1]<<8)|bytes[2],type=bytes[3];
    if(type===0){for(let i=0;i<length;i++){const at=base+address+i;if(at>=flash.length||written[at])throw Error('Firmware exceeds flash or has overlapping records.');flash[at]=bytes[4+i];written[at]=1;count++;}}
    else if(type===1){if(length||address)throw Error('Invalid end record.');ended=true;}
    else if(type===2||type===4){if(length!==2||address)throw Error('Invalid extended address.');base=((bytes[4]<<8)|bytes[5])*(type===2?16:65536);}
    else if(type===3||type===5){if(length!==4||address)throw Error('Invalid start address.');}
    else throw Error('Unsupported Intel HEX record.');
  }
  if(!ended||!count)throw Error('Firmware is empty or missing its end record.');return flash;
}
