const {PI,sin,cos,exp,pow}=Math, tau=2*PI;
function random(seed){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
function stops(g,colors){colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function path(c,points,color,width=1){
 c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.strokeStyle=color;c.lineWidth=width;c.stroke()
}
function circle(c,x,y,r,color,stroke=0){
 c.beginPath();c.arc(x,y,r,0,tau);if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}else{c.fillStyle=color;c.fill()}
}
function field(c,w,h,seed,n){
 const rand=random(seed)
 for(let i=0;i<n;i++){
 const x=rand()*w,y=rand()*h,r=rand()
 circle(c,x,y,.3+r*r*1.4,'rgba(231,219,255,'+(rand()*.47)+')')
 if(i%73===0){path(c,[[x-5,y],[x+5,y]],'#ffffff91');path(c,[[x,y-5],[x,y+5]],'#ffffff91')}
 }
}
function drawWave(){
 const canvas=document.querySelector('#wave'),w=canvas.clientWidth,h=canvas.clientHeight
 const scale=Math.min(2,devicePixelRatio),small=w<=680
 canvas.width=w*scale;canvas.height=h*scale
 const c=canvas.getContext('2d')
 c.scale(scale,scale)
 c.translate(small?-w*.3:w*.25,small?h*.53:0)
 c.scale(w*(small?1.32:.75)/1000,h*(small?.47:1)/500)
 field(c,1000,500,72,600)
 c.globalCompositeOperation='lighter'
 const rand=random(2)
 for(let j=0;j<3;j++){
 const g=stops(c.createLinearGradient(0,0,1000,0),['#100936','#4825bd','#9c60ff','#8665ff','#c196ff','#662df9','#cf91ff'])
 const n=[38,118,54][j]
 for(let i=0;i<n;i++){
 let t=i/(n-1),pts=[]
 for(let x=0;x<=1005;x+=3){
 let f=x/1000, a=exp(-pow((f-.61)*2.3,2))
 let y=j===1?252+a*(139*sin(f*8.8+6.5+t*2.05)+49*sin(f*14+t*.9-3)+32*cos(f*4+4*t))+100*(t-.5)
 :j===0?250+60*sin(f*10+2*t)+110*sin(f*6.6+1.3*t)+t*46
 :272+102*sin(f*9-1+t*1.3)+47*sin(f*13+t*3)+80*(t-.5)
 pts.push([x,y])
 if(rand()<.043){c.globalAlpha=rand()*.7;circle(c,x,y+(rand()-.5)*rand()*130,rand()*1.55,'#a377ff')}
 }
 c.globalAlpha=(j===1?.44:.2)*(.32+.68*pow(cos(t*PI),2))
 path(c,pts,g,j===1?1.05:.8)
 if(i%5===0){c.globalAlpha=.038;path(c,pts,g,14)}
 }
 }
 c.globalAlpha=1;c.globalCompositeOperation='destination-in'
 const fade=stops(c.createLinearGradient(0,0,1000,0),['#0000','#0004','#000e','#000','#000','#000'])
 c.fillStyle=fade;c.fillRect(-10,0,1020,500)
 c.fillStyle=stops(c.createLinearGradient(0,0,0,500),['#0000','#000','#000','#000','#0000']);c.fillRect(-10,0,1020,500)
}
let timer
drawWave()
window.addEventListener('resize',()=>{clearTimeout(timer);timer=setTimeout(drawWave,130)})
function cover(canvas,id,rgb){
 const w=1080,h=504,c=canvas.getContext('2d'),rand=random(17)
 canvas.width=w;canvas.height=h
 const ink=a=>'rgba('+rgb+','+a+')'
 c.fillStyle='#0b0c16';c.fillRect(0,0,w,h)
 c.fillStyle=stops(c.createRadialGradient(580,245,0,580,245,690),[ink(.46),ink(.18),ink(.03)])
 c.fillRect(0,0,w,h)
 field(c,w,h,11,250)
 c.translate(540,252)
 function halo(x,y,r,color){
 c.fillStyle=stops(c.createRadialGradient(x,y,0,x,y,r),[color,ink(0)]);c.fillRect(x-r,y-r,2*r,2*r)
 }
 function grid(){
 for(let i=-12;i<=12;i++){path(c,[[i*50,-260],[i*50,260]],ink(.12));path(c,[[-540,i*50],[540,i*50]],ink(.12))}
 }
 function text(s,x,y,size,color){c.fillStyle=color;c.font='bold '+size+'px monospace';c.textAlign='center';c.fillText(s,x,y)}
 function poly(x,y,r,n,a=0){return Array.from({length:n+1},(_,k)=>[x+r*cos(tau*k/n+a),y+r*sin(tau*k/n+a)])}
 if(id==='AudioRoom'){
 for(let x=-540;x<540;x+=10){
 const a=16+(24+rand()*92)*(.68+.34*cos(x/37))*(1+cos(x/94)*.38)
 path(c,[[x,-a],[x,a]],ink(.44+rand()*.48),5)
 }
 c.translate(0,18);halo(0,0,330,ink(.76))
 const g=c.createConicGradient(.5,0,0)
 for(let i=0;i<2;i++)['#100d19','#261b3d','#745b91','#201932','#090810','#151020','#0a0810','#100d19'].forEach((v,k)=>g.addColorStop(i/2+k/14,v))
 circle(c,0,0,217,g);circle(c,0,0,217,'#d3baff',2)
 for(let r=92;r<216;r+=2.9)circle(c,0,0,r,rand()>.48?'#ffffff22':'#0007',1)
 circle(c,0,0,82,stops(c.createLinearGradient(-60,-80,50,80),['#e6baff','#9051fb','#4a1a99']))
 circle(c,0,0,72,'#ffffff60',1);circle(c,0,0,12,'#0b0a14');circle(c,0,0,12,'#fff9',2)
 for(let i=-3;i<=3;i++)path(c,[[i*9,-38+cos(i)*9],[i*9,-38-cos(i)*9]],'#fff',5)
 }else if(id==='luare'){
 grid();halo(0,0,312,ink(.83))
 c.rotate(-.32)
 for(let k=0;k<4;k++){
 c.beginPath();c.ellipse(0,0,385-k*25,100+k*14,0,0,tau);c.strokeStyle=ink(.52);c.lineWidth=1.6;c.stroke()
 }
 for(let i=0;i<15;i++){const a=rand()*tau;circle(c,375*cos(a),110*sin(a),2+rand()*6,'#c6edff')}
 circle(c,0,0,156,stops(c.createRadialGradient(-72,-90,4,0,0,168),['#9de6ff','#3488fa','#103eaa','#071b54','#78dcff']))
 circle(c,0,0,156,'#abeaff',3)
 circle(c,89,-88,44,'#092879');circle(c,89,-88,44,'#c9eeff',2)
 circle(c,192,-111,26,'#d2f8ff')
 c.rotate(.32);text('Lua',-8,46,94,'white')
 }else if(id==='MafiaMind'){
 grid()
 let ps=poly(0,0,182,8,PI/8)
 for(let a of ps)for(let b of ps)path(c,[a,b],ink(.35),1.2)
 ps.slice(0,8).forEach(([x,y],i)=>{
 halo(x,y,78,ink(.7));circle(c,x,y,35,i===6?'#ff4168':'#311426');circle(c,x,y,35,'#ffaebd',2)
 circle(c,x,y-8,9,'#ffdeea');c.beginPath();c.arc(x,y+15,15,PI,tau);c.fill()
 })
 halo(0,0,126,'#ff2748');circle(c,0,0,63,'#290d1b');text('?',0,29,83,'#ffdee8')
 }else if(id==='karity-obfuscator'||id==='karity-protector'){
 grid()
 for(let x=-500;x<530;x+=26)for(let y=-220;y<240;y+=27)if(rand()<.45)text(Math.floor(rand()*16).toString(16).toUpperCase(),x,y,15,ink(rand()*.38))
 halo(0,0,320,ink(.7))
 if(id==='karity-obfuscator'){
 for(let i=0;i<19;i++){
 let y=i*8-75
 let points=[[0,y-108],[191,y],[0,y+108],[-191,y],[0,y-108]]
 path(c,points,ink(.9),3);c.fillStyle=i===18?'#143567':'#081632c9';c.fill()
 }
 c.transform(1,.56,-1,.56,0,75);text('{ }',0,25,75,'#def6ff')
 }else{
 for(let i=0;i<17;i++){
 c.save();c.scale(1-i*.047,1-i*.047)
 c.beginPath();c.moveTo(0,-192);c.lineTo(165,-121);c.bezierCurveTo(165,91,87,146,0,199);c.bezierCurveTo(-87,146,-165,91,-165,-121);c.closePath();c.strokeStyle=ink(1-i*.04);c.lineWidth=3;c.stroke();c.restore()
 }
 circle(c,0,-19,23,'#eafff8');path(c,[[0,-18],[0,36]],'#eafff8',18)
 }
 }else if(id==='myfi'||id==='jamesdsp-myfi'){
 for(let i=0;i<95;i++){
 let p=[]
 for(let x=-540;x<=540;x+=4)p.push([x,id==='myfi'?sin(x/90+i*.047)*151*cos(x/410):cos(x/65+i*.023)*exp(-x*x/75000)*140+i*2.5-110])
 path(c,p,ink(.22+i/170),1.5)
 }
 }else if(id==='ariadne'){
 grid()
 for(let i=0;i<55;i++){let x=rand()*720-360,y=rand()*340-170
 path(c,[[0,0],[x*.5,0],[x*.5,y],[x,y]],ink(.57),2)
 halo(x,y,28,ink(.75));circle(c,x,y,5,'#bdffe5')}
 halo(0,0,120,ink(.9));path(c,poly(0,0,54,6),ink(1),4);c.fillStyle='#0a241e';c.fill();circle(c,0,0,16,'#9affd7')
 }else{
 grid();halo(0,0,330,ink(.44))
 const bot=id==='karity-discord-bot'
 c.rotate(-.085)
 c.beginPath();c.roundRect(-225,-123,450,246,22);c.fillStyle='#0a0b18';c.fill();c.strokeStyle=ink(.85);c.lineWidth=3;c.stroke()
 for(let i=0;i<3;i++)circle(c,-193+24*i,-92,6,ink(.88))
 path(c,[[-225,-62],[225,-62]],ink(.4))
 text(bot?'/obfuscate':'< JS />',0,45,bot?53:69,'#fafaff')
 }
}
