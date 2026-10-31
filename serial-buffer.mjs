// Keep a bounded UTF-16 tail without splitting a Unicode surrogate pair.
export function appendSerial(current,chunk,limit=32768){
 const joined=current+chunk;if(joined.length<=limit)return {text:joined,truncated:false};
 let text=joined.slice(-limit);const first=text.charCodeAt(0);if(first>=0xdc00&&first<=0xdfff)text=text.slice(1);
 return {text,truncated:true};
}
