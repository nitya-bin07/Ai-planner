import type {NextConfig} from 'next';

// Make each deployment install a fresh set of matching documents and chunks.
const config:NextConfig={
  env:{NEXT_PUBLIC_SHELL_BUILD:process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now())}
};
export default config;
