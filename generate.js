function generate(root,m){
 const f=(b,k)=>b.getFieldValue(k),get=(b,k)=>b.getInputTargetBlock(k);
 function target(a){if(a==='player'){if(m.base==='ModPlayer')return 'Player';if(/\bplayer\b/.test(m.args))return 'player';throw Error('玩家积木请接到「玩家佩戴时」等含玩家的事件中')}
 if(a==='target')check(/\btarget\b/.test(m.args),'目标积木需要击中生物事件');if(a==='Item'&&m.base==='GlobalItem')return 'item';if(a==='NPC'&&m.base==='GlobalNPC')return 'npc';return a}
 function expr(b){check(b,'还有空插槽，请接入条件或数值积木');switch(b.type){case'number':return String(f(b,'V'));case'math':case'compare':case'logic':return `(${expr(get(b,'A'))} ${f(b,'OP')} ${expr(get(b,'B'))})`;case'not':return '!('+expr(get(b,'ARG'))+')';case'day':return 'Terraria.Main.'+f(b,'FLAG');case'readplayer':return target('player')+'.'+f(b,'KEY');case'vanillaId':case'value':case'expression':return f(b,'CODE');default:throw Error('请检查运算积木')}}
 function stack(first,depth=0){let out='',pad='    '.repeat(depth+2);for(let b=first;b;b=b.getNextBlock()){
 let t=b.type,line='',data=b.data,comment='',prefix='';if(data?.startsWith('['))[data,comment,prefix='']=JSON.parse(data);if(prefix)out+=pad+prefix;
 if(/^(num|bool)(Item|NPC|Projectile|player)$/.test(t)){let obj=data||target(t.replace(/^(num|bool)/,''));line=obj+'.'+f(b,'KEY')+' '+(t.startsWith('num')?f(b,'OP')+' '+expr(get(b,'VAL')):'= '+f(b,'BOOL'))+';'}
 else if(t==='playSfx')line=soundCode(f(b,'SOUND'));
  else if(t==='apiCall')line=apiCode(JSON.parse(f(b,'CFG')),m);
  else if(t==='call')line=f(b,'FN')+'('+f(b,'ARGS')+');';
  else if(t==='local')line=f(b,'KIND')+' '+f(b,'NAME')+' = '+f(b,'EXPR')+';';
  else if(t==='returnValue')line='return '+f(b,'V')+';';
  else if(t==='branch')line=f(b,'KIND')+';';
  else if(t==='exprBody')line=f(b,'V');
  else if(t==='changeOne')line=f(b,'KEY')+f(b,'OP')+';';
  else if(['whileLoop','forLoop','eachLoop'].includes(t)){let h=t==='whileLoop'?'while ('+expr(get(b,'COND'))+')':(t==='forLoop'?'for':'foreach')+' ('+f(b,'HEAD')+')';line=h+'\n'+pad+'{\n'+stack(get(b,'DO'),depth+1)+pad+'}'}
  else if(t==='assign')line=f(b,'KEY')+' '+f(b,'OP')+' '+f(b,'V')+';';
 else if(t==='buff')line=target(f(b,'WHO'))+'.AddBuff('+f(b,'BUFF')+', '+expr(get(b,'TIME'))+');';
 else if(t==='say')line='Terraria.Main.NewText('+JSON.stringify(f(b,'TEXT'))+');';
 else if(t==='craft'){
 check(m.name==='AddRecipes'&&m.base==='ModItem','合成台请放到物品的「注册合成配方」中');line='CreateRecipe('+f(b,'COUNT')+')';let mat=get(b,'MATS');check(mat,'合成台中还没有材料');for(;mat;mat=mat.getNextBlock())line+=mat.type==='ingredientType'?'.AddIngredient<'+f(mat,'ITEM')+'>('+f(mat,'COUNT')+')':'.AddIngredient('+(mat.type==='material'?'Terraria.ID.ItemID.':'')+f(mat,'ITEM')+', '+f(mat,'COUNT')+')';if(f(b,'STATION')!=='none')line+='.AddTile(Terraria.ID.TileID.'+f(b,'STATION')+')';line+='.Register();'}
 else if(t==='raw'){let code=f(b,'CODE');out+=code+(code.endsWith('\n')?'':'\n');continue}
 else if(['when','otherwise','repeat'].includes(t)){let loop=t==='repeat',cond=expr(get(b,loop?'TIMES':'COND')),i='blIndex'+depth;let stmt=loop?`for (int ${i} = 0; ${i} < (${cond}); ${i}++)`:`if (${cond})`;line=`// BL:${loop?'loop':t==='otherwise'?'else':'if'} ${cond}\n${pad}${stmt}\n${pad}{\n${stack(get(b,'DO'),depth+1)}${pad}}`;if(t==='otherwise')line+=`\n${pad}else\n${pad}{\n${stack(get(b,'ELSE'),depth+1)}${pad}}`;line+='\n'+pad+'// BL:end'}
 else throw Error('请检查积木连接');out+=pad+line+(comment?' '+comment:'')+'\n'}return out}
 return stack(get(root,'DO'))
}
function fingerprint(b){return JSON.stringify(B.serialization.blocks.save(b,{saveIds:false,addCoordinates:false}), (k,v)=>['id','x','y','collapsed','deletable'].includes(k)?undefined:v)}
function assemble(){let changes=[],indices=new Set(),roots=ws.getTopBlocks(false);for(let root of roots){if(root.type!=='event')continue;let index=Number(root.data),m=methods[index];check(m,'事件来源不存在，请重新打开');check(!indices.has(index),'同一事件不能出现两次，请合并或删除重复事件');indices.add(index);if(baseline[index]===fingerprint(root))continue;
 let src=generate(root,m);if(m.expr)check(root.getChildren(false).length===1&&['raw','exprBody'].includes(root.getInputTargetBlock('DO')?.type)&&!root.getInputTargetBlock('DO').getNextBlock(),'表达式方法请只保留一块源码积木');
 let code=m.sig?`\n    public override ${m.ret||'void'} ${m.sig}\n    {\n${src}    }\n`:m.expr||m.raw?src.trimEnd():'\n'+src.replace(/^\s*\n/,'').trimEnd()+'\n    ';changes.push({...m,code})}
 for(let i of originalRoots)check(indices.has(i),'原有事件不能删除，请撤销，或直接修改源码');let result=origin;for(let c of changes.sort((a,b)=>b.start-a.start))result=result.slice(0,c.start)+c.code+result.slice(c.stop);return result}
function graphId(){return 'canvas:'+P.key+':'+path}
function snapshot(){let graph=B.serialization.workspaces.save(ws);return {src:draft,origin,graph,baseline,originalRoots,scale:ws.scale,scroll:[ws.scrollX,ws.scrollY]}}
function syncDraft(){if(ws){B.hideChaff();draft=assemble();loadedGraph=snapshot()}}
async function saveHere(next){syncDraft();let key=graphId(),info=loadedGraph;if(path==='manifest.json')manifest({'manifest.json':enc(draft)});await task('正在保存…',async()=>{let copy=Object.assign(Object.create(null),F,{[path]:enc(draft)});await commit(copy);let store=db.transaction('zip','readwrite').objectStore('zip');await req(info&&info.src===draft?store.put(info,key):store.delete(key));changed=false;statusLine();if(next)await next();else toast('已保存')})}
function statusLine(){if($('changed'))$('changed').textContent=changed?'待保存':'已保存';if(ws&&$('count')){let loose=ws.getTopBlocks().filter(x=>x.type!=='event').length;$('count').textContent=ws.getAllBlocks(false).filter(x=>!x.isShadow()).length+' 块'+(loose?' · '+loose+' 组未接':'')}}
function leave(next=()=>work(savedScroll)){if(!changed&&draft===dec(F[path]))return next();modal('保存本次修改？',`<p>${esc(path)}</p>`+btn('保存并继续','save',()=>saveHere(()=>{closeModal();return next()}),'primary wide')+btn('放弃修改','',()=>{closeModal();return next()},'wide red'))}
function clearBoard(){ready=false;if(ws){let old=ws;ws=null;B.hideChaff();old.dispose()}document.body.classList.remove('focusEdit')}
