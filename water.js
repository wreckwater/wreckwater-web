// Keep the original lettering still above the moving waterline.
const canvas=document.querySelector('#mark'),ctx=canvas.getContext('2d')
const art=new Image()
art.src='wordmark.png'
let frame=0,last=0,phase=0
function paint(t){
 const w=canvas.width,h=canvas.height
 ctx.clearRect(0,0,w,h)
 ctx.drawImage(art,0,268,w,246,0,0,w,246)
 // Moving wave packets lift the foam and the edge of the submerged type.
 const swell=x=>6*Math.sin(x*.015-t*1.6)+3*Math.sin(x*.038+t*2)+1.4*Math.sin(x*.084-t*3.8)
 for(let x=0;x<w;x+=3){
  const rise=swell(x),tip=332-40*Math.exp(-(((x-938)/62)**2))
  const end=Math.floor(tip+17),bottom=Math.round(end+rise)
  ctx.drawImage(art,x,514,3,end-246,x,246,3,bottom-246)
  ctx.drawImage(art,x,268+end,3,372-end,x,bottom,3,372-bottom)
 }
 for(let y=372;y<h;y+=2){
  const d=(y-372)/64,dx=(4+23*d)*(Math.sin(y*.51-t*2)+.46*Math.cos(y*1.6+t*3))
  ctx.drawImage(art,0,268+y+Math.round(d*3*Math.sin(t+y*.2)),w,2,dx,y,w,2)
 }
 ctx.globalCompositeOperation='screen'
 for(let j=1;j<=55;j++){
  const x=940+Math.sin(j*41+t*.64)*72,y=328-40*Math.exp(-(((x-938)/62)**2))+swell(x)
  const life=(t*.79+j*.613)%1
  ctx.fillStyle='rgba(230,255,250,'+(1-life)*.78+')'
  ctx.fillRect(x+life*17,y-Math.sin(life*3.14)*(12+j%24),1+j%2,2)
 }
 ctx.globalCompositeOperation='source-over'
}
function clock(now){
 if(now-last>33){phase+=Math.min(60,now-last)/1000;last=now;paint(phase)}
 frame=requestAnimationFrame(clock)
}
function refresh(){
 cancelAnimationFrame(frame)
 if(art.naturalWidth&& !ocean.paused&&!document.hidden&&!document.querySelector('#home').hidden)frame=requestAnimationFrame(clock)
}
art.onload=()=>{paint(0);refresh()}
ocean.addEventListener('playing',refresh)
ocean.addEventListener('pause',refresh)
document.addEventListener('visibilitychange',refresh)
