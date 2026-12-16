import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {snapshotSchema} from '../src/lib/snapshot.ts';
import {freshWorkspace,reconcile} from '../src/lib/sync.ts';

const base=process.env.DAYLINE_TEST_ORIGIN||'https://dayline.test';
const paths=['/','/planner','/notes','/goals','/sync','/today','/welcome','/login','/onboarding','/wellness','/analytics','/habits','/vision','/journal','/wrapped','/wheel'];
function simulate(fail=false){
  const events:Record<string,(e:any)=>void>={};
  const entries=new Map<string,Response>();
  let connected=true,activated=false;
  const key=(path:string)=>new URL(path,base).href;
  const cache={
    put:async(path:string,r:Response)=>entries.set(key(path),r),
    match:async(path:string)=>entries.get(key(path))?.clone()
  };
  const self={
    location:new URL('/sw.js?build=test',base),
    addEventListener:(name:string,callback:(e:any)=>void)=>{events[name]=callback},
    skipWaiting:async()=>{activated=true}
  };
  const network=async(path:string,opts:RequestInit)=>{
    if(!connected)throw Error('Disconnected');
    assert.equal(opts.credentials,'omit');
    if(fail&&path.endsWith('.js'))return new Response('',{status:503});
    if(process.env.DAYLINE_TEST_ORIGIN)return fetch(key(path),opts);
    return paths.includes(path)?new Response('dayline. <script src="/_next/static/app.js"></script>',{headers:{'content-type':'text/html'}}):new Response('asset');
  };
  runInNewContext(readFileSync('public/sw.js','utf8'),{self,URL,Response,fetch:network,caches:{open:async()=>cache}});
  function dispatch(type:string,body={}){
    let outcome;
    const capture=(p:Promise<any>)=>{outcome=p};
    events[type]({...body,waitUntil:capture,respondWith:capture});
    return outcome as Promise<any>|undefined;
  }
  function request(path:string,mode='navigate',method='GET'){
    return dispatch('fetch',{request:{url:key(path),mode,method}});
  }
  return {entries,dispatch,request,offline:()=>{connected=false},activated:()=>activated};
}
test('all planner views and scripts reopen with network disabled, API and auth bypass cache',async()=>{
  const sw=simulate();
  await sw.dispatch('install');
  assert.equal(sw.activated(),true);
  sw.offline();
  for(const path of paths)assert.match(await (await sw.request(path)).text(),/dayline\./);
  const chunks=[...sw.entries.keys()].filter(x=>x.includes('/_next/static/'));
  assert.ok(chunks.length);
  for(const url of chunks)assert.equal((await sw.request(url,'cors')).ok,true);
  for(const path of ['/api/planner','/api/auth/session','https://other.test/planner'])assert.equal(sw.request(path),undefined);
  assert.equal(sw.request('/planner?_rsc=abc','cors'),undefined);
  assert.equal(sw.request('/api/planner','cors','PUT'),undefined);
});
test('failed chunk download never activates an incomplete update',async()=>{
  const sw=simulate(true);
  await assert.rejects(sw.dispatch('install')!);
  assert.equal(sw.activated(),false);
});
test('offline snapshot survives serialization and queues only against matching revision',()=>{
  const owner='google:test';
  const draft={...freshWorkspace(owner),revision:4,dirty:true};
  draft.snapshot={...draft.snapshot,notes:'Offline edit',life:{layout:[{title:'Notes',width:6}]}};
  const restored=JSON.parse(JSON.stringify(draft));
  restored.snapshot=snapshotSchema.parse(restored.snapshot);
  assert.deepEqual(restored,draft);
  const remote={owner,email:'test@example.test',revision:4,updatedAt:null,snapshot:freshWorkspace().snapshot};
  assert.equal(reconcile(restored,remote).kind,'push');
  assert.equal(reconcile(restored,{...remote,revision:5}).kind,'conflict');
});
