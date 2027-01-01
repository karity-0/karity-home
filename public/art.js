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
