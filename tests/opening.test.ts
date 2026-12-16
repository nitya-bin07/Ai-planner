import {test} from 'node:test';import assert from 'node:assert/strict';import {morphPath,openingStage,openingDuration,lifeWords,wordPosition,streamWord} from '../src/lib/opening.ts';import {chapters,wedge} from '../src/lib/lifeWheel.ts';
test('infinity and circle share identical path topology',()=>{const a=morphPath(0),b=morphPath(1);assert.equal(a.split('L').length,129);assert.equal(b.split('L').length,129);assert.notEqual(a,b);assert.match(b,/^M538.00 300.00/);assert.equal(morphPath(2),b);assert.equal(chapters.length,6);assert.equal(new Set(chapters.map(c=>c[1])).size,6);assert.ok(wedge(0).endsWith(' Z'))});

test('cinematic timeline preserves each stage and finishes at 19 seconds',()=>{assert.equal(openingDuration,19000);assert.deepEqual([0,1800,3600,11500,15000,19000].map(openingStage),[0,1,2,3,4,5]);assert.equal(openingStage(18999),4)});

test('word stream has diverse vocabulary and converges onto figure eight',()=>{assert.ok(lifeWords.length>1000);assert.equal(new Set(lifeWords).size,lifeWords.length);assert.equal(wordPosition(0,11500).blend,1);assert.equal(wordPosition(0,11500).x,300);assert.equal(wordPosition(0,11500).y,300)});

test('desktop and mobile batches traverse the expanded vocabulary without early repetition',()=>{for(const count of [36,72]){const seen=new Set<string>();for(let i=0;i<lifeWords.length;i++)seen.add(streamWord(i%count,Math.floor(i/count),count));assert.equal(seen.size,lifeWords.length)}});
