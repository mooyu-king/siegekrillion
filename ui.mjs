const paths={
home:'M3 11 12 3l9 8v10h-6v-7H9v7H3z',
help:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M9 9a3 3 0 1 1 5 2c-1 1-2 1-2 3M12 17h.01',
chart:'M4 20v-7h3v7zM11 20V4h3v16zM18 20V9h3v11z',
history:'M3 4v6h6M3 10a9 9 0 1 1 1 7M12 7v5l3 2',
globe:'M22 12a10 10 0 1 1-20 0 10 10 0 0 1 20 0M2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20',
sound:'M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8M19 5q7 7 0 14',
mute:'M3 9h4l5-5v16l-5-5H3zM16 9l6 6m0-6-6 6',
install:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5',
calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4M9 15l2 2 4-4',
infinity:'M12 12c-3-4-4-5-6-5a5 5 0 0 0 0 10c2 0 3-1 6-5s4-5 6-5a5 5 0 0 1 0 10c-2 0-3-1-6-5',
time:'M21 13a9 9 0 1 1-18 0 9 9 0 0 1 18 0M10 1h4M12 8v5l3 2',
flag:'M5 21V4c5-4 10 4 15 0v10c-5 4-10-4-15 0',
cross:'M5 5L15 15M15 5L5 15',arrow:'M4 12h16M13 5l7 7-7 7',skip:'M5 5v14l10-7zM19 5v14',
up:'M5 15l7-7 7 7',down:'M5 9l7 7 7-7',check:'M4 12l5 5L20 6',
copy:'M8 8h12v13H8zM4 16H3V3h12v1',play:'M6 4v16l14-8z',
gem:'M3 9l5-6h8l5 6-9 12zM3 9h18M12 3 8 9l4 12 4-12z',
group:'M15 8a3 3 0 1 1-6 0 3 3 0 1 1 6 0M6 20v-2a6 5 0 0 1 12 0v2M5 7q-5 3 0 5m14-5q5 3 0 5M4 15l-2 2v3m18-5 2 2v3',
bolt:'M14 2 4 14h7l-1 8 10-13h-7z',book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0M12 1v4m0 14v4M1 12h4m14 0h4',
trophy:'M7 3h10v6q0 6-5 6T7 9zM7 5H3q0 8 5 7m9-7h4q0 8-5 7M12 15v5m-5 1h10',
mail:'M2 5h20v14H2zM2 6l10 8L22 6',shield:'M12 2 3 6v5q1 7 9 11 8-4 9-11V6zM8 11l3 3 5-5'
}
export const icon=id=>`<svg viewBox="0 0 ${id==='cross'?'20 20':'24 24'}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[id]}"/></svg>`
export const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
export const btn=(action,i,label,cls='',only=false)=>`<button type="button" data-a="${action}" class="${cls}" ${only?'aria-label="'+label+'" title="'+label+'"':''}>${icon(i)}${only?'':label}</button>`
export const pic=(name,alt='',cls='')=>`<img class="${cls}" src="/img/siegekrillion-${name}.webp" alt="${esc(alt)}">`
export const brand=`<a href="/" class="brand"><img src="/img/siegekrillion-icon-192.png" alt="" width="42" height="42"><span>SIEGE <b>KRILLION</b></span></a>`
export function nav(l,muted,main=true){
 const t=(a,b,c)=>[a,b,c][l]
 return (main?btn('help','help',t('How to play','玩法','Cómo jugar'),'',true)+btn('archive','history',t('Past rounds','往期题组','Archivo'),'',true)+btn('stats','chart',t('My stats','我的战绩','Estadísticas'),'',true)+btn('sound',muted?'mute':'sound',muted?t('Sound off','声音已关闭','Sin sonido'):t('Sound on','声音已开启','Con sonido'),'',true)+btn('lang','globe',['EN','简中','ES'][l],'locale'):'<a href="/">'+icon('play')+' Play</a>')+btn('install','install',t('Install App','安装应用','Instalar app'),'install',true)
}
export function menu(l=0,m=0,info=['','']){
 const t=(a,b,c)=>[a,b,c][l]
 return `<div class="start"><h1><span class="accessible">Siege Krillion</span><img width="1200" height="416" src="/img/siegekrillion-wordmark.webp" alt=""></h1>
 <div class="subline">${t('Rainbow Six Siege Trivia','彩虹六号围攻知识挑战','Trivia de Rainbow Six Siege')}</div>
 <div class="tabs">${btn('daily','calendar',t('Daily','每日挑战','Diario'),m?'':'active')}${btn('free','infinity',t('Unlimited','无限练习','Ilimitado'),m?'active':'')}</div>
 <div class="choices">${[0,1].map(i=>`<button type="button" data-a="mode-${i}" class="choice ${i?'crowd':'rare'}">${pic(i?'team':'crystal')}<span><strong>${i?t('Play Crowd','大众模式','Popular'):t('Play Rare','稀有模式','Raro')}</strong><small>${info[i]||(i?t('Think like the squad','猜大家的首选','Piensa como el grupo'):t('Find a rare answer','寻找冷门答案','Busca algo inusual'))}</small></span>${icon('play')}</button>`).join('')}</div>
 <div class="facts">${icon('target')}${t('7 questions','7 道题','7 preguntas')}<i></i>${icon('time')}${t('25s each','每题 25 秒','25 s por turno')}<i></i>${icon('trophy')}${t('700 points','满分 700','700 puntos')}</div>
 </div>`
}
