let parser=null;
const syntaxReady=(async()=>{try{await TreeSitter.init();let lang=await TreeSitter.Language.load('csharp.wasm');parser=new TreeSitter();parser.setLanguage(lang)}catch(err){console.error(err);toast('高级解析暂不可用，已切换基础解析')}})();
def('call',2,'调用 %1 参数 %2',[fText('FN','Terraria.Main.NewText'),fText('ARGS','"你好"')]);
def('local',5,'声明 %1 %2 为 %3',[fText('KIND','int'),fText('NAME','total'),fText('EXPR','0')]);
def('returnValue',3,'返回 %1',[fText('V','')]);
def('branch',3,'%1',[fDrop('KIND',[['跳出循环','break'],['继续循环','continue']])]);
def('changeOne',2,'%1 %2',[fText('KEY','i'),fDrop('OP',[['自增','++'],['自减','--']])]);
def('whileLoop',3,'当 %1 时循环',[valIn('COND','Boolean')],'step',{message1:'%1',args1:[bodyIn('DO','step')]});
def('forLoop',3,'计数循环 %1',[fText('HEAD','int i = 0; i < 10; i++')],'step',{message1:'%1',args1:[bodyIn('DO','step')]});
def('eachLoop',3,'遍历 %1',[fText('HEAD','var x in items')],'step',{message1:'%1',args1:[bodyIn('DO','step')]});
def('ingredientType',6,'模组材料 %1 × %2',[fText('ITEM','ExampleItem'),fNum('COUNT',1,1)],'mat');
def('exprBody',5,'表达式 %1',[fText('V','true')]);
const nodeAt=(n,k)=>n.childForFieldName(k);
function fromCs(src){let old=BL.parse(src);if(!parser)return old;let t=parser.parse(src);try{let rows=[],used=new Set();for(let method of t.rootNode.descendantsOfType('method_declaration')){let body=nodeAt(method,'body'),name=nodeAt(method,'name')?.text;if(!body||!name)continue;let expr=body.type==='arrow_expression_clause';if(!expr&&body.type!=='block')continue;let start=body.startIndex+(expr?2:1),stop=body.endIndex-(expr?0:1);if(start>=src.length||stop<start||rows.some(m=>m.stop>start))continue;let prior=old.find(m=>!m.sig&&m.start===start&&m.name===name);let m={...prior,name,label:prior?.label||name,args:nodeAt(method,'parameters')?.text||'',start,stop,expr};try{m.graph=expr?[node('exprBody',{V:src.slice(start,stop).trim()})]:body.hasError()?[node('raw',{CODE:src.slice(start,stop)})]:readBody(body)}catch(err){console.warn('保留代码',name,err.message);m.graph=[node('raw',{CODE:src.slice(start,stop)})]}rows.push(m);used.add(name)}
 if(!rows.length)return old;return [...rows,...old.filter(m=>m.sig&&!rows.some(v=>v.name===m.name&&v.base===m.base&&v.start<m.start&&v.stop>m.start))]
 }finally{t.delete()}}
function csCondition(n){let s=n.text;if(n.type==='parenthesized_expression'&&n.namedChildCount===1)return csCondition(n.namedChild(0));if(n.type==='prefix_unary_expression'&&s.startsWith('!'))return node('not',{}, {ARG:arg(csCondition(n.namedChild(0)))});
 if(n.type==='binary_expression'){let a=nodeAt(n,'left'),b=nodeAt(n,'right'),op=s.slice(a.endIndex-n.startIndex,b.startIndex-n.startIndex).trim();if(['&&','||'].includes(op))return node('logic',{OP:op},{A:arg(csCondition(a)),B:arg(csCondition(b))});if(['<','>','<=','>=','==','!='].includes(op))return node('compare',{OP:op},{A:csNumeric(a),B:csNumeric(b)})}
 return boolExpr(s)}
function csNumeric(n){if(n.type==='binary_expression'){let a=nodeAt(n,'left'),b=nodeAt(n,'right'),op=n.text.slice(a.endIndex-n.startIndex,b.startIndex-n.startIndex).trim();if(['+','-','*','/','%'].includes(op))return arg(node('math',{OP:op},{A:csNumeric(a),B:csNumeric(b)}))}return numeric(n.text)}
function recipeNode(s){let a=s.trim().match(/^CreateRecipe\(\s*(\d*)\s*\)([\s\S]*?)\.Register\(\s*\);$/);if(!a)return;let rest=a[2].trim(),tile='none',mats=[];while(rest){let b=rest.match(/^\.AddIngredient(?:<([\w.]+)>)?\(\s*([\w.]*)\s*(?:,\s*(\d+)\s*)?\)/);if(b){let id=b[2],amt=+(b[3]||1);if(b[1]){if(id&&!/^\d+$/.test(id))return;mats.push(node('ingredientType',{ITEM:b[1],COUNT:+id||1}))}else{let i=id.split('.').pop();if(!id)return;mats.push(/^(?:Terraria\.(?:ID\.)?)?ItemID\./.test(id)&&idKeys.ItemID.has(i)?node('material',{ITEM:i,COUNT:amt}):node('custommat',{ITEM:id,COUNT:amt}))}rest=rest.slice(b[0].length).trim();continue}let v=rest.match(/^\.AddTile\(\s*(?:Terraria\.(?:ID\.)?)?TileID\.(\w+)\s*\)/);if(!v||tile!=='none'||!idKeys.TileID.has(v[1]))return;tile=v[1];rest=rest.slice(v[0].length).trim()}
 if(mats.length)return node('craft',{STATION:tile,COUNT:+a[1]||1},{MATS:arg(chain(mats))})}
function nest(n){let list=n.type==='block'?readBody(n):[statement(n)];return list.length?arg(chain(list)):undefined}
function statement(n){let s=n.text,t=n.type;
 if(t==='expression_statement'){
 let x=n.namedChild(0);if(x?.type==='assignment_expression'){let l=nodeAt(x,'left'),r=nodeAt(x,'right'),op=x.text.slice(l.endIndex-x.startIndex,r.startIndex-x.startIndex).trim();if(ops.some(k=>k[1]===op)){let a=toGraph({k:'set',v:[l.text,op,r.text]});if(a.type.startsWith('num'))a.inputs.VAL=csNumeric(r);return a}}
 if(x?.type==='invocation_expression'){
 let sound=readSound(x);if(sound)return sound;let craft=recipeNode(s);if(craft)return craft;
 let fn=nodeAt(x,'function')?.text,args=nodeAt(x,'arguments')?.text.slice(1,-1);if(fn&&args!==undefined){let buff=fn.match(/^(player|target)\.AddBuff$/),pair=nodeAt(x,'arguments').namedChildren;if(buff&&pair.length===2)return node('buff',{WHO:buff[1],BUFF:pair[0].text},{TIME:numeric(pair[1].text)});if(/^(Terraria\.)?Main\.NewText$/.test(fn)&&/^".*"$/.test(args))try{return node('say',{TEXT:JSON.parse(args)})}catch(e){}return node('call',{FN:fn,ARGS:args})}}
 let inc=s.match(/^([\w.]+)(\+\+|--);$/);if(inc)return node('changeOne',{KEY:inc[1],OP:inc[2]})}
 if(t==='local_declaration_statement'&&n.namedChild(0)?.type==='variable_declaration'&&n.namedChild(0).namedChildCount===2){let a=s.match(/^([\w.<>?,\[\] ]+?)\s+(\w+)\s*=\s*([\s\S]+);$/);if(a)return node('local',{KIND:a[1],NAME:a[2],EXPR:a[3]})}
 if(t==='return_statement')return node('returnValue',{V:s.slice(6,-1).trim()});if(t==='break_statement'||t==='continue_statement')return node('branch',{KIND:s.slice(0,-1)});
 if(t==='if_statement'||t==='while_statement'){let cond=nodeAt(n,'condition'),body=nodeAt(n,'consequence')||nodeAt(n,'body'),alt=nodeAt(n,'alternative');if(cond&&body){let inputs={COND:arg(csCondition(cond))},x=nest(body);if(x)inputs.DO=x;if(alt){x=nest(alt);if(x)inputs.ELSE=x}return node(t==='while_statement'?'whileLoop':alt?'otherwise':'when',{},inputs)}}
 if(['for_statement','for_each_statement','foreach_statement'].includes(t)){let body=nodeAt(n,'body');if(body){let header=s.slice(0,body.startIndex-n.startIndex),text=header.slice(header.indexOf('(')+1,header.lastIndexOf(')')),x=nest(body),ins=x?{DO:x}:{};let fast=text.match(/^int (blIndex\d+) = 0; \1 < \((.+)\); \1\+\+$/);if(fast&&!body.text.includes(fast[1]))return node('repeat',{}, {...ins,TIMES:numeric(fast[2])});return node(t==='for_statement'?'forLoop':'eachLoop',{HEAD:text},ins)}}
 return node('raw',{CODE:s})}
function readBody(n){let list=[],trivia='';for(let child of n.namedChildren){if(child.type==='comment'){if(!/^\/\/ BL:(if |loop |else |end)/.test(child.text))trivia+=child.text+'\n';continue}let part=statement(child);if(trivia){part.data=JSON.stringify([part.data||'', '',trivia]);trivia=''}list.push(part)}if(trivia&&list.length){let b=list.at(-1),a=b.data?.startsWith('[')?JSON.parse(b.data):[b.data||'',''];a[1]=trivia.trim();b.data=JSON.stringify(a)}else if(trivia)list.push(node('raw',{CODE:trivia}));return list}
