importScripts('/vendor/luaparse.js')
function visit(n,fn,depth=0){
 if(!n||typeof n!=='object')return
 if(Array.isArray(n)){for(const item of n)visit(item,fn,depth);return}
 if(!n.type)return
 const branch=fn(n,depth)
 for(const key in n)if(!['loc','range','globals','comments'].includes(key))visit(n[key],fn,depth+(branch?1:0))
}
function analyze(ast,src){
 const rows=[]
 let funcs=0,branches=0
 visit(ast,(n,d)=>{
  const kind=n.type
  if(kind==='FunctionDeclaration')funcs++
  if(['IfClause','ElseifClause','WhileStatement','RepeatStatement','ForNumericStatement','ForGenericStatement'].includes(kind))branches++
  if(kind==='IfStatement'||kind==='Chunk')return
  if(!/Statement$|Clause$|Declaration$/.test(kind))return
  const [start,end]=n.range
  const line=src.slice(start,Math.min(end,start+130)).split(/\r?\n/)[0]
  rows.push({d:Math.min(12,d),line:n.loc.start.line,start,end,label:line.slice(0,86)+(line.length>86?'…':'')})
  return true
 })
 return {rows:rows.slice(0,700),total:rows.length,funcs,branches}
}
// Preserve token spellings, including all raw strings and numerals, and never rename fields or globals.
function compact(ast,src,opts,rename){
 const used=new Set(['self','_ENV','arg']),names=new Map(),offsets=new Map()
 visit(ast,n=>{if(n.type==='Identifier')used.add(n.name)})
 let next=0
 if(rename)visit(ast,n=>{
  if(n.type!=='Identifier'||!n.isLocal||['self','_ENV','arg'].includes(n.name))return
  if(!names.has(n.name)){
   let key
   do{key='_'+(next++).toString(36)}while(used.has(key))
   names.set(n.name,key)
  }
  offsets.set(n.range[0],names.get(n.name))
 })
 luaparse.parse(src,{...opts,wait:true})
 let output='',prev='',prevType=0
 for(;;){
  const token=luaparse.lex()
  if(token.type===luaparse.tokenTypes.EOF)break
  const [start,end]=token.range
  const raw=offsets.get(start)||src.slice(start,end)
  const word=type=>![0,2,32,256].includes(type)
  if((word(token.type)&&word(prevType))||(prevType===16&&raw.startsWith('.'))||
   (prev.endsWith('.')&&(token.type===16||raw.startsWith('.')))||
   (prev==='['&&/^[=[\]]/.test(raw))||(/[-=:<>~\/]$/.test(prev)&&/^[-=:<>~\/]/.test(raw)))output+=' '
  output+=raw;prev=raw;prevType=token.type
 }
 const again=luaparse.parse(output,opts)
 // Check every structural node and literal against the original before exporting.
 const fingerprint=(tree,changes)=>JSON.stringify(tree,(k,v)=>{
  if(['loc','range','globals','comments'].includes(k))return undefined
  if(k==='name')return v
  if(changes&&v?.type==='Identifier'&&offsets.has(v.range[0]))return {...v,name:offsets.get(v.range[0])}
  return v
 })
 if(fingerprint(ast,true)!==fingerprint(again,false))throw Error('AST mismatch')
 return {output,count:names.size}
}
self.onmessage=({data})=>{
 const {src,version,mode,rename}=data
 try{
  const opts={luaVersion:version,ranges:true,locations:true,scope:true,comments:false}
  const ast=luaparse.parse(src,opts)
  postMessage(mode==='luare'?analyze(ast,src):compact(ast,src,opts,rename))
 }catch(e){postMessage({error:e.message,line:e.line})}
}
