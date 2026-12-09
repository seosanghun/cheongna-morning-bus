import test from 'node:test';
import assert from 'node:assert/strict';
import {GET} from '../app/api/arrivals/route.ts';
test('returns 503 without credentials, then filters and sorts each stop independently', async t=>{
  const original=process.env.TAGO_SERVICE_KEY;
  delete process.env.TAGO_SERVICE_KEY;
  t.after(()=>{ if(original===undefined) delete process.env.TAGO_SERVICE_KEY; else process.env.TAGO_SERVICE_KEY=original; });
  assert.equal((await GET()).status,503);
  process.env.TAGO_SERVICE_KEY='fixture+/=';
  const fetch=t.mock.method(globalThis,'fetch',async url=>{
    const nodeid=url.searchParams.get('nodeId');
    assert.equal(url.searchParams.get('serviceKey'),'fixture+/=');
    assert.equal(url.searchParams.get('cityCode'),'23');
    const item=(routeno,arrtime,arrprevstationcnt=2)=>({nodeid,routeno,arrtime,arrprevstationcnt});
    const items=nodeid==='ICB368001272'?[item(701,120),item('701',25),item(702,0,0),item('43',30),item(702,'')]:[item(43,301),item('2-1',60),item(701,45)];
    return Response.json({response:{header:{resultCode:'00'},body:{items:{item:items},totalCount:items.length}}});
  });
  const response=await GET(), body=await response.json();
  assert.equal(response.status,200);
  assert.deepEqual(body.stops.map(s=>[s.number,s.ok,s.buses.map(b=>[b.route,b.arrivals.map(a=>a.minutes)])]),[
    ['89272',true,[['701',[1,2]],['702',[0]]]],
    ['89286',true,[['43',[6]],['2-1',[1]]]],
  ]);
  assert.equal(JSON.stringify(body).includes('fixture'),false);
  await Promise.all([GET(),GET()]);
  assert.equal(fetch.mock.callCount(),2);
});
