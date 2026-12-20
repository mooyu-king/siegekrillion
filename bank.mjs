// A fixed historical roster. Rows are in approximate recall order within each subject.
export const version='A2'
export const labels=[
'Attacker|进攻干员|Atacante','Weapon|枪械|Arma','Gadget|装备|Dispositivo','Operation|赛季行动|Operación','Esports team|电竞战队|Equipo de esports','Defender|防守干员|Defensor','Map|地图|Mapa',
'Operator|干员|Agente','Launch operator|首发干员|Agente original']
export const tr=(s,l=0)=>s?.split('|')[l]||s?.split('|')[0]||''
export const norm=s=>s.trim().toLowerCase().normalize('NFKD').replace(/ø/g,'o').replace(/ł/g,'l').replace(/[^\p{L}\p{N}]/gu,'')
const rows=s=>s.split('\n').map(line=>{
 const [name,z,e,g,...extra]=line.split('/')
 return {name,z:z||name,e:e||name,g,aliases:[...new Set([name,z,e,...extra].filter(Boolean).map(norm))]}
})
const atk=rows(`Ash/艾什//0/灰烬/艾希
Sledge/大锤//0/斯莱奇/铁锤
Thermite/热切//0/热切哥/铝热/铝热剂
Thatcher/撒切尔//0/EMP/EMP哥
Hibana/火花//1/火花妹/花火
Fuze/咚咚咚//0/引信/福兹
Twitch/电车//0/抽搐/图奇
Iana/伊安娜//5/双子
Ace/王牌//5/艾斯/水切
Dokkaebi/多克比//2/电话妹/鬼怪
Buck/巴克//1/雄鹿
Blitz/闪盾//0/布里茨
Montagne/大盾//0/Monty/Monty shield/山
Glaz/格拉兹//0/狙击手
Lion/狮子//3/莱恩
Zofia/索菲亚//2/佐菲娅
Jackal/脚气//2/豺狼
Ying/莹//2/萤
Maverick/小马哥//3/小马/独行侠/马弗里克/Mav
IQ/智商//0/智商妹/电子侦察
Ram/拉姆//8/冲车
Deimos/戴莫斯//9/恐惧
Finka/芬卡//3/激素
Nomad/游牧民//3/诺玛德
Kali/卡莉//4/卡丽
Flores/弗洛雷斯//6/炸弹车
Grim/格里姆//7/蜜蜂
Osa/奥萨//6/透明盾
Brava/布拉瓦//8
Zero/零//5/山姆费舍尔/Sam Fisher
Nøkk/诺克//4/女水鬼
Capitão/队长//1/巴西队长/Capitao
Blackbeard/黑胡子//1/BB
Gridlock/网格//4/地刺
Amaru/阿玛鲁//4/钩爪
Sens/森斯//7/感知
Striker/强袭//9/前锋
Rauora/劳奥拉//10/劳拉/劳奥菈
Solid Snake/固蛇//11/索利德斯内克/斯内克/Snake`)
const def=rows(`Jäger/耶格//0/猎人/Jaeger
Smoke/烟雾//0/毒气
Mute/静音//0/缄默
Bandit/班迪特//0/电箱/匪徒
Doc/医生//0/多克
Caveira/女鬼//1/卡维拉/Cav
Valkyrie/女武神//1/瓦尔基里/Valk
Kapkan/陷阱//0/卡普坎/诡雷
Rook/护甲//0/车/鲁克
Frost/寒霜//1/夹子妹/夹子/霜华
Mira/米拉//2/黑镜
Echo/回声//1
Clash/电盾//3/冲突
Lesion/刘醒//2/蛊/雷殉
Vigil/男鬼//2/守夜人
Pulse/心跳//0/脉冲
Castle/城堡//0/龙鳞板
Tachanka/机枪哥//0/塔强卡/战车/Lord
Azami/蓟//7/阿扎米/苦无
Warden/典狱长//4/沃登
Maestro/大师//3/邪眼
Alibi/不在场证明//3/棱镜
Mozzie/莫兹//4/蚊子
Kaid/凯德//3/电爪
Fenrir/芬里尔//8/芬里尔狼
Melusi/梅露西//5/女妖
Solis/索利斯//7
Ela/艾拉//2/埃拉
Thunderbird/雷鸟//6
Goyo/戈约//4/火山
Thorn/荆棘//6/棘刺
Aruni/阿鲁尼//5/激光门
Oryx/羚羊//5/奥里克斯
Wamai/瓦迈//4/磁铁
Tubarão/图巴朗//8/鲨鱼
Sentry/哨兵//9
Skopós/斯科波斯//9/双机器人
Denari/德纳里//10/德纳利
Noor/努尔//11/诺尔`)
const guns=rows(`R4-C/R4卡宾枪//AR
MP5///SMG
AK-12/AK十二//AR
416-C Carbine/416卡宾枪/Carabina 416-C/AR/416C/416
SMG-11///SMG
M590A1///SG
F2///AR/FAMAS
L85A2///AR
P90///SMG
MP7///SMG
G36C///AR
C8-SFW///AR/C8
SMG-12///SMG
AR33///AR
M4///AR
M762///AR
K1A///SMG
BOSG.12.2///SG/BOSG
SC3000K///AR
MPX///SMG
C7E///AR
552 Commando/552突击步枪//AR/552
T-5 SMG///SMG/T5
AUG A2///AR
F90///AR
Vector .45 ACP/维克托//SMG/Vector/Vector45
AK-74M///AR
MP5K///SMG
9x19VSN///SMG/VSN
MK17 CQB///AR/Mk17
PARA-308///AR/Para
M12///SMG
Commando 9/突击兵9//SMG
M870///SG
FMG-9///SMG
Supernova/超新星//SG
SASG-12///SG
SPAS-12///SG
AUG A3///SMG
SG-CQB///SG
P10 RONI///SMG/Roni
SR-25///DMR
417///DMR
Mk 14 EBR///DMR/Mk14
CAMRS///DMR
AR-15.50///DMR/AR15
OTs-03///DMR
ACS12///SG
SPAS-15///SG
FO-12///SG
9mm C1///SMG
PDW9///SMG
V308///AR
Type-89/89式//AR
Spear .308///AR/Spear
556XI///AR
ARX200///AR
P-10C///HG
P12///HG
P226 Mk 25///HG/P226
GSh-18///HG
5.7 USG///HG
PMM///HG
D-50/沙鹰//HG/Deagle/Desert Eagle
Q-929///HG
P9///HG`)
const gear=rows(`Frag Grenade/破片手雷/Granada de fragmentación/A/Frag/手雷/Granada frag
Nitro Cell/遥控炸药/Célula de nitro/D/C4/C4炸药/Carga de nitro
Drone/无人机/Dron/A/小车
Flash Shield/闪光盾/Escudo flash/A/闪盾/Escudo cegador
Barbed Wire/铁丝网/Alambre de espino/D/Alambre de púas/带刺铁丝网
Smoke Grenade/烟雾弹/Granada de humo/A/烟弹
Impact Grenade/冲击手雷/Granada de impacto/D/Impact/摔炮/冲击雷
Stun Grenade/闪光弹/Granada aturdidora/A/Flashbang/震撼弹/Granada cegadora
Breach Charge/爆破炸药包/Carga de demolición/A/Breaching Charge/贴片炸药/Carga de brecha
Deployable Shield/机动护盾/Escudo desplegable/D/部署护盾/机动盾
Claymore/阔剑地雷/Mina Claymore/A/阔剑/Claymore mine
Bulletproof Camera/防弹摄像头/Cámara antibalas/D/防弹相机
EMP Grenade/电磁脉冲手雷/Granada PEM/A/EMP/EMP手雷
Welcome Mat/迎宾踏板/Alfombra de bienvenida/D/夹子/捕熊夹/Trampa para osos
Shock Wire/电击铁丝网/Alambre electrificado/D/电箱/Bandit battery/电击铁丝
Black Mirror/黑镜/Espejo negro/D/单向黑镜
Breach Round/爆破弹/Proyectil de demolición/A/爆破榴弹
Shock Drone/电击无人机/Dron de choque/A/电车/Dron eléctrico
Hard Breach Charge/硬突破炸药/Carga de apertura pesada/A/硬切/Carga de demolición pesada
Evil Eye/邪眼/Ojo maligno/D/恶眼/Ojo malvado
Proximity Alarm/感应警报器/Alarma de proximidad/D/近距离警报器
Observation Blocker/观察阻滞器/Bloqueador de observación/D/视线阻挡器
Impact EMP Grenade/冲击式电磁脉冲手雷/Granada PEM de impacto/A/Impact EMP/冲击EMP
Breaching Hammer/爆破锤/Martillo de demolición/A/Sledgehammer/大锤
Armor Pack/护甲包/Paquete de blindaje/D/Armour pack/护甲板/Placas de blindaje
Signal Disruptor/信号干扰器/Inhibidor de señal/D/Jammer/干扰器
Active Defense System/主动防御系统/Sistema de defensa activa/D/ADS/Active Defence System
Exothermic Charge/放热炸药/Carga exotérmica/A/铝热炸药/热切炸药
Cluster Charge/霰射炸药/Carga de racimo/A/集束炸药/Carga de dispersión
Stim Pistol/激素手枪/Pistola estimulante/D/治疗手枪
Heartbeat Sensor/心跳感测器/Sensor de latidos/D/心跳探测器
Skeleton Key/万能钥匙/Llave maestra/A/骷髅钥匙
Black Eye/黑眼/Ojo negro/D/黑眼摄像头
Candela/烛光/Candela/A/闪光霰雷
Surya Gate/激光门/Puerta Surya/D/苏利耶之门
Rotero Drone/爆破无人机/Dron Rotero/A/炸弹车
SELMA Aqua Breacher/水压爆破器/Dispositivo SELMA/A/SELMA/水切
Kona Station/科纳站/Estación Kona/D/治疗站
Airjab Launcher/气震槌发射器/Lanzador aéreo/A/Airjab/气震槌`)
const seasons=rows(`Black Ice/黑冰//1/墨冰
Health/健康//2
Chimera/奇美拉//3/嵌合体
Velvet Shell/丝绒壳//2/天鹅绒之壳
Dust Line/尘土战线//1/尘土
Blood Orchid/血兰花//2/血兰
Skull Rain/骷髅雨//1
Red Crow/赤鸦//1/红鸦
White Noise/白噪音//2
Para Bellum/备战//3/备战行动
Grim Sky/暗空//3
Wind Bastion/风城//3/风之堡垒
Burnt Horizon/燃烧地平线//4/燃烧地平线行动
Neon Dawn/霓虹黎明//5
Void Edge/虚空边缘//5
Steel Wave/钢铁洪流//5/钢浪
Shadow Legacy/暗影传承//5
Phantom Sight/幻镜//4/幻视
Ember Rise/余烬重燃//4
Shifting Tides/潮汐变换//4/变幻之潮
Crimson Heist/猩红劫案//6/绯红大劫案
North Star/北极星//6
Crystal Guard/水晶护卫//6/晶盾
High Calibre/高口径//6/High Caliber/大口径
Demon Veil/恶魔面纱//7/鬼面
Vector Glare/矢量眩光//7/光矢
Brutal Swarm/狂暴蜂群//7
Solar Raid/太阳突袭//7/日蚀突袭
Commanding Force/指挥之力//8/指挥官
Dread Factor/恐惧因素//8
Heavy Mettle/重装上阵//8/坚韧不拔
Deep Freeze/深度冻结//8/深寒
Deadly Omen/致命凶兆//9/致命预兆
New Blood/新血//9/新鲜血液
Twin Shells/双生壳//9/双生
Collision Point/碰撞点//9
Prep Phase/准备阶段//10/准备期
Daybreak/破晓//10/黎明
High Stakes/高风险//10/豪赌
Tenfold Pursuit/十倍追击//10/十重追击
Silent Hunt/无声猎杀//11/静默狩猎
System Override/系统覆写//11/系统覆盖
Split Fire/分散火力//11/分火
Vital Signal/生命信号//11/生命讯号`)
for(const a of seasons){
 for(const alias of [...a.aliases]){
  if(/^[a-z]/.test(alias))a.aliases.push('operation'+alias,'operacion'+alias)
  else if(!alias.endsWith('行动'))a.aliases.push(alias+'行动')
 }
 a.aliases=[...new Set(a.aliases)]
}
const teams=rows(`G2 Esports/G2战队//EU/G2
Team Liquid/液体战队//BR/Liquid/液体/TL
FaZe Clan/法泽战队//BR/Faze/法泽
TSM/北美TSM//NA/Team SoloMid
Spacestation Gaming/空间站//NA/SSG/Spacestation
DarkZero Esports/暗零//NA/DZ/DarkZero
Team BDS/BDS战队//EU/BDS
Ninjas in Pyjamas/睡衣忍者//BR/NIP/Ninjas in Pajamas
Virtus.pro/熊队//EU/VP
Evil Geniuses/邪恶天才//NA/EG
W7M Esports/W7M战队//BR/W7M
Team Empire/帝国战队//EU/Empire/帝国
FURIA Esports/黑豹//BR/Furia
PENTA Sports/五芒星//EU/Penta
Soniqs/音速//NA/SQ/Susquehanna Soniqs
Oxygen Esports/氧气//NA/OXG/Oxygen
Elevate/升华//AP
Fnatic/橙黑//AP/FNC
MNM Gaming/MNM战队//EU/MNM
Rogue/盗贼//EU
Team oNe eSports/一号战队//BR/Team one/one
Cloud9/云九//AP/C9
M80/M80战队//NA
SCARZ/疤痕//AP/SZ
CAG Osaka/大阪独眼巨人//AP/Cag/Cyclops Athlete Gaming/Cyclops
Black Dragons/黑龙//BR/BD
SANDBOX Gaming/沙盒//AP/SBXG/Sandbox
Dplus KIA/起亚//AP/DK/Damwon KIA
Wildcard Gaming/外卡//AP/Wildcard
Dire Wolves/恐狼//AP/DW
Team Secret/秘密战队//EU/Secret/秘密
ENCE/恩斯//EU
Beastcoast/野兽海岸//NA/BC`)
const maps=rows(`Bank/银行/Banco/US
Clubhouse/俱乐部/Club/EU/Club house/Club/Casa club
Oregon/俄勒冈/Oregón/US/俄勒冈乡间宅邸
House/豪宅/Casa/US/房子/住宅
Chalet/木屋/Chalet/EU/雪屋/雪地木屋
Coastline/海岸线/Litoral/EU/Costa
Kafe Dostoyevsky/杜斯妥也夫斯基咖啡馆/Café Dostoyevski/EU/Kafe/咖啡馆/Cafe/Dostoyevsky/咖啡厅
Consulate/领事馆/Consulado/OT
Border/边境/Frontera/AS
Kanal/运河/Canal/EU
Skyscraper/摩天大楼/Rascacielos/AS/摩天楼
Villa/别墅/Villa/EU
Theme Park/主题乐园/Parque de atracciones/AS/游乐园/主题公园/Parque temático
Outback/荒漠服务站/Territorio remoto/OT/澳洲/内陆/荒野
Nighthaven Labs/夜港实验室/Laboratorios Nighthaven/AS/Labs/夜港/夜安实验室
Emerald Plains/翡翠平原/Llanuras Esmeralda/EU/翡翠平原庄园
Fortress/要塞/Fortaleza/OT/堡垒
Hereford Base/赫里福基地/Base Hereford/EU/Hereford/赫里福德基地
Yacht/游艇/Yate/OT
Presidential Plane/飞机/Avión/EU/Plane/Presidential Plane/总统专机/专机/Avión presidencial
Tower/塔楼/Torre/AS/塔/高塔
Favela/贫民窟/Favela/OT
Lair/巢穴/Guarida/EU/秘密基地
Stadium Bravo/体育场Bravo/Estadio Bravo/OT/Bravo/体育场B
Stadium Alpha/体育场Alpha/Estadio Alfa/OT/Alpha/体育场A
Close Quarter/近距离/Combate cercano/EU/Close Quarters/近身战
Calypso Casino/卡利普索赌场/Casino Calypso/US/Casino/赌场/Calypso
Bartlett U./巴特雷特大学/Universidad Bartlett/US/Bartlett/Bartlett University/巴特利特大学`)
export const groups=[atk,guns,gear,seasons,teams,def,maps,atk.flatMap((a,i)=>[a,def[i]]),[...atk,...def].filter(a=>a.g==='0')]
export const local=(a,l)=>[a.name,a.z,a.e][l]
