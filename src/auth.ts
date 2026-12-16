import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import {authorizeLogin} from './lib/accounts';
import {db} from './lib/db';

const google=Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);
export const authConfigured=Boolean(process.env.AUTH_SECRET && (google||process.env.DATABASE_URL));

export const { handlers, auth } = NextAuth({
  pages: {error:'/login',signIn:'/login'},
  providers: [
    ...(google?[Google]:[]),
    Credentials({
      credentials:{email:{type:'email'},password:{type:'password'}},
      authorize:authorizeLogin
    })
  ],
  session: { strategy:'jwt',maxAge:7*24*60*60 },
  callbacks:{
    signIn({account,profile,user}){
      if(account?.provider==='credentials')return !!user.id?.startsWith('email:');
      return account?.provider==='google'&&profile?.email_verified===true&&Boolean(profile.email);
    },
    async jwt({token,account,user}){
      if(account?.provider==='google')token.sub='google:'+account.providerAccountId;
      if(account?.provider==='credentials'){
        token.sub=user.id;
        token.passwordVersion=(user as {version?:number}).version;
      }
      if(token.sub?.startsWith('email:')){
        const record=await db.passwordAccount.findUnique({where:{id:token.sub.slice(6)},select:{version:true}});
        if(!record||record.version!==token.passwordVersion)return null;
      }
      return token;
    },
    session({session,token}){
      if(token.sub&&/^(google|email):/.test(token.sub)&&session.user)session.user.id=token.sub;
      return session;
    }
  }
});
