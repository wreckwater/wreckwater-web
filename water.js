// Build an alpha matte once. The supplied plate has a navy background, not transparency.
const canvas=document.querySelector('#mark'),ctx=canvas.getContext('2d')
const art=new Image(),plate=document.createElement('canvas')
const width=canvas.width,height=canvas.height
let frame=0,last=0,phase=0
const clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)**2*(3-2*clamp(x))
function prepareMark(){
 plate.width=width;plate.height=height
 const c=plate.getContext('2d')
 c.drawImage(art,0,-268)
 const image=c.getImageData(0,0,width,height),p=image.data
 for(let i=0;i<p.length;i+=4){
  const k=i/4,x=k%width,y=Math.floor(k/width)
  const r=p[i],g=p[i+1],b=p[i+2],level=Math.max(r,g-1,b-11)
  const water=smooth((y-276)/46)*smooth((g-r+6)/30)
  const alpha=smooth((level-14)/(104-72*water))*Math.min(1,level/(182-121*water))
    *smooth(Math.min(x,width-1-x)/24)*smooth((height-1-y)/16)
  if(alpha<.008){p[i+3]=0;continue}
  const a=Math.max(alpha,level/(225-128*water),.06)
  p[i]=r/Math.min(1,a);p[i+1]=(g-1+alpha)/Math.min(1,a);p[i+2]=(b-11*(1-alpha))/Math.min(1,a)
  p[i+3]*=alpha
 }
 c.putImageData(image,0,0)
 // One oxidized chip on the last R. Keep the stain inside the enamel.
 c.globalCompositeOperation='source-atop'
 const trace=c.createLinearGradient(0,147,0,193)
 trace.addColorStop(0,'#540710');trace.addColorStop(.34,'#98111a');trace.addColorStop(1,'#750514a0')
 c.strokeStyle=trace;c.lineWidth=3.6;c.lineCap='round'
 c.beginPath();c.moveTo(1495,148);c.bezierCurveTo(1491,155,1497,163,1494,171);c.lineTo(1495,187);c.stroke()
 c.fillStyle='#740813';c.beginPath();c.ellipse(1495,188,3.2,5,0,0,Math.PI*2);c.fill()
}
function paint(t){
 const w=width,h=height
 ctx.clearRect(0,0,w,h)
 ctx.drawImage(plate,0,0,w,246,0,0,w,246)
 const crest=x=>Math.exp(-(((x-938)/62)**2))
 const swell=x=>4.8*Math.sin(x*.015-t*1.45)+2.4*Math.sin(x*.038+t*1.65)+1.1*Math.sin(x*.084-t*3.3)+crest(x)*3*Math.sin(t*2.3)
 for(let x=0;x<w;x+=2){
  const end=Math.round(349-40*crest(x)),bottom=Math.round(end+swell(x))
  ctx.drawImage(plate,x,246,2,end-246,x,246,2,bottom-246)
  ctx.drawImage(plate,x,end,2,372-end,x,bottom,2,372-bottom)
 }
 for(let y=372;y<h;y+=2){
  const d=(y-372)/68,dx=(3+17*d)*(Math.sin(y*.46-t*1.9)+.38*Math.cos(y*1.32+t*2.5))
  ctx.drawImage(plate,0,y+Math.round(d*2*Math.sin(t+y*.2)),w,2,dx,y,w,2)
 }
 ctx.save()
 for(let j=1;j<=42;j++){
  const x=940+Math.sin(j*41+t*.64)*72,y=328-40*crest(x)+swell(x)
  const life=(t*.71+j*.613)%1
  ctx.fillStyle='rgba(230,255,250,'+(1-life)*.73+')'
  ctx.fillRect(x+life*17,y-Math.sin(life*Math.PI)*(12+j%21),1+j%2,2)
 }
 // A faint thread in the foam and two drifting, intermittent surface blooms.
 ctx.globalCompositeOperation='source-atop'
 for(const [x0,y0,size,offset] of [[953,302,20,0],[1488,358,40,4.6]]){
  const life=((t+offset)%9)/9
  const x=x0+life*16,y=y0+swell(x)*.8+life*5
  ctx.save();ctx.translate(x,y);ctx.scale(size*(.44+life),3+life*5)
  const tint=ctx.createRadialGradient(0,0,0,0,0,1)
  tint.addColorStop(0,'#b30d1d');tint.addColorStop(.48,'#82081a');tint.addColorStop(1,'#5a001000')
  ctx.fillStyle=tint;ctx.globalAlpha=.14+.69*Math.sin(Math.PI*life)**2
  ctx.fillRect(-1,-1,2,2);ctx.restore()
 }
 ctx.restore()
}
function clock(now){
 if(now-last>=33){phase+=Math.min(60,now-last)/1000;last=now;paint(phase)}
 frame=requestAnimationFrame(clock)
}
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
function refresh(){
 cancelAnimationFrame(frame)
 if(plate.width===width&&!reducedMotion.matches&&!ocean.paused&&!document.hidden&&!document.querySelector('#home').hidden)frame=requestAnimationFrame(clock)
}
art.onload=()=>{prepareMark();paint(0);refresh()}
art.src='wordmark.png'
ocean.addEventListener('playing',refresh)
ocean.addEventListener('pause',refresh)
reducedMotion.addEventListener('change',refresh)
document.addEventListener('visibilitychange',refresh)
window.addEventListener('hashchange',refresh)
