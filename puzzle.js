const B=Blockly;
let ws=null, origin='', methods=[], mode='', baseline={}, originalRoots=[], changed=false, ready=false, recent=[], seenProject='', loadedGraph=null;
const hues=['#c47b18','#336dd0','#00897c','#934bc0','#2387b1','#bc4775','#c35635'];
const blcats=['事件','属性','动作','控制','运算','数据','配方'];
const ops=[['设为','='],['增加','+='],['减少','-='],['乘以','*='],['除以','/=']],yn=[['开启','true'],['关闭','false']];
const toggles={Item:['accessory','autoReuse','consumable','noMelee','useTurn','potion','channel'],player:['nightVision','noFallDmg','waterWalk','flipper','fireWalk','gills','slowFall'],NPC:['friendly','boss','noGravity','noTileCollide'],Projectile:['friendly','hostile','tileCollide','ignoreWater']};
const attrs={Item:['rare','damage','defense','width','height','useTime','useAnimation','maxStack','value','crit','knockBack','mana','healLife','healMana','pick','shootSpeed','scale'],player:['statDefense','lifeRegen','moveSpeed','statLifeMax2','statManaMax2','statLife','statMana','manaRegen'],NPC:['lifeMax','defense','damage','width','height','aiStyle','alpha','scale'],Projectile:['width','height','timeLeft','penetrate','damage','rotation','scale','alpha']};
const cn={...BL.attrs,statDefense:'防御',nightVision:'夜视',noFallDmg:'免摔伤',waterWalk:'水上行走',flipper:'游泳',fireWalk:'防火',gills:'水下呼吸',slowFall:'缓落',healMana:'回蓝',statLife:'生命',statMana:'魔力',manaRegen:'魔力恢复',noMelee:'禁用近战',useTurn:'允许转向',potion:'药水',channel:'持续使用',boss:'首领',noGravity:'无重力',noTileCollide:'无碰撞',ignoreWater:'忽略水'};
const station=[['工作台','WorkBenches'],['熔炉','Furnaces'],['铁砧','Anvils'],['瓶子','Bottles'],['锯木机','Sawmill'],['徒手','none']],items=[['土块','DirtBlock'],['石块','StoneBlock'],['木材','Wood'],['凝胶','Gel'],['火把','Torch'],['铁锭','IronBar'],['金锭','GoldBar'],['坠落之星','FallenStar'],['生命水晶','LifeCrystal'],['钻石','Diamond']];
const titles={SetDefaults:'设置初始属性',UpdateAccessory:'玩家佩戴时',AddRecipes:'注册合成配方',HoldItem:'玩家手持时',UpdateInventory:'在背包中时',OnHitNPC:'击中生物时',AI:'执行行为逻辑',Load:'模组加载时',Unload:'模组卸载时',SetStaticDefaults:'设置静态属性',OnKill:'消失时',Update:'更新时',PostUpdateWorld:'世界更新后',ResetEffects:'重置效果时',PostUpdateEquips:'装备更新后'};
const fDrop=(name,options)=>({type:'field_dropdown',name,options}),fText=(name,text)=>({type:'field_input',name,text}),fNum=(name,value,min)=>({type:'field_number',name,value,min,precision:1}),valIn=(name,check)=>({type:'input_value',name,check}),bodyIn=(name,check)=>({type:'input_statement',name,check});
function def(type,cat,message,args=[],shape='step',more={}){let d={type,colour:hues[cat],message0:message,args0:args,inputsInline:true,...more};if(shape==='step'||shape==='mat'){d.previousStatement=d.nextStatement=shape}else if(shape!=='hat')d.output=shape;B.defineBlocksWithJsonArray([d])}
const keysFor=arr=>arr.map(k=>[cn[k]||k,k]);
for(let n of Object.keys(attrs)){
 let prefix={Item:'',player:'玩家 ',NPC:'生物 ',Projectile:'弹幕 '}[n];
 def('num'+n,n==='player'?2:1,prefix+'%1 %2 %3',[fDrop('KEY',keysFor(attrs[n])),fDrop('OP',ops),valIn('VAL','Number')]);
 def('bool'+n,n==='player'?2:1,prefix+'%1 %2',[fDrop('KEY',keysFor(toggles[n])),fDrop('BOOL',yn)])
}
def('event',0,'当 %1',[{type:'field_label_serializable',name:'TITLE',text:'事件'}],'hat',{message1:'%1',args1:[bodyIn('DO','step')]});
def('assign',1,'%1 %2 %3',[fText('KEY','Item.value'),fDrop('OP',ops),fText('V','100')]);
def('buff',2,'给 %1 状态 %2 持续 %3 帧',[fDrop('WHO',[['玩家','player'],['目标','target']]),fText('BUFF','Terraria.ID.BuffID.Ironskin'),valIn('TIME','Number')]);
def('say',2,'显示文字 %1',[fText('TEXT','你好，世界！')]);
def('when',3,'如果 %1',[valIn('COND','Boolean')],'step',{message1:'那么 %1',args1:[bodyIn('DO','step')]});
def('otherwise',3,'如果 %1',[valIn('COND','Boolean')],'step',{message1:'那么 %1',args1:[bodyIn('DO','step')],message2:'否则 %1',args2:[bodyIn('ELSE','step')]});
def('repeat',3,'重复 %1 次',[valIn('TIMES','Number')],'step',{message1:'%1',args1:[bodyIn('DO','step')]});
def('not',4,'不是 %1',[valIn('ARG','Boolean')],'Boolean');
def('logic',4,'%1 %2 %3',[valIn('A','Boolean'),fDrop('OP',[['并且','&&'],['或者','||']]),valIn('B','Boolean')],'Boolean');
def('compare',4,'%1 %2 %3',[valIn('A','Number'),fDrop('OP',[['大于','>'],['小于','<'],['等于','=='],['不等于','!='],['至少','>='],['至多','<=']]),valIn('B','Number')],'Boolean');
def('math',4,'%1 %2 %3',[valIn('A','Number'),fDrop('OP',[['＋','+'],['－','-'],['×','*'],['÷','/'],['余数','%']]),valIn('B','Number')],'Number');
def('day',5,'世界 %1',[fDrop('FLAG',[['是白天','dayTime'],['在下雨','raining'],['是血月','bloodMoon'],['是困难模式','hardMode'],['是专家模式','expertMode']])],'Boolean');
def('readplayer',5,'玩家 %1',[fDrop('KEY',keysFor(attrs.player))],'Number');
def('number',5,'%1',[{type:'field_number',name:'V',value:1}],'Number');
def('expression',5,'条件 %1',[fText('CODE','true')],'Boolean');
def('value',5,'数值 %1',[fText('CODE','1f')],'Number');
def('raw',5,'C# %1',[fText('CODE','// 自定义代码')]);
def('craft',6,'合成台 %1',[fText('STATION','WorkBenches')],'step',{message1:'%1',args1:[bodyIn('MATS','mat')],message2:'产出 %1 个',args2:[fNum('COUNT',1,1)]});
def('material',6,'材料 %1 × %2',[fText('ITEM','DirtBlock'),fNum('COUNT',10,1)],'mat');
def('custommat',6,'材料 ID %1 × %2',[fText('ITEM','Terraria.ID.ItemID.Wood'),fNum('COUNT',1,1)],'mat');
let stdEditor=B.FieldTextInput.prototype.showEditor_;
B.FieldTextInput.prototype.showEditor_=function(...args){let block=this.getSourceBlock();if(block?.type!=='raw')return stdEditor.apply(this,args);let field0=this;modal('C# 源码积木',field('snippet','保留或编辑这段代码',this.getValue(),'area')+btn('确定','check',()=>{field0.setValue($('snippet').value);closeModal()},'wide primary'));$('snippet').className='rawcode'};
function node(type,fields={},inputs={},extra={}){return {type,fields,inputs,...extra}}
function arg(block){return {block}}
function numeric(s){s=String(s).trim();return /^-?\d+(\.\d+)?$/.test(s)&&Number.isSafeInteger(+s)?{shadow:node('number',{V:+s})}:arg(node('value',{CODE:s}))}
function chain(parts){for(let j=parts.length-2;j>=0;j--)parts[j].next=arg(parts[j+1]);return parts[0]}
function boolExpr(s){s=s.trim();if(s.startsWith('!'))return node('not',{}, {ARG:arg(boolExpr(s.slice(1).replace(/^\((.*)\)$/,'$1')))});let a=s.match(/^(?:Terraria\.)?Main\.(dayTime|raining|bloodMoon|hardMode|expertMode)$/);return a?node('day',{FLAG:a[1]}):node('expression',{CODE:s})}
function craft(a='DirtBlock',count=10,tile='WorkBenches',num=1){let id=a.split('.').pop(),v=items.some(x=>x[1]===id);return node('craft',{STATION:tile,COUNT:+num},{MATS:arg(node(v?'material':'custommat',{ITEM:v?id:a,COUNT:+count}))})}
function toGraph(b){let [a,o,v,n]=b.v;
 if(b.k==='set'){let [group,key]=a.split('.'),name=({item:'Item',npc:'NPC',Player:'player'})[group]||group;
 if(a.split('.').length===2&&attrs[name]?.includes(key))return node('num'+name,{KEY:key,OP:o},{VAL:numeric(v)},{data:group});
 if(a.split('.').length===2&&toggles[name]?.includes(key)&&o==='='&&yn.some(x=>x[1]===v))return node('bool'+name,{KEY:key,BOOL:v},{},{data:group});return node('assign',{KEY:a,OP:o,V:v})}
 if(b.k==='buff'&&['player','target'].includes(a))return node('buff',{WHO:a,BUFF:o},{TIME:numeric(v)});
 if(b.k==='say')return node('say',{TEXT:a});
 if(b.k==='recipe'&&station.some(x=>x[1]===v.split('.').pop()))return craft(a,o,v.split('.').pop(),n);
 if(b.inside){let list=graphList(b.inside),ins=b.k==='if'?{COND:arg(boolExpr(a))}:{TIMES:numeric(a)};if(list.length)ins.DO=arg(chain(list));return node(b.k==='if'?'when':'repeat',{},ins)}
 return node('raw',{CODE:b.k==='raw'?a:BL.emit(b)})}
function graphList(bs){let out=[];for(let b of bs){if(b.k==='raw'&&!b.v[0].trim())continue;let piece=toGraph(b);if(b.k==='set'&&b.post?.trim())piece.data=JSON.stringify([b.v[0].split('.')[0],b.post.trim()]);out.push(piece)}return out}
function eventState(i,content=true){let m=methods[i],title=titles[m.name]||m.label.replace(/^＋ /,'').split(' · ')[0],inputs={};if(content&&!m.sig){let array=m.graph||graphList(BL.read(origin,m));if(array.length)inputs.DO=arg(chain(array))}return node('event',{TITLE:title},inputs,{data:String(i),deletable:!!m.sig})}
function blockSet(cat){let list=[];if(cat===0){let used=ws.getTopBlocks().filter(b=>b.type==='event').map(b=>+b.data);list=methods.map((m,i)=>used.includes(i)||m.extra?null:eventState(i)).filter(Boolean)}
 if(cat===1){let n=({ModNPC:'NPC',GlobalNPC:'NPC',ModProjectile:'Projectile',ModPlayer:'player',ModBuff:'player'})[methods[0]?.base]||'Item';list=[node('num'+n,{}, {VAL:numeric(3)}),node('bool'+n),node('assign')];for(let group of ['Item','Projectile','NPC'])if(group!==n)list.push(node('num'+group,{}, {VAL:numeric(1)}),node('bool'+group))}
 if(cat===2)list=[node('numplayer',{OP:'+='},{VAL:numeric(4)}),node('boolplayer'),node('say'),node('buff',{}, {TIME:numeric(300)})];
 if(cat===3)list=[node('when'),node('otherwise'),node('repeat',{}, {TIMES:numeric(3)})];
 if(cat===4)list=[node('not'),node('logic'),node('compare',{}, {A:numeric(0),B:numeric(1)}),node('math',{}, {A:numeric(1),B:numeric(2)})];
 if(cat===5)list=[node('day'),node('readplayer'),node('number'),node('expression'),node('value'),node('raw')];
 if(cat===8)list=[node('vanillaId'),...['Item.shoot','Item.buffType','Item.useStyle','Item.useAmmo','Item.UseSound','Item.createTile','Item.createWall','NPC.aiStyle','Projectile.aiStyle'].map((k,i)=>node('assign',{KEY:k,OP:'=',V:idCode(idClassFor(k),['WoodenArrowFriendly','Ironskin','Swing','Arrow','Item1','WorkBenches','Stone','Slime','Arrow'][i])}))];if(cat===7)list=[node('playSfx',{SOUND:'MenuOpen'}),node('playSfx',{SOUND:'Item1'}),...projectSounds().slice(0,20).map(p=>node('playSfx',{SOUND:p}))];if(cat===6)list=[craft(),node('material'),node('custommat'),node('ingredientType')];if(cat===2)list.push(node('call'),node('changeOne'));if(cat===3)list.push(node('whileLoop'),node('forLoop'),node('eachLoop'),node('returnValue'),node('branch'));if(cat===5)list.unshift(node('local'));return list.map(x=>({kind:'block',...x}))}
