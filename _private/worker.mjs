export function valid(x){
 return x&&x.version==='A2'&&[0,1].includes(x.m)&&[0,1,2].includes(x.l)&&
 Number.isInteger(x.d)&&x.d>=0&&Array.isArray(x.ids)&&[1,2,3,7].includes(x.ids.length)&&new Set(x.ids).size===x.ids.length&&x.ids.every(n=>Number.isInteger(n)&&n>=0&&n<1129)&&
 (x.id==='set'||x.ids.includes(x.id))&&['answer','tier','text','other'].includes(x.topic)&&typeof x.note==='string'&&x.note.trim().length>0&&x.note.length<=600
}
const reply=(x,status=200)=>Response.json(x,{status,headers:{'Cache-Control':'no-store'}})
export const retention=90*86400000
export async function feedback(req,store){
 const url=new URL(req.url),path=url.pathname
 if(req.headers.get('origin')&&req.headers.get('origin')!==url.origin)return reply({},403)
 if(path==='/api/feedback'&&req.method==='POST'){
  if(req.headers.get('content-type')?.split(';')[0]!=='application/json'||+req.headers.get('content-length')>4096)return reply({},400)
  const raw=await req.text()
  if(raw.length>4096)return reply({},413)
  let x
  try{x=JSON.parse(raw)}catch{return reply({},400)}
  if(!valid(x))return reply({},400)
  const receipt=crypto.randomUUID(),received=new Date().toISOString()
  const {version,id,ids,m,d,l,topic,note}=x
  await store.put(receipt,{version,id,ids,m,d,l,topic,note,received})
  return reply({receipt},201)
 }
 if(/^\/api\/feedback\/[a-f0-9-]{36}$/.test(path)&&req.method==='GET'){
  const r=await store.get(path.split('/').at(-1))
  if(r&&Date.now()-Date.parse(r.received)<retention)return reply({received:r.received})
 }
 return reply({},404)
}
export class Reports{
 constructor(ctx){this.ctx=ctx}
 fetch(req){const s=this.ctx.storage
  return feedback(req,{get:id=>s.get(id),put:async(id,r)=>{
    await s.put(id,r)
    if(!await s.getAlarm())await s.setAlarm(Date.now()+86400000)
  }})
 }
 async alarm(){
  const s=this.ctx.storage
  let startAfter,count=0
  do{
   const rows=await s.list({limit:500,...(startAfter?{startAfter}:{})})
   for(const [id,r]of rows){
    if(Date.now()-Date.parse(r.received)>=retention)await s.delete(id)
    else count++
    startAfter=id
   }
   if(rows.size<500)break
  }while(startAfter)
  if(count)await s.setAlarm(Date.now()+86400000)
 }
}
export default{fetch(req,env){
 if(new URL(req.url).pathname.startsWith('/api/'))return env.REPORTS.get(env.REPORTS.idFromName('inbox')).fetch(req)
 return env.ASSETS.fetch(req)
}}
