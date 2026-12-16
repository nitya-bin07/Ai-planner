import {test} from 'node:test';
import assert from 'node:assert/strict';
import {address,code,digest,hashPassword,issue,matches,password} from '../src/lib/password.ts';
import {ownerSchema} from '../src/lib/snapshot.ts';

test('password credentials are independently salted and reject a mismatch',async()=>{
  const value='correct sample phrase for dayline';
  const first=await hashPassword(value);
  assert.notEqual(first,await hashPassword(value));
  assert.ok(await matches(value,first));
  assert.equal(await matches(value+'!',first),false);
  assert.equal(await matches(value),false);
});
test('email normalization, password boundaries and token formats',()=>{
  assert.equal(address.parse('  My.NAME@Example.com '),'my.name@example.com');
  assert.equal(address.safeParse('a@').success,false);
  for(const n of [14,15,128,129])assert.equal(password.safeParse('a'.repeat(n)).success,n===15||n===128);
  const token=issue();
  assert.notEqual(token,issue());
  assert.equal(code.parse(token),token);
  assert.equal(code.safeParse(digest(token)).success,false);
});
test('only recognised identities can own synced planners',()=>{
  assert.equal(ownerSchema.safeParse('google:123').success,true);
  assert.equal(ownerSchema.safeParse('email:825ca249-3594-4660-aad5-1bf5a5a54a9a').success,true);
  for(const str of ['email:nitya@example.com','email:123','guest:123','google:'])assert.equal(ownerSchema.safeParse(str).success,false);
});
