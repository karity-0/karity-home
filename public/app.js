const projects=[
['AudioRoom','AudioRoom','Audio','탭과 마이크, 오디오 파일의 소리를 친구와 공유해요.','Share a tab, microphone or audio file in real time.','Windows에서 방을 열고 링크나 QR 코드로 초대하세요. 친구는 브라우저에서 음악을 듣고 채팅할 수 있어요. 서로 다른 네트워크에서는 외부 중계 서버가 필요해요.','Open a room on Windows and share a link or QR code. Friends can listen and chat in a browser. A relay is required across networks.','studio.png'],
['luare','luaRE','Lua','Lua 코드의 함수와 조건 분기를 한눈에 살펴봐요.','Explore functions and branches in Lua code.','소스 코드와 실행 기록을 나란히 놓고 비교하는 데스크톱 분석 도구예요. 실행 중에 남은 기록을 바탕으로 코드 흐름을 따라갈 수 있어요.','A desktop workbench that puts source code, recorded activity and diagnostics side by side.','luare.png'],
['MafiaMind','MafiaMind','Games','첫 투표 전 채팅만으로 마피아 팀을 추론해요.','Predict the Mafia team from chat before the first vote.','마피아42 한국 서버의 8인 랭크 게임 리플레이를 읽고, 공개 대화를 바탕으로 각 참가자의 팀과 직업별 확률을 보여줘요.','Analyze an eight-player ranked replay from the Korean Mafia42 server to estimate team and role probabilities for each player.'],
['karity-protector','Karity Protector','Security','Windows x64 실행 파일을 위한 보호 도구예요.','A protection tool for Windows x64 executables.','C++20으로 만든 명령행 프로젝트예요. Windows의 64비트 PE32+ 실행 파일을 대상으로 해요.','A C++20 command-line project for working with 64-bit Windows PE32+ executables.'],
['karity-obfuscator','Karity Obfuscator','Lua','브라우저에서 Lua 코드를 압축하고 지역 이름을 바꿔요.','Minify Lua source and rename locals in your browser.','그래픽 편집기와 명령행 인터페이스를 지원해요. Lua 버전과 프로젝트에 맞춰 프리셋을 선택하고 결과를 저장할 수 있어요.','A desktop editor and CLI with selectable protection profiles for different Lua versions and projects.','obfuscator-dark.png'],
['ariadne','Ariadne','Security','두 실행 기록을 비교해 차이가 시작된 지점을 찾아요.','Find where two execution traces begin to diverge.','PE 프로그램의 실행 기록을 오프라인에서 분석해요. 선택한 값이 어디서 왔고 이후 어떤 연산에 쓰였는지 양방향으로 따라가요.','An offline PE trace viewer for exploring where a value came from and how it was used later.'],
['myfi','MyFi','Audio','음악을 들으며 소리를 다듬는 실시간 오디오 플러그인 모음이에요.','A collection of real-time audio effects for listening to music.','VST2 플러그인을 지원하는 환경에서 MyAura, MyStage 등 다양한 효과를 적용해 볼 수 있어요.','Explore effects including MyAura and MyStage in a VST2-compatible host.'],
['jamesdsp-myfi','JamesDSP MyFi','Audio','JamesDSP에서 사용하는 MyFi 음향 효과를 모았어요.','MyFi audio effects for JamesDSP.','JamesDSP용 오디오 처리 파일을 Convolver와 LiveProg 폴더로 나눠 정리했어요.','Browse the Convolver and LiveProg collections for JamesDSP.'],
['karity-discord-bot','Karity Discord Bot','Lua','Discord에서 Lua 파일을 받아 Karity로 처리해요.','Use Karity Obfuscator from Discord.','서버에 직접 설치해 사용하는 Karity Obfuscator 연동 봇이에요. 처리된 파일은 명령을 보낸 사람에게 비공개 응답으로 돌아가요.','A self-hosted Discord integration that returns the processed Lua file in a private response.'],
['mafia-js-patcher','Mafia JS Patcher','Games','마피아42 PC 버전의 JavaScript를 살펴보는 도구예요.','An experimental JavaScript project for the Mafia42 PC client.','마피아42 PC 클라이언트의 JavaScript 파일을 수집하고 수정하는 실험 프로젝트예요.','A developer utility for inspecting and modifying JavaScript files in the PC client.']
]
const palette={Audio:'184,137,255',Lua:'98,176,255',Games:'255,103,135',Security:'78,223,177'}
const get=id=>document.getElementById(id), cards=get('cards'), filters=get('filters'), dialog=document.querySelector('dialog')
let lang=0,group='All',opener
const icon=id=>'<svg aria-hidden="true"><use href="#'+id+'"/></svg>'
function category(cat){return '<span class="cat">'+cat+'</span>'}
// One 8-seat ranked replay, before the first vote. Only seat numbers and probabilities are included.
const scores=[[6,87.2],[7,54.7],[1,52.7],[2,37.1],[5,19.3],[8,18.6],[4,18.2],[3,5.9]]
function prediction(){
 const bars=scores.map(([seat,score])=>
  '<span class="prob"><span>'+(lang?'Seat '+seat:seat+'번')+'</span><span class="track"><span style="width:'+score+'%"></span></span><b>'+score+'%</b></span>'
 ).join('')
 return '<span class="chart"><strong>'+(lang?'Mafia team probability':'마피아 팀 소속 확률')+'</strong><small>'+
  (lang?'Sample match · Before vote 1 · 59 messages':'분석 예시 · 첫 투표 전 · 공개 발언 59건')+'</small>'+bars+'</span>'
}
function details(p,btn){
 const [id,name,cat]=p
 opener=btn
 dialog.style.setProperty('--accent','rgb('+palette[cat]+')')
 get('detail').innerHTML=(id==='MafiaMind' ? prediction() : p[7]?'<img src="'+p[7]+'" alt="'+name+(lang?' screenshot':' 화면')+'">':'')+
 '<div class="copy">'+category(cat)+'<h2 id="title">'+name+'</h2><p>'+p[5+lang]+'</p><a class="repo" href="https://github.com/karity-0/'+id+'">'+icon('git')+(lang?'View on GitHub':'GitHub에서 보기')+icon('arrow')+'</a></div>'
 dialog.showModal();dialog.scrollTop=0
}
dialog.addEventListener('click',e=>{if(e.target===dialog||e.target.closest('.close'))dialog.close()})
dialog.onclose=()=>opener?.focus({preventScroll:true})
function filter(){
 for(const b of filters.children)b.setAttribute('aria-pressed',b.textContent===group)
 const mafia=get('index').querySelector('[data-id=MafiaMind]')
 mafia.classList.toggle('expanded',group==='Games')
 let count=0
 for(const b of cards.querySelectorAll('[data-id]')){
 b.hidden=group!=='All'&&b.dataset.cat!==group
 if(!b.hidden)count++
 }
 get('count').textContent=count
}
for(const label of ['All',...Object.keys(palette)]){
 const b=document.createElement('button');b.textContent=label
 b.onclick=()=>{group=label;filter()}
 filters.append(b)
}
// 대표작: 순서대로 크게 노출. phone은 겹쳐 보여줄 모바일 화면
const featured={AudioRoom:{phone:'mobileTrack.png'},luare:{},'karity-obfuscator':{}}
for(const p of projects){
 const [id,name,cat]=p,big=featured[id],b=document.createElement(big?'a':'button')
 b.className=big?'feature':'row';b.dataset.cat=cat;b.dataset.id=id;
 if(big)b.href='/'+id.toLowerCase()+'/'
 else b.setAttribute('aria-haspopup','dialog')
 b.style.setProperty('--accent','rgb('+palette[cat]+')')
 const title='<span class="title">'+name+icon('arrow')+'</span><span class="desc"></span>'
 b.innerHTML=big
 ?'<span class="info">'+category(cat)+title+'<span class="launch"></span></span><span class="shot"><img class="main" src="'+p[7]+'" alt="">'+(big.phone?'<img class="phone" src="'+big.phone+'" alt="">':'')+'</span>'
 :category(cat)+title+(id==='MafiaMind'?'<span class="results" aria-hidden="true"></span>':'')
 if(!big)b.onclick=()=>details(p,b)
 get(big?'featured':'index').append(b)
}
function translate(){
 document.documentElement.lang=lang?'en':'ko'
 get('language').textContent=lang?'KO':'EN'
 get('language').setAttribute('aria-label',lang?'한국어로 전환':'Switch to English')
 filters.setAttribute('aria-label',lang?'Categories':'프로젝트 분야')
 document.querySelector('.close').setAttribute('aria-label',lang?'Close':'닫기')
 get('tagline').innerHTML=lang?'Tools I build for listening to music,<br>reading code and exploring games.':'음악을 듣고, 코드를 읽고, 게임을 탐구하며<br>직접 만든 도구들을 모았습니다.'
 cards.querySelectorAll(".launch").forEach(el=>el.textContent=lang?"Open web app →":"웹에서 사용하기 →")
 cards.querySelector(".results").innerHTML=prediction()
 for(const p of projects)cards.querySelector('[data-id="'+p[0]+'"] .desc').textContent=p[3+lang]
}
get('language').onclick=()=>{lang=1-lang;translate();try{localStorage.setItem('language',lang)}catch{}}
try{lang=Number(localStorage.getItem('language')==='1')}catch{}
filter();translate()
