import {z} from 'zod';
import {address,code,password} from '../../../lib/password';
import {allowed,delivery,redeem,sendLink} from '../../../lib/accounts';

const purpose=z.enum(['signup','reset']);
const schema=z.discriminatedUnion('action',[
  z.object({action:z.literal('request'),purpose,email:address}),
  z.object({action:z.literal('finish'),purpose,token:code,password})
]);
function reply(message:string,status=200){
  return Response.json({message},{status,headers:{'Cache-Control':'no-store'}});
}
export async function POST(req:Request){
  const config=delivery();
  if(!config||!process.env.DATABASE_URL||!process.env.AUTH_SECRET)return reply('Email setup is pending. Continue with Google or use guest access.',503);
  if(req.headers.get('origin')!==config.origin||req.headers.get('content-type')?.split(';')[0]!=='application/json')return reply('Open Dayline on its primary domain.',403);
  try{
    const raw=await req.text();
    if(raw.length>4096)return reply('Request too large.',413);
    const parsed=schema.safeParse(JSON.parse(raw));
    if(!parsed.success)return reply('Check your email address, link or password length.',400);
    const data=parsed.data;
    const mail=data.action==='request';
    if(!await allowed(req.headers,mail?'mail':'finish',mail?data.email:undefined))return reply('Too many requests. Try again in 15 minutes.',429);
    if(data.action==='request'){
      await sendLink(data.email,data.purpose,config);
      return reply('Check your inbox for next steps. Links expire after 30 minutes.');
    }
    return await redeem(data.token,data.purpose,data.password)
      ?reply('Password saved. Sign in with your email and new password.')
      :reply('Link expired or already used. Request a new link.',400);
  }catch(err){
    if(err instanceof SyntaxError)return reply('Invalid request.',400);
    return reply('Email service unavailable. Please try again later.',503);
  }
}

export function GET(){
  return Response.json({enabled:!!(delivery()&&process.env.DATABASE_URL&&process.env.AUTH_SECRET)},
    {headers:{'Cache-Control':'no-store'}});
}
