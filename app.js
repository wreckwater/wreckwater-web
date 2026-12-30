const $=q=>document.querySelector(q),dialog=$('dialog'),escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let data,room='General',reply=0,version=0
const esc=escapeText,btn=(op,label,id='',cls='')=>'<button type="button" data-do="'+op+'" data-id="'+id+'" class="'+cls+'">'+label+'</button>'
const picture=p=>p.img?'<img loading="lazy" src="'+esc(p.img)+'" alt="'+esc(p.title||'Shared artwork')+'">':''
const notify=t=>{const el=dialog.open?$('#error'):$('#toast');if(el)el.textContent=t;setTimeout(()=>{if(el)el.textContent=''},4000)}
const channels=['News','Dev Diaries','General','Suggestions','Fan Art']
const icons=['M3 4h18v16H3zM6 8h12M6 12h5M6 16h8','M4 5h16v14H4zM10 9l5 3-5 3z','M3 4h18v13H9l-5 4 1-4H3z','M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM9 21h6','M3 3h18v18H3zM3 17l6-6 5 5 3-3 4 4M15 8h2']
const symbol=d=>'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"><path d="'+d+'"/></svg>'
let query='',active=-1
data={rooms:channels,media:{},posts:[1,2,3,4,5].map((id,i)=>({id,author:0,name:'Wreckwater',room:channels[i],title:[T[41]+' 05',T[40],'','',''][i],body:[T[11],T[16],T[43],T[44],T[45]][i],clip:['feature','weather'][i],stamp:0}))}
function card(p){
 const media=p.release?'<video controls playsinline preload="metadata" style="display:block;width:100%;max-height:70vh;background:#020809;margin:20px 0" src="releases/'+p.id+'.mp4"></video>':p.clip?'<button class="storyvideo" data-clip="'+p.clip+'" aria-label="'+esc(p.title)+'"><img src="'+p.clip+'.jpg" alt=""><span>▶</span></button>':''
 return '<article id="p'+p.id+'"><div class="by"><img src="wreckwater.png?v=tide" width="32" alt=""><strong>Wreckwater</strong><span>'+roomName(p.room)+'</span></div>'+(p.title?'<h3>'+esc(p.title)+'</h3>':'')+'<p>'+esc(p.body)+'</p>'+media+'<div class="postlinks"><a target="_blank" rel="noopener" href="https://t.me/wreckwater">'+symbol(icons[2])+L[7]+'</a>'+btn('share',symbol('M5 12v8h14v-8M12 15V3M7 8l5-5 5 5')+L[8],p.id)+'</div><div class="comments" id="comments'+p.id+'"></div></article>'
}
function drawFeed(){
 const posts=data.posts.filter(p=>(active===-1||p.room===channels[active])&&[p.title,p.body,roomName(p.room)].join(' ').toLocaleLowerCase(lang).includes(query))
 $('#thread').innerHTML=posts.map(card).join('')||'<p class="muted">'+L[12]+'</p>'
 document.querySelectorAll('[data-clip]').forEach(b=>b.onclick=()=>document.querySelector('[data-film="'+b.dataset.clip+'"]').click())
 document.dispatchEvent(new Event('feedready'))
}
function chooseFeed(i){
 active=i;query=''
 $('#rooms').innerHTML=btn('room',symbol('M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z')+L[6],-1,i===-1?'active':'')+channels.map((r,k)=>btn('room',symbol(icons[k])+roomName(r),k,i===k?'active':'')).join('')+'<p class="muted">'+L[10]+'</p>'
 $('#channel').innerHTML='<h3>'+(i===-1?L[6]:roomName(channels[i]))+'</h3><label>'+symbol('M16 16l6 6M18 10a8 8 0 1 1-16 0 8 8 0 1 1 16 0')+'<input type="search" maxlength="80" aria-label="'+L[11]+'" placeholder="'+L[11]+'"></label>'
 $('#channel input').oninput=e=>{query=e.target.value.trim().toLocaleLowerCase(lang);drawFeed()}
 drawFeed()
}
function change(r,id){chooseFeed(channels.indexOf(r));$('#p'+id)?.scrollIntoView({block:'start'})}
function openModal(html){$('#modal').innerHTML=html;dialog.showModal()}
const ocean=$('#ocean')
ocean.muted=true
let still=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true
function playback(){
 if(!still&&visible&&!document.hidden&&!dialog.open&&!$('#home').hidden)ocean.play().catch(e=>{if(e.name!=='AbortError'){still=true;playback()}})
 else ocean.pause()


}

document.addEventListener('visibilitychange',playback)
new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;playback()}).observe(ocean)
const embeds={feature:'',weather:'',surf:'',storm:'',blast:'',snow:''}
document.querySelectorAll('[data-film]').forEach(el=>el.onclick=()=>{
 const key=el.dataset.film,id=data?.media?.[key]||embeds[key],yt=key==='feature'||key==='weather'
 const url=yt?'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1':'https://www.tiktok.com/player/v1/'+id+'?autoplay=1'
 dialog.className=yt?'wide':'portrait'
 openModal(id?'<iframe title="Game video" allow="autoplay; fullscreen" allowfullscreen src="'+url+'"></iframe>':'<video autoplay controls playsinline src="'+key+'.mp4"></video>')
 playback()
})
dialog.addEventListener('close',()=>{if(dialog.open)return;dialog.className='';$('#modal').replaceChildren();playback()})
function route(){
 const topic=Number(location.hash.match(/^#thread-(\d+)$/)?.[1]);const hub=!!topic||['#hub','#community','#diaries','#news'].includes(location.hash)
 $('#home').hidden=hub;$('#hub').hidden=!hub
 document.body.classList.toggle('inside',hub)
 document.title='Wreckwater — '+(hub?T[3]:T[2])
 document.querySelectorAll('nav a').forEach(a=>a.setAttribute('aria-current',a.hash===(hub?'#community':'#home')?'page':'false'))
 if(topic&&data){
  const p=data.posts.find(p=>p.id===topic&&p.room!=='Inner Circle')
  if(p){change(p.room,p.id);return}
 }
 if(hub&&data&&['#diaries','#news'].includes(location.hash))change(location.hash==='#news'?'News':'Dev Diaries')
 if(location.hash==='#videos')$('#videos').scrollIntoView()
 else scrollTo({top:0,behavior:'instant'})
 playback()
}
addEventListener('scroll',()=>document.body.classList.toggle('scrolled',scrollY>45),{passive:true})
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-do]')
 if(!b)return
 if(b.dataset.do==='close')dialog.close()
 if(b.dataset.do==='room'){chooseFeed(+b.dataset.id);$('#channel').scrollIntoView({block:'start'})}
 if(b.dataset.do==='share'){
 const u=new URL(location.href);u.search='';u.hash='thread-'+b.dataset.id
 try{await navigator.clipboard.writeText(u.href);notify(L[9])}catch{openModal('<input readonly value="'+esc(u.href)+'">')}
 }
})
chooseFeed(-1)
showDiscussions()
route()
addEventListener('hashchange',()=>{if(location.hash==='#community')chooseFeed(-1);route()})
function showDiscussions(){
 const posts=data.posts.filter(p=>['General','Suggestions','Fan Art'].includes(p.room))
 const roots=posts.filter(p=>!p.parent).map(p=>{
 const replies=posts.filter(q=>q.parent===p.id)
 return {p,stamp:replies[0]?.stamp||p.stamp,count:replies.length}
 }).sort((a,b)=>b.stamp-a.stamp).slice(0,3)
 $('#latest').innerHTML=roots.map(({p,count})=>'<a href="#thread-'+p.id+'"><span>'+roomName(p.room)+'</span><div>'+esc(story(p).slice(0,104))+(story(p).length>104?'…':'')+'</div></a>').join('')||'<a href="#community">Start the first discussion →</a>'
}
for(const id of ['films','shorts']){
 const rail=$('#'+id),vertical=id==='films',controls=document.querySelectorAll('[data-rail="'+id+'"]')
 const update=()=>{
 const offset=vertical?rail.scrollTop:rail.scrollLeft
 const limit=vertical?rail.scrollHeight-rail.clientHeight:rail.scrollWidth-rail.clientWidth
 controls[0].disabled=offset<2
 controls[1].disabled=offset>=limit-2
 }
 for(const button of controls)button.onclick=()=>{
 const step=Number(button.dataset.step)
 const el=rail.firstElementChild
 rail.scrollBy({top:vertical?(el.offsetHeight+16)*step:0,left:vertical?0:(el.offsetWidth+16)*step,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})
 }
 rail.addEventListener('scroll',update,{passive:true})
 new ResizeObserver(update).observe(rail)
 update()
}


for(const src of document.querySelectorAll('#shorts .film')){
 const b=src.cloneNode(true)
 b.removeAttribute('data-film')
 b.onclick=()=>src.click()
 document.querySelector('.mini').append(b)
}

async function loadReleases(){
 const r=await fetch('releases.json',{cache:'no-cache'})
 if(!r.ok)return
 const seen=new Set()
 const items=(await r.json()).filter(p=>{
  if(!Number.isSafeInteger(p.id)||p.id<1000000000000||seen.has(p.id)||typeof p.title!=='string'||typeof p.body!=='string')return false
  seen.add(p.id);return true
 }).map(p=>({id:p.id,name:'Wreckwater',author:0,room:p.room==='News'?'News':'Dev Diaries',title:p.title,body:p.body,stamp:p.id,release:p.video===true}))
 if(!items.length)return
 data.posts.unshift(...items)
 drawFeed()
 if(/^#thread-/.test(location.hash))route()
}
loadReleases().catch(()=>{})

