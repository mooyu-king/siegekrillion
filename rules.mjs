import{norm,tr,groups,labels,version}from'./bank.mjs'
export const ranks=['Unranked','Copper','Bronze','Silver','Gold','Platinum','Emerald','Diamond','Champion','Perfect Run']
export const cuts=[0,100,180,260,340,420,500,560,620,700]
export const rank=n=>cuts.findLastIndex(x=>n>=x)
export const day=()=>Math.floor(Date.now()/86400000)
export const date=n=>new Date(n*86400000).toISOString().slice(0,10)
export const points=(t,m)=>t?(m?6-t:t)*20:0
export const tiers=['','First pick|热门首选|Favorita','Familiar|常见|Habitual','Middle|中间档|Intermedia','Uncommon|冷门|Poco común','Deep cut|极冷门|Muy rara']
const notes=['Through Year 11|截至第 11 年|Hasta el año 11','Selected models|精选枪型|Modelos seleccionados','Secondary & unique|通用与专属装备|Secundarios y únicos','Years 1–11|第 1 至 11 年|Años 1–11','Historical squads|历届参赛队|Equipos históricos','Through Year 11|截至第 11 年|Hasta el año 11','Past & present|含历史地图|Actuales e históricos','Through Year 11|截至第 11 年|Hasta el año 11','Original 20|最早的 20 名|Los 20 originales']

import catalog from './pool.mjs'
export const cols=[0,1,2,3,4,5,6]
export const bank=catalog.map(([col,cat,code,desc,letters,ids,isDaily],id)=>{
 const prompt=l=>['Name one '+tr(labels[cat],0).toLowerCase(),'写出一个'+tr(labels[cat],1),'Escribe un nombre de '+tr(labels[cat],2).toLowerCase()][l]+(desc?' · '+tr(desc,l):'')
 const note=l=>tr(notes[cat],l)+(letters?tr(' · English spelling| · 按英文名判断| · grafía inglesa',l):'')
 // Lazy indexing keeps the first input responsive even with a large question set.
 let entries,names
 return {col,cat,id,code,prompt,note,isDaily:!!isDaily,
  get entries(){
   return entries??=ids.map((j,i)=>({...groups[cat][j],t:1+Math.floor((i+.5)*5/ids.length)}))
  },
  get names(){
   if(!names){
    names=new Map()
    for(const a of this.entries)for(const alias of a.aliases)names.set(alias,names.has(alias)&&names.get(alias)!==a?null:a)
   }
   return names
  }}
})
function permute(values,seed){
 const deck=values.slice()
 for(let i=deck.length-1;i>0;i--){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const j=Math.floor(seed/4294967296*(i+1))
  ;[deck[i],deck[j]]=[deck[j],deck[i]]
 }
 return deck
}
const styles=['SFFFFFS','SFFSPSP','FSPSPPS','FPSFFFF','FSPFSFF','PSFFFFF','PFSPSSP']
const specials=new Map()
for (const [id,row] of catalog.entries()){
 if(!row[7])continue
 const key=row[7]+':'+row[8]
 if(!specials.has(key)) specials.set(key,new Map())
 const changes=specials.get(key)
 if(changes.has(row[0]))throw Error('Duplicate daily slot')
 changes.set(row[0],id)
}
const dailyDecks=cols.map(c=>{
 const sorted=permute(bank.filter(q=>q.col===c&&q.isDaily&&!catalog[q.id][7]).map(q=>q.id),20817+7919*c)
 const bins={F:[],S:[],P:[]}
 for(const id of sorted){
  const [, , ,desc,letters]=catalog[id]
  bins[!letters?'F':desc.includes(' · ')?'P':'S'].push(id)
 }
 return Array.from({length:70},(_,i)=>bins[styles[c][i%7]].pop())
})
export const practiceDecks=cols.map(c=>bank.filter(q=>q.col===c&&!q.isDaily).map(q=>q.id))
// Each topic has seven disjoint 5-day blocks. Reorder each block per cycle.
// Closest legal recurrence, including a cycle seam, is 35 - 4 = 31 days.
export function daily(d,m){
 const slot=((d%35)+35)%35,block=Math.floor(slot/5),cycle=Math.floor(d/35)
 const seed=Math.imul(cycle+1,2654435761)^Math.imul(block+1,97531)
 const offset=block*10
 const pos=offset+permute([0,1,2,3,4,5,6,7,8,9],seed)[(slot%5)*2+m]
 const overrides=specials.get(date(d)+':'+m)
 return dailyDecks.map((deck,c)=>{
  if(overrides?.has(c))return overrides.get(c)
  const style=i=>styles[c][i%7]
  const peers=deck.slice(offset,offset+10).filter((_,i)=>style(offset+i)===style(pos))
  return permute(peers,seed^Math.imul(c+7,1597334677))[peers.indexOf(deck[pos])]
 })
}
// Pure draw. Caller commits all seats together or none. A short drill can
// explicitly finish a partial deck. Reset only when the player requests it.
export function practice(topic=-1,history=[],choose=Math.random,short=false){
 const used=new Set(history),count=topic<0?1:3
 const ids=[],blocked=[]
 for(const c of topic<0?cols:[topic]){
  const pool=practiceDecks[c].filter(id=>!used.has(id))
  if(!pool.length||pool.length<count&&!short){blocked.push({c,left:pool.length});continue}
  const n=Math.min(count,pool.length)
  for(let i=0;i<n;i++){
   const j=Math.floor(choose()*pool.length)
   ids.push(pool.splice(j,1)[0])
  }
 }
 return {ids:blocked.length?[]:ids,blocked}
}
export function markPractice(history,ids){
 return [...new Set([...history,...ids].filter(id=>bank[id]&&!bank[id].isDaily))]
}
export function decide(prev,pick){
 const win=prev&&(!pick||prev.p>=pick.p)?prev:pick
 return {win,delta:prev?win.p-prev.p:0}
}
export function check(q,s,fuzzy=true){
 const x=norm(s)
 if(!x)return {}
 if(q.names.has(x))return {a:q.names.get(x),ambiguous:!q.names.get(x)}
 if(!fuzzy||x.length<4||/\d/.test(x)||q.cat===1)return {}
 const candidates=new Set()
 for(const [y,a] of q.names){
  if(!a||y.length<4||/\d/.test(y)||Math.abs(x.length-y.length)>1)continue
  let i=0
  while(x[i]===y[i]&&i<x.length)i++
  const near=x.length===y.length?x.slice(i+1)===y.slice(i+1)||x[i]===y[i+1]&&x[i+1]===y[i]&&x.slice(i+2)===y.slice(i):x.length>y.length?x.slice(i+1)===y.slice(i):y.slice(i+1)===x.slice(i)
  if(near)candidates.add(a)
 }
 return candidates.size===1?{suggest:[...candidates][0]}:{}
}
export const total=arr=>arr.reduce((s,r)=>s+(r.p??r),0)
export function shareKey(g){return [version,g.level??1,g.mode,g.d||0,g.ids.join('-'),g.rows.map(r=>r.p/20).join('')].join('.')}
export function parseKey(key){
 if(!/^A2\.[012]\.[01]\.\d{1,6}\.\d{1,4}(-\d{1,4}){6}\.[0-5]{7}$/.test(key))return
 const [,level,mode,d,ids,pts]=key.split('.'),qs=ids.split('-').map(Number)
 if(+d?(+level!==1||+d>day()||daily(+d,+mode).join('-')!==ids):qs.some((id,i)=>!practiceDecks[i].includes(id)))return
 return {level:+level,mode:+mode,d:+d,ids:qs,vs:[...pts].map(x=>x*20)}
}
