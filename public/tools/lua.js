$('tool').innerHTML=`<div class="split">
<section class="panel"><div class="head"><strong>${t('소스 코드','Source')}</strong><div><button id="example">${t('예제','Example')}</button> <button id="open">${t('파일 열기','Open file')}</button></div></div>
<input id="file" type="file" accept=".lua,.txt" hidden>
<textarea id="input" spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="Lua source" placeholder="${t('Lua 코드를 붙여 넣으세요.','Paste Lua code here.')}"></textarea>
<div class="actions"><select id="version" aria-label="Lua version"><option value="5.1">Lua 5.1</option><option value="5.2">Lua 5.2</option><option selected value="5.3">Lua 5.3</option></select>
${re?'':'<label><input type="checkbox" id="rename" checked>'+t('지역 이름 변경','Rename locals')+'</label>'}
<button class="primary" id="run">${re?t('분석하기','Analyze'):t('변환하기','Transform')}</button></div></section>
<section class="panel"><div class="head"><strong>${re?t('코드 구조','Code structure'):t('변환 결과','Output')}</strong><div>
${re?'<span class="hint">'+t('클릭해서 소스 이동','Click to locate')+'</span>':'<button disabled id="copy">'+t('복사','Copy')+'</button> <button disabled id="save">'+t('저장','Save')+'</button>'}</div></div>
${re?'<div id="tree"></div>':'<textarea id="output" readonly spellcheck="false" aria-label="Output"></textarea>'}
<div class="metrics" id="stats"></div></section></div>`
$('help').textContent=t('파일을 열거나 코드를 입력한 뒤 Lua 버전을 선택하세요. 최대 256 KiB까지 지원해요. 코드는 이 브라우저 안에서만 처리하고 실행하거나 저장하지 않아요. Luau와 Lua 5.4 전용 문법은 지원하지 않아요.','Open a file or enter source, then choose a Lua version. Up to 256 KiB. Processing stays in this browser. Code is never run or saved automatically. Luau and Lua 5.4 extensions are unsupported.')+'\n'+(re?t('정적 구문 분석 결과예요. 각 항목을 누르면 원본 위치로 이동해요. 런타임 추적은 데스크톱 앱에서 지원해요.','Static analysis only. Click a node to select its source. Runtime tracing is available in the desktop app.'):t('웹 버전은 주석과 여백을 정리하고 지역 이름을 짧게 바꿔요. VM 보호와 암호화는 포함하지 않아요. 라이선스 주석도 제거되므로 배포 전에 필요한 고지문을 복원하고 별도로 테스트하세요.','Minifies code and optionally shortens local names. No VM protection or encryption. Restore required license comments and test before shipping.'))
let worker,timeout
const bytes=s=>new TextEncoder().encode(s).length
function clearResult(){
 clearTimeout(timeout);worker?.terminate();worker=null
 if(re)$('tree').replaceChildren()
 else{$('output').value='';$('copy').disabled=$('save').disabled=true}
 $('stats').textContent=t('결과 대기 중','Waiting for input')
 statusText(t('브라우저에서만 처리 · Lua 5.1–5.3 · 최대 256 KiB','Local processing · Lua 5.1–5.3 · 256 KiB limit'))
}
function select(start,end){
 const e=$('input')
 e.focus({preventScroll:true});e.setSelectionRange(start,end)
 e.scrollTop=Math.max(0,(e.value.slice(0,start).split('\n').length-2)*parseFloat(getComputedStyle(e).lineHeight))
 if(innerWidth<821)e.scrollIntoView({block:'center'})
}
function showTree(data){
 const parents=[$('tree')]
 for(const row of data.rows){
  const box=el('div',''),b=el('button','node')
  b.append(el('b','','L'+row.line),document.createTextNode(row.label))
  b.onclick=()=>select(row.start,row.end)
  const sub=el('div','branch');box.append(b,sub);parents[row.d].append(box);parents[row.d+1]=sub
 }
 $('stats').textContent=t('함수 '+data.funcs+' · 분기/반복 '+data.branches+' · 항목 '+data.total,data.funcs+' functions · '+data.branches+' branches/loops · '+data.total+' nodes')
 if(data.total>700)statusText(t('처음 700개 항목만 표시해요.','Showing the first 700 items.'))
}
function run(){
 clearResult()
 const src=$('input').value
 if(!src.trim()||bytes(src)>262144)return statusText(t('비어 있지 않은 256 KiB 이하 코드를 넣어 주세요.','Enter nonempty source up to 256 KiB.'),true)
 const w=worker=new Worker('/tools/lua-worker.js')
 $('stats').textContent=t('처리 중…','Processing…')
 const fail=()=>{clearResult();statusText(t('처리 한도를 초과했거나 분석기를 로드할 수 없어요.','Processing limit exceeded or parser failed to load.'),true)}
 timeout=setTimeout(fail,6000);w.onerror=fail
 w.onmessage=({data})=>{
  if(w!==worker)return
  clearTimeout(timeout);w.terminate();worker=null
  if(data.error){
   $('stats').textContent=t('처리 실패','Failed')
   statusText(data.error==='AST mismatch'?t('변환 전후 구조가 달라 결과를 보류했어요.','Structure changed. Output withheld.'):data.error,true)
   if(data.line){const start=src.split('\n').slice(0,data.line-1).join('\n').length+(data.line>1?1:0);select(start,src.indexOf('\n',start)<0?src.length:src.indexOf('\n',start))}
   return
  }
  if(re)return showTree(data)
  $('output').value=data.output;$('save').disabled=$('copy').disabled=!data.output
  $('stats').textContent=bytes(src)+' B → '+bytes(data.output)+' B · '+t('이름 '+data.count+'개 변경',data.count+' names changed')
 }
 w.postMessage({src,mode:page,version:$('version').value,rename:$('rename')?.checked})
}
$('input').oninput=clearResult;$('version').onchange=clearResult
$('run').onclick=run
$('open').onclick=()=>$('file').click()
$('file').onchange=async()=>{
 const file=$('file').files[0];if(!file)return
 $('file').value=''
 if(file.size>262144)return statusText(t('파일 용량 제한은 256 KiB예요.','File limit is 256 KiB.'),true)
 $('input').value=await file.text();run()
}
if(!re){
 $('rename').onchange=clearResult
 $('copy').onclick=()=>copyText($('output').value,$('output'))
 $('save').onclick=()=>{
  const a=el('a','');a.href=URL.createObjectURL(new Blob([$('output').value],{type:'text/plain'}));a.download='karity.min.lua';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
 }
}
const sample=`-- Audio levels
local function classify(level)
    if level >= 0.9 then
        return "high"
    elseif level > 0.4 then
        return "medium"
    else
        return "low"
    end
end

local levels = {0.24, 0.68, 0.92}
for index, level in ipairs(levels) do
    print(index, classify(level))
end`
$('example').onclick=()=>{
 if($('input').value&&$('input').value!==sample&&!confirm(t('입력 내용을 예제로 바꿀까요?','Replace your input with the example?')))return
 $('input').value=sample;run()
}
$('example').click()
const changeLanguage=$('language').onclick
$('language').onclick=()=>{
 if($('input').value===sample||!$('input').value||confirm(t('언어를 바꾸면 입력한 코드가 지워져요. 계속할까요?','Changing languages clears the editor. Continue?')))changeLanguage()
}
const ref=re?'8e93736c06e469e98a10e277b3bf91c9f57b4022':'65394dc8974a79ec4f2488d9dc1ee4800c21a323'
const revision=el('a','',t('공개 소스 비교 기준 ','Reference commit ')+ref.slice(0,7)+' ↗')
revision.href='https://github.com/karity-0/'+page+'/tree/'+ref
$('help').append('\n\n'+t('브라우저 전용 구현 · 데스크톱 엔진과 결과가 다를 수 있어요. ','Browser implementation. Results may differ from the desktop engine. '),revision)
