import 'server-only';
import {db} from './db';
import {address,digest,hashPassword,issue,matches,password} from './password';

export function delivery(){
  const {AUTH_URL,RESEND_API_KEY,EMAIL_FROM}=process.env;
  if(!AUTH_URL||!RESEND_API_KEY||!EMAIL_FROM)return null;
  try{
    const url=new URL(AUTH_URL);
    if(url.protocol!=='https:'&&url.hostname!=='localhost')return null;
    return {origin:url.origin,key:RESEND_API_KEY,from:EMAIL_FROM};
  }catch{return null}
}

// Fixed 15-minute buckets shared by all serverless workers.
export async function allowed(headers:Headers,action:string,email?:string){
  const ip=headers.get('x-real-ip')||headers.get('x-forwarded-for')?.split(',')[0]||'unknown';
  const size=900000, bucket=Math.floor(Date.now()/size);
  async function count(label:string,limit:number){
    const key=digest([action,bucket,label].join('|'));
    const row=await db.authLimit.upsert({where:{key},create:{key,hits:1,expires:new Date((bucket+1)*size)},update:{hits:{increment:1}}});
    return row.hits<=limit;
  }
  if(!await count('ip:'+ip,action==='mail'?12:35))return false;
  if(email&&!await count('email:'+email,action==='mail'?3:10))return false;
  if(Math.random()<0.04){
    await db.authLimit.deleteMany({where:{expires:{lt:new Date()}}});
    await db.emailLink.deleteMany({where:{expires:{lt:new Date()}}});
  }
  return true;
}

export async function authorizeLogin(input:Partial<Record<string,unknown>>,request:Request){
  const email=address.safeParse(input.email),secret=password.safeParse(input.password);
  if(!email.success||!secret.success||!await allowed(request.headers,'login',email.data))return null;
  const account=await db.passwordAccount.findUnique({where:{email:email.data}});
  if(!await matches(secret.data,account?.hash)||!account)return null;
  return {id:'email:'+account.id,email:account.email,version:account.version};
}

export async function sendLink(email:string,purpose:'signup'|'reset',config:NonNullable<ReturnType<typeof delivery>>){
  const found=await db.passwordAccount.findUnique({where:{email},select:{version:true}});
  const create=purpose==='signup';
  const eligible=create?!found:!!found;
  const token=issue();
  const id=digest(token);
  const title=create?'Verify your Dayline email':'Reset your Dayline password';
  if(eligible)await db.emailLink.create({data:{
    digest:id,email,purpose,version:found?.version??0,expires:new Date(Date.now()+1800000)
  }});
  const text=eligible
    ? title+' and choose a password using this single-use link within 30 minutes.\n\n'+config.origin+'/login#'+purpose+'='+token
    : (create?'You already have an email account. Sign in or choose Forgot password.':'There is no password account at this address. If you use Google, continue with Google.')+'\n\n'+config.origin+'/login';
  try{
    const response=await fetch('https://api.resend.com/emails',{
      method:'POST',headers:{Authorization:'Bearer '+config.key,'Content-Type':'application/json'},
      body:JSON.stringify({from:config.from,to:[email],subject:title,text:text+'\n\nIf you did not request this, ignore this message.'}),
      signal:AbortSignal.timeout(10000)
    });
    if(!response.ok)throw Error('Delivery unavailable');
  }catch{
    if(eligible)await db.emailLink.deleteMany({where:{digest:id}});
    throw Error('Delivery unavailable');
  }
}

export async function redeem(token:string,purpose:'signup'|'reset',secret:string){
  const id=digest(token);
  const link=await db.emailLink.findUnique({where:{digest:id}});
  if(!link||link.purpose!==purpose||link.expires<=new Date())return false;
  const hash=await hashPassword(secret);
  return db.$transaction(async tx=>{
    const used=await tx.emailLink.deleteMany({where:{digest:id,purpose,expires:{gt:new Date()}}});
    if(used.count!==1)return false;
    if(purpose==='signup'){
      const created=await tx.passwordAccount.createMany({data:[{email:link.email,hash}],skipDuplicates:true});
      return created.count===1;
    }
    const changed=await tx.passwordAccount.updateMany({where:{email:link.email,version:link.version},
      data:{hash,version:{increment:1}}});
    return changed.count===1;
  });
}
