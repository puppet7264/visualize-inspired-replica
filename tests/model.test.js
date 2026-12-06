import test from 'node:test';
import assert from 'node:assert/strict';
import {applyLruAccess,replayLru,lessons} from '../src/data.js';

test('cache hit promotes key to MRU and preserves unique keys',()=>{
 const result=applyLruAccess(['C','B','A'],'B',3);
 assert.equal(result.hit,true);assert.deepEqual(result.queue,['B','C','A']);assert.equal(result.evicted,null);
});
test('cache miss evicts the least recently used key at capacity',()=>{
 const result=applyLruAccess(['C','B','A'],'D',3);
 assert.equal(result.hit,false);assert.deepEqual(result.queue,['D','C','B']);assert.equal(result.evicted,'A');
});
test('replay respects smaller capacity and always returns valid queue',()=>{
 const replay=replayLru(2);assert.equal(replay.length,7);for(const item of replay){assert.ok(item.queue.length<=2);assert.equal(new Set(item.queue).size,item.queue.length);}
});
test('all lesson data has five steps and original local illustration assets',()=>{
 assert.equal(lessons.length,3);for(const lesson of lessons){assert.equal(lesson.steps.length,5);assert.match(lesson.image,/^assets\\/.+\\.svg$/);assert.equal(lesson.challenge.options.length,2);}
});
