import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';

export const authConfigured = Boolean(
  process.env.AUTH_SECRET && process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET
);

export const { handlers, auth } = NextAuth({
  pages: {error:'/login'},
  providers: authConfigured ? [Google] : [],
  session: { strategy: 'jwt', maxAge: 7 * 24 * 60 * 60 },
  callbacks: {
    signIn({ account, profile }) {
      return account?.provider === 'google' && profile?.email_verified === true && Boolean(profile.email);
    },
    jwt({ token, account }) {
      if (account?.provider === 'google') token.sub = 'google:' + account.providerAccountId;
      return token;
    },
    session({ session, token }) {
      if (token.sub?.startsWith('google:') && session.user) session.user.id = token.sub;
      return session;
    },
  },
});
