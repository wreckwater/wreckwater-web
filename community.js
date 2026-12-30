// The project URL and publishable browser key are public. Never put service credentials here.
const endpoint='https://rxdtysnshfwxrnhviukm.supabase.co'
const publicKey='sb_publishable_0eVfNnZ6IvYzQFvyeyRoPQ_6JF-vfkJ'
const providers={google:'Google',discord:'Discord',twitter:'X','custom:telegram':'Telegram','custom:threads':'Threads'}
const extras=[] // approved custom OAuth provider IDs only
let sessionToken=sessionStorage.getItem('ww.access'),member,signIns=[]
async function request(path,body,auth=true){
 const headers={apikey:publicKey,'Content-Type':'application/json'}
 if(auth&&sessionToken)headers.Authorization='Bearer '+sessionToken
 const res=await fetch(endpoint+path,{method:body?'POST':'GET',headers,body:body?JSON.stringify(body):undefined})
 if(!res.ok)throw Error('HTTP '+res.status)
 const text=await res.text()
 return text?JSON.parse(text):null
}
const rpc=(name,args={},auth=true)=>request('/rest/v1/rpc/ww_'+name,args,auth)
const base64url=bytes=>btoa(String.fromCharCode(...bytes)).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')
async function login(provider){
 if(!signIns.includes(provider))return
 const verifier=base64url(crypto.getRandomValues(new Uint8Array(48)))
 sessionStorage.setItem('ww.pkce',verifier)
 const challenge=base64url(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))))
 const params=new URLSearchParams({provider,redirect_to:location.origin+location.pathname,code_challenge:challenge,code_challenge_method:'s256'})
 location.assign(endpoint+'/auth/v1/authorize?'+params)
}
const sys=lang==='ru'?['Войти','Получать новости Wreckwater по почте','Выйти','Имя видно всем. Почта и согласие хранятся у команды проекта. Согласие можно отозвать в профиле.','Не удалось сохранить. Проверь имя и повтори через 15 секунд.']:lang==='uk'?['Увійти','Отримувати новини Wreckwater поштою','Вийти','Ім’я публічне. Пошту та згоду бачить команда. Згоду можна відкликати у профілі.','Перевір ім’я і спробуй за 15 секунд.']:['Sign in','Email me Wreckwater news','Sign out','Your nickname is public. The project team stores account details and preferences privately. Withdraw permission in your profile.','Check your name and try again in 15 seconds.']
function account(){
 if(!sessionToken){
 openModal('<h3>'+sys[0]+'</h3><p>'+sys[3]+'</p>'+signIns.map(p=>'<button class="send" data-auth="'+p+'">'+providers[p]+'</button>').join(' '))
 document.querySelectorAll('[data-auth]').forEach(b=>b.onclick=()=>login(b.dataset.auth))
 return
 }
 openModal('<form id="prefs"><label>'+T[27]+'<input name="nick" required minlength="2" maxlength="32" value="'+esc(member?.nick||'')+'"></label><p>'+sys[3]+'</p><label><input type="checkbox" style="width:auto" name="opt" '+(member?.mailing?'checked':'')+'> '+sys[1]+'</label><p id="error"></p><button class="send">'+T[28]+'</button> <button type="button" id="logout">'+sys[2]+'</button></form>')
 $('#prefs').onsubmit=async e=>{
 e.preventDefault()
 try{
 const f=new FormData(e.target)
 await rpc('profile',{nick:f.get('nick'),mailing:f.has('opt')})
 member=(await rpc('me'))[0];dialog.close();drawFeed()
 }catch{$('#error').textContent=sys[4]}
 }
 $('#logout').onclick=async()=>{await request('/auth/v1/logout',{}).catch(()=>{});sessionStorage.removeItem('ww.access');location.reload()}
}
async function comments(){
 if($('#hub').hidden)return
 for(const slot of document.querySelectorAll('.comments')){
 const thread=slot.id.slice(8)
 try{
 const rows=await rpc('read',{thread},false)
 if(!slot.isConnected)continue
 slot.innerHTML=rows.reverse().map(r=>'<p><strong>'+esc(r.nick)+'</strong> · '+esc(new Date(r.posted_at).toLocaleDateString(lang))+'<br>'+esc(r.message)+'</p>').join('')
 if(!sessionToken&&!signIns.length)continue
 const button=document.createElement('button');button.textContent=T[29];button.className='send'
 slot.append(button)
 button.onclick=()=>{
 if(!member)return account()
 const form=document.createElement('form')
 form.innerHTML='<textarea name="message" maxlength="1600" required placeholder="'+T[34]+'"></textarea><button class="send">'+T[30]+'</button>'
 form.onsubmit=async e=>{e.preventDefault();form.querySelector('button').disabled=true
 try{await rpc('reply',{thread,message:form.elements.message.value});await comments()}
 catch{notify(sys[4]);form.querySelector('button').disabled=false}}
 button.replaceWith(form);form.elements.message.focus()
 }
 }catch{slot.textContent=''}
 }
}
async function connect(){
 const code=new URL(location.href).searchParams.get('code'),verifier=sessionStorage.getItem('ww.pkce')
 if(code&&verifier){
 history.replaceState(null,'',location.pathname+'#community');route()
 sessionStorage.removeItem('ww.pkce')
 try{const token=await request('/auth/v1/token?grant_type=pkce',{auth_code:code,code_verifier:verifier},false)
 sessionToken=token.access_token;sessionStorage.setItem('ww.access',sessionToken)}catch{notify(sys[4])}
 }
 if(sessionToken){try{member=(await rpc('me'))[0]}catch{sessionToken=null;sessionStorage.removeItem('ww.access')}}
 const cfg=await request('/auth/v1/settings',null,false).catch(()=>({external:{}}))
 signIns=Object.keys(providers).filter(p=>cfg.external?.[p]||extras.includes(p))
 if(sessionToken||signIns.length){
 const b=document.createElement('button');b.textContent=sessionToken?T[26]:sys[0];b.onclick=account;document.querySelector('header').append(b)
 if(sessionToken&&!member)account()
 }
 document.addEventListener('feedready',comments)
 window.addEventListener('hashchange',()=>{if(location.hash==='#community'&&!$('#thread form'))comments()})
 comments()
}
connect()
