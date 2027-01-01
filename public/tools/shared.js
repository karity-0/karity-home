const $=id=>document.getElementById(id)
let en=document.documentElement.lang==='en'
try{en=localStorage.getItem('language')==='1'}catch{}
const t=(ko,eng)=>en?eng:ko
const el=(tag,cls,txt)=>{const n=document.createElement(tag);n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
const page=document.body.dataset.page
const audioPage=page==='audioroom', re=page==='luare'
const title=audioPage?'AudioRoom':re?'luaRE':'Karity Obfuscator'
const sub=audioPage?t('소리를 공유하고, 링크로 함께 들어요.','Share your sound with friends over a link.'):re?t('Lua 소스에서 함수와 분기 흐름을 따라가세요.','Explore functions and control flow in Lua source.'):t('Lua의 지역 이름을 바꾸고 불필요한 공백과 주석을 제거하세요.','Rename local identifiers and remove extra whitespace and comments in Lua.')
document.documentElement.lang=en?'en':'ko'
document.body.innerHTML=`<header><div class="wrap bar"><a class="brand" href="/"><svg viewBox="0 0 32 32"><path fill="currentColor" d="M2 3h8v26H2zm10 13L22 3h10L21 16l11 13H22z"/></svg>karity</a>
<nav><button id="language">${en?'KO':'EN'}</button><a href="/#projects">← Projects</a></nav></div></header>
<main class="wrap"><div class="lead"><small>${audioPage?'AUDIO / WEBRTC':re?'LUA / ANALYSIS':'LUA / WEB EDITION'}</small><h1>${title}<span>.</span></h1><p>${sub}</p></div><div id="tool"></div>
<p id="status" role="status" aria-live="polite"></p>
<details><summary>${t('사용 방법과 제한 사항','How it works & limitations')}</summary><div id="help"></div></details></main>
<footer class="wrap"><a href="https://github.com/karity-0/${audioPage?'AudioRoom':page}">${title} · GitHub ↗</a><a href="/vendor/licenses.txt">Licenses</a></footer>`
$('language').onclick=()=>{try{localStorage.setItem('language',en?'0':'1');location.reload()}catch{statusText('Storage unavailable',true)}}
function statusText(msg,err=false){$('status').textContent=msg;$('status').classList.toggle('error',err)}
async function copyText(value,field){
 try{await navigator.clipboard.writeText(value);statusText(t('복사했어요.','Copied.'))}catch{field.focus();field.select();statusText(t('선택한 내용을 직접 복사하세요.','Copy the selected text manually.'))}
}
