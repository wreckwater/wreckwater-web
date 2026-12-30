const $=q=>document.querySelector(q),dialog=$('dialog'),escapeText=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let data,room='General',reply=0,version=0
const esc=escapeText,btn=(op,label,id='',cls='')=>'<button type="button" data-do="'+op+'" data-id="'+id+'" class="'+cls+'">'+label+'</button>'
const picture=p=>p.img?'<img loading="lazy" src="'+esc(p.img)+'" alt="'+esc(p.title||'Shared artwork')+'">':''
const notify=t=>{const el=dialog.open?$('#error'):$('#toast');if(el)el.textContent=t;setTimeout(()=>{if(el)el.textContent=''},4000)}
const starter=[
['News','The first signal','The radio still works. Welcome to Wreckwater, a survival game set in a world reclaimed by water. This is where we’ll share the game as it takes shape.\n\nBring your questions to General. If you could recover one thing from your old home, what would you dive for?','feature.jpg'],
['Dev Diaries','Where a step becomes a stroke','A wave reaches your knees. For half a second you’re still walking, but your weight has already shifted. That half second is what we’re chasing.\n\nWe’re testing the transition on a sloping beach. Watch the planted foot, the drag on the trailing leg and the moment a hand reaches out for balance. Before the swimmer floats, the last step should leave a wake.','tide.jpg'],
['General','','If the tide gave you ten minutes inside a drowned city, where would you look first?',''],
['Suggestions','','Tell us what you want to try in Wreckwater. One idea per thread makes it easier to follow the replies.',''],
['Fan Art','','Share an original sketch, painting or design. Tell us what inspired it.','']]
const sync=function preview(a={},force=false){
 try{
 let next=JSON.parse(localStorage.getItem('ww.preview.v1')||'null')||{name:'Sailor',id:1,rooms:starter.map(p=>p[0]),posts:starter.map(([room,title,body,img],i)=>({id:i+1,author:0,name:'Wreckwater Team',room,title,body,img,stamp:Date.UTC(2026,11,29,12,i),likes:0})).reverse()}
 const p=next.posts.find(v=>v.id===a.id)
 if(a.op==='profile'){
 if(!a.name.trim())throw Error('Enter a display name.')
 next.name=a.name.trim()
 for(const post of next.posts)if(post.author===1)post.name=next.name
 }
 if(a.op==='post'){
 if(!a.body.trim()&&!a.img)throw Error('Write a message or attach a picture.')
 if(a.img&&!/^data:image\/(jpeg|webp|png);base64,/.test(a.img))throw Error('Choose a PNG, JPEG or WebP.')
 next.posts.unshift({...a,id:Date.now(),stamp:Date.now(),likes:0,author:1,name:next.name})
 }
 if(a.op==='heart'&&p){p.liked=!p.liked;p.likes=Number(p.liked)}
 if(a.op==='remove'&&p?.author===1)next.posts=next.posts.filter(v=>v.id!==p.id&&v.parent!==p.id)
 if(a.op)localStorage.setItem('ww.preview.v1',JSON.stringify(next))
 data=next;render(force);showDiscussions();return true
 }catch(e){notify(e.name==='QuotaExceededError'?'Device storage full. Try a smaller image.':e.message);return false}
}
function form(id=0){
 const blog=data.rooms.indexOf(room)<2&&!id
 if(blog&&!data.admin)return '<p class="muted">Open a story or reply below.</p>'
 return `<form data-form="post" data-parent="${id}">${blog?'<input required maxlength="85" name="title" placeholder="Headline">':''}<textarea required maxlength="4000" name="body" aria-label="Message" placeholder="${id?'Write a reply…':blog?'Write an update…':room==='Suggestions'?'What would you change?':'Share something with the crew…'}"></textarea><div class="actions"><label class="attach"><input aria-label="Attach image" type="file" name="image" accept="image/png,image/jpeg,image/webp"><span>＋ Attach image</span></label><button class="send">${id?'Reply':blog?'Publish':'Post'} →</button></div></form>`
}
function item(p){
 const replies=p.parent?[]:data.posts.filter(x=>x.parent===p.id).reverse()
 return `<article id="p${p.id}"><span class="author">${esc(p.name)}</span><time>${new Date(p.stamp).toLocaleString('en-GB',{dateStyle:'medium',timeStyle:'short'})}</time>${p.title?'<h3>'+esc(p.title)+'</h3>':''}${picture(p)}<p>${esc(p.body)}</p><div class="actions">${btn('heart',(p.liked?'♥':'♡')+' '+p.likes,p.id,p.liked?'active':'')}${!p.parent?btn('reply',reply===p.id?'Cancel reply':'Reply · '+replies.length,p.id):''}${data.admin||p.author===data.id?btn('remove','Remove',p.id):''}</div>${reply===p.id?form(p.id):''}${replies.map(item).join('')}</article>`
}
function render(force){
 if(!data.rooms.includes(room)){room='General';force=true}
 $('#rooms').innerHTML=data.rooms.map((r,i)=>btn('room',(i<2?'▤ ':r==='Inner Circle'?'◇ ':'# ')+r,i,r===room?'active':'')).join('')+'<hr>'+btn('profile',data.preview?'Exit player view':data.admin?'Manage Hub':'My profile')
 $('#channel').innerHTML='<h3>'+room+'</h3>'+btn('profile',esc(data.name.slice(0,18)),'','muted')
 if(force)$('#composer').innerHTML=form()
 if(!reply||force)$('#thread').innerHTML=data.posts.filter(p=>p.room===room&&!p.parent).map(item).join('')||'<p>No messages yet.</p>'
}
function openModal(html){$('#modal').innerHTML=html+'<p id="error" role="alert"></p>';dialog.showModal()}
function profile(){
 openModal(`<small>Local test profile</small><h3>${data.preview?'Player view':data.admin?'Manage Hub':'Your profile'}</h3><form data-form="profile"><label>Display name<input name="name" maxlength="28" required value="${esc(data.name)}"></label><button class="send">Save name</button></form><p class="muted">This browser holds your local session. Clearing site data starts a new profile.</p>`)
}
function change(r,id){room=r;reply=0;render(true);(id?$('#p'+id):$('#hub'))?.scrollIntoView()}
const ocean=$('#ocean'), motion=$('#motion')
ocean.muted=true
let still=matchMedia('(prefers-reduced-motion: reduce)').matches,visible=true
function playback(){
 if(!still&&visible&&!document.hidden&&!dialog.open&&!$('#home').hidden)ocean.play().catch(e=>{if(e.name!=='AbortError'){still=true;playback()}})
 else ocean.pause()
 motion.textContent=still?'▶':'Ⅱ'
 motion.setAttribute('aria-label',(still?'Play':'Pause')+' background video')
}
motion.onclick=()=>{still=!still;playback()}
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
 document.title='Wreckwater — '+(hub?'Community':'Official site')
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
 const target=e.target.closest('[data-do],a')
 if(!target)return
 if(target.tagName==='A'){$('nav').classList.remove('open');if(target.hash===location.hash&&target.hash)route();return}
 const {do:op,id}=target.dataset,k=Number(id)
 if(op==='close')return dialog.close()
 if(!data)return
 if(op==='profile')profile()
 if(op==='preview'||op==='member'){if(await sync({op,id:k},true)){dialog.close();if(op==='member')profile()}}
 if(op==='room')change(data.rooms[k])
 if(op==='reply'){reply=reply===k?0:k;$('#thread').innerHTML=data.posts.filter(p=>p.room===room&&!p.parent).map(item).join('');$('#thread textarea')?.focus()}
 if(op==='remove'&&confirm('Remove this post and its replies?')){reply=0;await sync({op,id:k})}
 if(op==='heart'){await sync({op,id:k});if(reply){let p=data.posts.find(x=>x.id===k);target.textContent=(p.liked?'♥':'♡')+' '+p.likes}}
})
document.addEventListener('submit',async e=>{
 e.preventDefault()
 const f=e.target,fields=new FormData(f),op=f.dataset.form
 if(op==='media'){if(await sync({op,...Object.fromEntries(fields)})){dialog.close();notify('Videos updated')}return}
 if(op==='profile'){if(await sync({op,name:fields.get('name')}))dialog.close();return}
 const file=fields.get('image')
 if(file.size>2097152)return notify('Choose an image under 2 MB.')
 const img=file.size?await new Promise(resolve=>{let reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.readAsDataURL(file)}):''
 f.querySelector('button').disabled=true
 if(await sync({op,room,parent:Number(f.dataset.parent),title:fields.get('title'),body:fields.get('body'),img})){reply=0;f.reset();f.querySelector('.attach span').textContent='＋ Attach image';render(false);notify('Saved on this device · '+room)}
 f.querySelector('button').disabled=false
})
route();sync({},true);route()
addEventListener('hashchange',route)


document.addEventListener('change',e=>{if(e.target.name==='image')e.target.nextElementSibling.textContent=e.target.files[0]?.name||'＋ Attach image'})


function showDiscussions(){
 const posts=data.posts.filter(p=>['General','Suggestions','Fan Art'].includes(p.room))
 const roots=posts.filter(p=>!p.parent).map(p=>{
 const replies=posts.filter(q=>q.parent===p.id)
 return {p,stamp:replies[0]?.stamp||p.stamp,count:replies.length}
 }).sort((a,b)=>b.stamp-a.stamp).slice(0,3)
 $('#latest').innerHTML=roots.map(({p,count})=>'<a href="#thread-'+p.id+'"><span>'+p.room+' &nbsp; / &nbsp; '+count+(count===1?' reply':' replies')+'</span><div>'+esc(p.body.slice(0,104))+(p.body.length>104?'…':'')+'</div></a>').join('')||'<a href="#community">Start the first discussion →</a>'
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
