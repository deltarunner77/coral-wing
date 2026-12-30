import fs from 'fs';import zlib from 'zlib';
export async function load(p=new URL('../dist/jet.wasm',import.meta.url)){const e=(await WebAssembly.instantiate(fs.readFileSync(p),{})).instance.exports;e.__wasm_call_ctors?.();
const s=e.jet_size();const w=e.blood_alloc(s,16)>>>0;new Uint8Array(e.memory.buffer,w,s).fill(0);const o=e.blood_alloc(224,16)>>>0;return{e,w,o,read(){e.jet_read(w,o,56);return new Float32Array(e.memory.buffer,o,56).slice()}}}
export function png(buf,W,H,f){const raw=Buffer.alloc((W*4+1)*H);for(let y=0;y<H;y++)Buffer.from(buf.buffer,buf.byteOffset+y*W*4,W*4).copy(raw,y*(W*4+1)+1);
const crc=b=>zlib.crc32(b);const ch=(t,d)=>{const l=Buffer.alloc(4);l.writeUInt32BE(d.length);const b=Buffer.concat([Buffer.from(t),d]);const c=Buffer.alloc(4);c.writeUInt32BE(crc(b)>>>0);return Buffer.concat([l,b,c])};
const h=Buffer.alloc(13);h.writeUInt32BE(W);h.writeUInt32BE(H,4);h[8]=8;h[9]=6;fs.writeFileSync(f,Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',h),ch('IDAT',zlib.deflateSync(raw)),ch('IEND',Buffer.alloc(0))]))}
