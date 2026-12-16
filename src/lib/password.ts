import {createHash,randomBytes,scrypt,timingSafeEqual} from 'node:crypto';
import {z} from 'zod';

export const address=z.string().trim().max(254).toLowerCase().pipe(z.email());
export const password=z.string().min(15).max(128);
export const code=z.string().regex(/^[A-Za-z0-9_-]{43}$/);
export const digest=(s:string)=>createHash('sha256').update(s).digest('hex');
export const issue=()=>randomBytes(32).toString('base64url');

function derive(value:string,salt:string){
  return new Promise<Buffer>((resolve,reject)=>{
    scrypt(value,salt,64,{N:131072,r:8,p:1,maxmem:192*1024*1024},(err,key)=>err?reject(err):resolve(key));
  });
}
export async function hashPassword(value:string){
  const salt=randomBytes(16).toString('hex');
  return 's1:'+salt+':'+(await derive(password.parse(value),salt)).toString('hex');
}
export async function matches(value:string,encoded?:string){
  const [scheme,salt,stored]=(encoded||'').split(':');
  const result=await derive(value,salt||'0'.repeat(32));
  return scheme==='s1'&&/^[0-9a-f]{128}$/.test(stored)&&timingSafeEqual(result,Buffer.from(stored,'hex'));
}
