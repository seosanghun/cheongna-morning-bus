const STOPS = [
  {id:'168001272', nodeId:'ICB368001272', number:'89272', name:'경연초중학교', routes:['701','702']},
  {id:'168001286', nodeId:'ICB368001286', number:'89286', name:'경연초중학교·청라센텀로제비앙', routes:['43','2-1']},
];
type Stop = typeof STOPS[number];
type Arrival = {seconds:number; minutes:number; stops:number; location:string; direction:string; congestion:null};
type Result = {id:string; number:string; name:string; routes:string[]; ok:boolean; fetchedAt:number|null; buses:{route:string; arrivals:Arrival[]}[]};
type Item = {nodeid?:string; routeno?:string|number; arrtime?:number|string; arrprevstationcnt?:number|string};
const bulkEndpoint = 'https://apis.data.go.kr/1613000/ArvlInfoInqireService/getSttnAcctoArvlPrearngeInfoList';
const pending = new Map<string,Promise<Result>>();
const cache = new Map<string,{until:number; value:Result}>();

function result(stop:Stop, items:Item[], ok:boolean):Result {
  const {id,number,name,routes}=stop;
  return {id,number,name,routes,ok,fetchedAt:ok?Date.now():null,buses:routes.map(route=>({
    route, arrivals:items.flatMap(item=>{
      if(item.nodeid!==stop.nodeId || String(item.routeno??'').trim()!==route || item.arrtime==null || item.arrprevstationcnt==null || item.arrtime==='' || item.arrprevstationcnt==='') return [];
      const seconds=Number(item.arrtime), stops=Number(item.arrprevstationcnt);
      if(!Number.isFinite(seconds) || seconds<0 || !Number.isInteger(stops) || stops<0) return [];
      return [{seconds, minutes:Math.ceil(seconds/60), stops, location:'', direction:'', congestion:null}];
    }).sort((a,b)=>a.seconds-b.seconds).slice(0,2)
  }))};
}

async function query(stop:Stop, serviceKey:string):Promise<Result> {
  const previous=cache.get(stop.id);
  if(previous && previous.until>Date.now()) return previous.value;
  const inflight=pending.get(stop.id);
  if(inflight) return inflight;
  const request=(async()=>{
    let ttl=20000, value:Result;
    try {
      const url=new URL(bulkEndpoint);
      url.search=new URLSearchParams({serviceKey, pageNo:'1', numOfRows:'100', _type:'json', cityCode:'23', nodeId:stop.nodeId}).toString();
      const response=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(12000)});
      if(response.status===429) {
        const header=response.headers.get('Retry-After');
        const delay=header&&/^\d+$/.test(header)?Number(header)*1000:header?Date.parse(header)-Date.now():0;
        ttl=Math.max(60000,Number.isFinite(delay)?delay:0);
      }
      if(!response.ok) throw new Error('upstream request failed');
      const payload=await response.json() as {response?:{header?:{resultCode?:string|number};body?:{items?:{item?:Item[]|Item}|string;totalCount?:number|string}}};
      const code=payload.response?.header?.resultCode;
      if(code!=='00' && code!==0 && code!=='0') throw new Error('feed rejected request');
      const body=payload.response?.body;
      const raw=body?.items && typeof body.items==='object' ? body.items.item : undefined;
      if(!body || (raw==null && Number(body.totalCount)!==0)) throw new Error('unexpected feed response');
      value=result(stop,Array.isArray(raw)?raw:raw?[raw]:[],true);
    } catch {
      ttl=Math.max(ttl,30000);
      value=result(stop,[],false);
    }
    cache.set(stop.id,{until:Date.now()+ttl,value});
    return value;
  })();
  pending.set(stop.id,request);
  try { return await request; } finally { pending.delete(stop.id); }
}
export async function GET() {
  const key=process.env.TAGO_SERVICE_KEY?.trim();
  const stops=key?await Promise.all(STOPS.map(stop=>query(stop,key))):STOPS.map(stop=>result(stop,[],false));
  return Response.json({source:'국토교통부 TAGO',stops},{status:key?200:503,headers:{'Cache-Control':'no-store'}});
}
