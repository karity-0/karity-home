const invite=location.hash.slice(1)
const guest=/^kr-[a-f0-9]{32}$/.test(invite)
const tab=!!navigator.mediaDevices?.getDisplayMedia
$('tool').innerHTML=`<div class="split broadcast">
<section class="panel stage">
<div class="head"><strong id="live">● ${t('대기 중','Idle')}</strong><span id="count"></span></div>
<div id="clock">00:00:00</div><canvas id="scope" aria-hidden="true"></canvas>
<span class="hint">${t('오디오 전용 · 직접 연결','Audio only · Peer to peer')}</span></section>
<section class="panel setup">
<h2>${guest?t('초대받은 방','Room invitation'):t('방 열기','Host a room')}</h2>
${guest?'<audio id="player" controls playsinline></audio>':`
<label for="source" class="hint">${t('공유할 소리','Audio source')}</label>
<select id="source">
${tab?'<option value="tab">'+t('브라우저 탭 또는 시스템 소리','Tab or system audio')+'</option>':''}
<option value="mic">${t('마이크','Microphone')}</option>
<option value="file">${t('내 기기의 오디오 파일','Local audio file')}</option><option value="test">${t('무음 연결 테스트','Silent connection test')}</option></select>
<input id="song" type="file" accept="audio/*" hidden>
<audio id="track" controls hidden></audio>
<p class="hint" id="tip"></p>
<label for="link" class="hint" hidden id="shareLabel">${t('초대 링크 · 신뢰하는 사람에게만 보내세요','Invite link · Share only with people you trust')}</label>
<input readonly id="link" hidden><button id="copy" hidden>${t('초대 링크 복사','Copy invite link')}</button>`}
<div class="actions"><button id="start" class="primary">${guest?t('참여하고 듣기','Join & listen'):t('송출 시작','Start sharing')}</button>
<button id="stop" class="stop" hidden>${guest?t('나가기','Leave'):t('송출 중단','Stop sharing')}</button></div>
<p class="hint">${t('시작하면 PeerJS Cloud와 Cloudflare STUN에 연결 정보와 IP가 전달돼요. 상대에게도 IP가 보일 수 있어요. 오디오는 참여 기기끼리 직접 주고받아요.','Starting shares connection metadata and IP with PeerJS Cloud and Cloudflare STUN. Peers may also see your IP. Audio goes directly between devices.')}</p>
${guest?'<a href="/audioroom/" class="hint">'+t('내 방 열기 →','Host a room →')+'</a>':''}</section></div>`
$('help').textContent=t('방장은 소리를 선택하고 송출을 시작한 뒤 링크를 보내세요. 청취자는 링크에서 참여 버튼을 누르면 돼요. 링크를 가진 누구나 정원 내에서 들을 수 있어요. 송출을 중단하면 링크도 만료돼요.\n웹 전용 방은 최대 4명까지 청취할 수 있고, 청취자 수만큼 방장의 업로드도 늘어요. 탭을 열어 두세요. 모바일 백그라운드 재생과 일부 네트워크의 연결은 제한될 수 있어요. 중계 서버, 데스크톱 방과의 연동, 채팅, 정밀 동기화는 지원하지 않아요.','Choose a source, start sharing and send the link. Listeners tap Join. Anyone with the link can listen until the room closes or fills up.\nUp to four listeners per web room. Each adds upload load. Keep this tab open. Some networks and mobile background playback may not work. No TURN relay, desktop integration, chat or precise synchronization.')
let peer,stream,ctx,analyser,frame,startAt,timeout,url,session=0,shared
const calls=new Map()
const available=window.Peer&&window.RTCPeerConnection&&window.AudioContext
if(!guest){
 $('source').onchange=()=>{
  const s=$('source').value
  $('song').hidden=s!=='file'
  $('tip').textContent=s==='test'?t('마이크와 화면을 사용하지 않고 무음 스트림만 전송해요.','Send a silent stream without using your microphone or screen.'):s==='file'?t('재생 권한이 있는 파일을 선택하세요. 내 기기에서도 재생돼요.','Choose audio you have permission to share. It plays locally too.'):s==='mic'?t('마이크 권한이 필요해요. 주변 소리도 들릴 수 있어요.','Requires microphone access. Background sound may be audible.'):t('Chrome 또는 Edge에서 탭을 고르고 오디오 공유를 켜세요. 화면 영상은 전송하지 않아요.','In Chrome or Edge, choose a tab and turn on Share audio. Video is never sent.')
 }
 $('source').onchange()
 $('copy').onclick=()=>copyText($('link').value,$('link'))
}
function paint(){
 const canvas=$('scope'),w=canvas.width=720,h=canvas.height=180,c=canvas.getContext('2d')
 const freq=new Uint8Array(128)
 const g=c.createLinearGradient(0,0,w,0)
 g.addColorStop(0,'#8066ff');g.addColorStop(.5,'#e5b6ff');g.addColorStop(1,'#9268fc')
 c.fillStyle=g
 function draw(){
  c.clearRect(0,0,w,h)
  if(analyser)analyser.getByteFrequencyData(freq)
  for(let i=0;i<90;i++){
   const bar=analyser?Math.max(4,freq[i]*.64):5+Math.pow(Math.sin(i*.16),2)*Math.sin(i*.035)*54
   c.fillRect(i*8,90-bar/2,5,bar)
  }
  if(analyser)frame=requestAnimationFrame(draw)
 }
 draw()
}
function monitor(s){
 const input=ctx.createMediaStreamSource(s)
 analyser=ctx.createAnalyser();analyser.fftSize=256;input.connect(analyser);paint()
 startAt=Date.now();$('live').className='on';$('live').textContent=guest?t('● 수신 중','● Receiving'):t('● 송출 중','● Live')
}
setInterval(()=>{if(startAt)$('clock').textContent=new Date(Date.now()-startAt).toISOString().slice(11,19)},1000)
function count(){if(!guest)$('count').textContent=t('청취자 '+calls.size+' / 4',calls.size+' / 4 listeners')}
function busy(b){
 $('start').hidden=b;$('stop').hidden=!b;$('language').disabled=b
 if(!guest){$('source').disabled=b;$('song').disabled=b}
}
function end(message='',error=false){
 session++;clearTimeout(timeout);cancelAnimationFrame(frame);startAt=null;analyser=null
 for(const call of calls.values())call.close()
 calls.clear();peer?.destroy();peer=null
 for(const s of [stream,shared])s?.getTracks().forEach(tr=>tr.stop())
 stream=shared=null;ctx?.close().catch(()=>{});ctx=null
 if(guest)$('player').srcObject=null
 else{
  $('link').value='';$('link').hidden=$('copy').hidden=$('shareLabel').hidden=true
  $('track').pause();$('track').removeAttribute('src');$('track').hidden=true
  $('track').replaceWith($('track').cloneNode(false))
  if(url)URL.revokeObjectURL(url);url=null
 }
 $('live').className='';$('live').textContent=t('● 대기 중','● Idle')
 $('clock').textContent='00:00:00';busy(false);paint();count();statusText(message,error)
}
async function source(sid){
 const choice=$('source').value
 if(choice==='test'){
  const out=ctx.createMediaStreamDestination(),silence=ctx.createConstantSource()
  silence.offset.value=0;silence.connect(out);silence.start()
  return out.stream
 }
 if(choice==='file'){
  const file=$('song').files[0]
  if(!file)throw Error(t('오디오 파일을 선택하세요.','Choose an audio file.'))
  const player=$('track')
  player.hidden=false;player.src=url=URL.createObjectURL(file)
  const out=ctx.createMediaStreamDestination(),input=ctx.createMediaElementSource(player)
  input.connect(out);input.connect(ctx.destination)
  await player.play();return out.stream
 }
 const cap=choice==='mic'?await navigator.mediaDevices.getUserMedia({audio:true}):await navigator.mediaDevices.getDisplayMedia({video:true,audio:true})
 if(session!==sid){cap.getTracks().forEach(x=>x.stop());return}
 shared=cap
 if(!cap.getAudioTracks().length)throw Error(t('소리가 없어요. 공유 창에서 오디오 공유를 켜세요.','No audio. Enable Share audio in the capture dialog.'))
 for(const tr of cap.getTracks())tr.onended=()=>{if(session===sid)end(t('공유가 종료됐어요.','Sharing ended.'))}
 return new MediaStream(cap.getAudioTracks())
}
const connectionError=t('직접 연결에 실패했어요. 방이 열려 있는지 확인하고 다른 네트워크에서도 시도해 보세요.','Could not connect. Check the room is open or try another network.')
async function start(){
 const sid=++session
 busy(true);statusText(t('연결 준비 중…','Connecting…'))
 try{
  ctx=new AudioContext();ctx.resume().catch(()=>{})
  if(!guest){
   const s=await source(sid)
   if(session!==sid){s?.getTracks().forEach(tr=>tr.stop());return}
   stream=s
  }
  const id='kr-'+Array.from(crypto.getRandomValues(new Uint8Array(16)),n=>n.toString(16).padStart(2,'0')).join('')
  const local=peer=new Peer(id,{secure:true,config:{iceServers:[{urls:'stun:stun.cloudflare.com:3478'}]}})
  const active=()=>session===sid
  const fail=()=>{if(active())end(connectionError,true)}
  timeout=setTimeout(fail,25000)
  local.on('error',err=>{
   if(!active())return
   if(!guest&&['peer-unavailable','webrtc'].includes(err.type)){statusText(connectionError,true);return}
   fail()
  })
  local.on('disconnected',fail)
  local.on('open',()=>{
   if(!active())return
   if(guest){
    const ch=local.connect(invite,{reliable:true})
    ch.on('data',v=>{if(active()&&v==='full')end(t('방이 가득 찼어요.','Room full.'),true)})
    ch.on('close',fail);ch.on('error',fail)
   }else{
    clearTimeout(timeout);monitor(stream)
    $('link').value=location.origin+'/audioroom/#'+id
    $('link').hidden=$('copy').hidden=$('shareLabel').hidden=false
    statusText(t('초대 링크를 보낼 수 있어요.','Ready to invite listeners.'))
   }
  })
  local.on('connection',ch=>{
   if(guest||!active()){ch.close();return}
   ch.on('open',()=>{
    if(!active())return
    if(calls.size>=4||calls.has(ch.peer)){ch.send('full');setTimeout(()=>ch.close(),800);return}
    const call=local.call(ch.peer,stream)
    if(!call){ch.close();return}
    calls.set(ch.peer,call);count()
    const drop=()=>{if(!active()||calls.get(ch.peer)!==call)return;calls.delete(ch.peer);call.close();ch.close();count()}
    ch.on('close',drop);ch.on('error',drop);call.on('close',drop);call.on('error',drop)
   })
  })
  local.on('call',call=>{
   if(!guest||call.peer!==invite||!active()||calls.size){call.close();return}
   calls.set(invite,call)
   call.on('stream',s=>{
    if(!active()||stream)return
    clearTimeout(timeout);stream=s;monitor(s)
    $('player').srcObject=s
    statusText(t('연결됐어요.','Connected.'))
    $('player').play().catch(()=>{if(active())statusText(t('재생 버튼을 눌러 주세요.','Tap play to listen.'))})
   })
   call.on('close',fail);call.on('error',fail);call.answer()
  })
 }catch(e){if(sid===session)end(e.name==='NotAllowedError'?t('공유 권한이 필요해요.','Sharing permission required.'):e.message,true)}
}
$('start').onclick=start;$('stop').onclick=()=>end()
window.addEventListener('pagehide',()=>end())
paint();count()
window.addEventListener('hashchange',()=>{end();location.reload()})
if(!available||(invite&&!guest)){
 $('start').disabled=true
 statusText(!available?t('WebRTC를 지원하는 브라우저에서 열어 주세요.','Open in a WebRTC browser.'):t('초대 주소가 올바르지 않아요.','Invalid invitation.'),true)
}
