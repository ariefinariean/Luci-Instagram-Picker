
const $=id=>document.getElementById(id),val=id=>$(id).value.trim(),norm=s=>s.toLowerCase().replace(/^@/,''),set=id=>new Set(val(id).split(/[\s,]+/).map(norm)),esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
let rows=[],people=[],pool=[],winners=[],post={},label='',checked=new Set(),time='',busy=false
function install(data,p={},name='Manual import'){
 rows=data;post=p;label=name;$('search').value=''
 if(name)record(name+' • '+rows.length+' comments loaded')
 $('source').textContent=[name,p.permalink,p.timestamp,p.caption,p.comments_count!=null?'Instagram reports '+p.comments_count+' comments. Loaded '+rows.length+' top-level comments. Replies and unavailable comments may affect totals.':''].filter(Boolean).join('\n')
 $('note').textContent='';refresh()
}
function refresh(){
 winners=[];checked.clear()
 const blocked=set('exclude'),fans=set('fans'),map=new Map()
 blocked.add(norm(post.username||''))
 $('box').hidden=$('follow').selectedIndex!==1
 let missing=0
 for(const r of rows){
 const u=norm(r.user)
 if(!/^[a-z0-9_.]{1,30}$/.test(u)){missing++;continue}
 if(!map.has(u))map.set(u,{u,all:[],ok:[]})
 const a=map.get(u),tags=new Set(Array.from(r.text.matchAll(/(?<![\w@])@([\w](?:[\w.]{0,28}[\w])?)(?![\w]|\.[\w])/g),x=>norm(x[1])))
 tags.delete(u);r.mentions=tags.size;a.all.push(r)
 if(tags.size>=+val('m'))a.ok.push(r)
 }
 people=[...map.values()]
 for(const a of people)a.reason=blocked.has(a.u)?'Excluded':a.ok.length<+val('k')?'Too few qualifying comments':!$('box').hidden&&!fans.has(a.u)?'Absent from follower list':'Eligible'
 pool=people.filter(a=>a.reason==='Eligible')
 $('stats').innerHTML=[['Comments',rows.length],['Participants',people.length],['Eligible',pool.length],['Excluded',people.length-pool.length]].map(([s,v])=>'<div><strong>'+v+'</strong><span>'+s+'</span></div>').join('')
 const bad=['n','m','k'].some(id=>!val(id)||!$(id).validity.valid)
 $('hint').textContent=(missing?missing+' comments without valid usernames skipped. ':'')+(bad?'Enter valid whole numbers.':rows.length&&pool.length<+val('n')?'Too few eligible participants.':'')
 $('draw').disabled=busy||bad||pool.length<+val('n')
 render();list()
}
function list(){
 $('list').innerHTML=people.filter(a=>a.u.includes(norm(val('search')))).map(a=>'<details class=entry><summary>@'+a.u+' · '+a.ok.length+'/'+a.all.length+' qualifying · '+a.reason+'</summary>'+a.all.map(r=>'<p>'+esc(r.text)+' <small>('+r.mentions+' mentions)</small></p>').join('')+'</details>').join('')||'<p>No participants found.</p>'
}
function pick(n){
 const x=new Uint32Array(1),limit=2**32-2**32%n
 do{crypto.getRandomValues(x)}while(x[0]>=limit)
 return x[0]%n
}
$('draw').onclick=()=>{
 if(winners.length&&!confirm('Replace the current results with a new draw?'))return
 checked.clear();winners=[];time=new Date().toISOString()
 const left=pool.slice()
 while(winners.length<+val('n')){
 const weight=a=>$('weight').selectedIndex?a.ok.length:1
 let x=pick(left.reduce((s,a)=>s+weight(a),0))
 const index=left.findIndex(a=>(x-=weight(a))<0)
 winners.push(left.splice(index,1)[0])
 }
 record((label==='Demo'?'Demo • ':'')+winners.length+' selected from '+pool.length+' eligible participants')
 render()
}
function render(){
 $('save').disabled=!winners.length
 const done=winners.length>0
 $('phase').textContent=busy?'Loading…':done?'Draw complete':!rows.length?'Idle':$('draw').disabled?'Review rules':'Ready'
 $('phase').dataset.ready=String(done||!$('draw').disabled)
 $('draw').textContent=done?'Draw again':'Draw winners'
 $('progress').max=people.length||1;$('progress').value=pool.length
 if(!label)$('source').textContent='No post loaded'
 $('status').textContent=busy?'Loading comments from Instagram…':done?(label==='Demo'?'Demo • ':'')+winners.length+' selected. '+($('follow').selectedIndex===2?'Verify each winner below.':'Save results to keep a copy.'):!rows.length?'Load comments, import a list or try the demo to begin.':pool.length+' of '+people.length+' participants qualify under the current rules.'
 $('preview').textContent='Each person needs '+val('k')+' qualifying comment'+(val('k')==='1'?'':'s')+' with at least '+val('m')+' distinct mention'+(val('m')==='1'?'':'s')+' each. '+val('weight')+'.'
 
 $('result').innerHTML=winners.length?winners.map((a,i)=>'<div class=entry><span class=rank>#'+(i+1)+'</span>'+(label==='Demo'?'@'+a.u:'<a target=_blank rel=noreferrer href="https://www.instagram.com/'+a.u+'/">@'+a.u+' ↗</a>')+'<p><small>'+a.ok.length+' qualifying of '+a.all.length+' comments · '+['Follow unchecked','Follower list match','Manual review'][$('follow').selectedIndex]+'</small></p>'+a.ok.map(r=>'<p>'+esc(r.text)+'</p>').join('')+($('follow').selectedIndex===2?'<label><input type=checkbox value="'+a.u+'"> I verified this follower</label>':'')+'</div>').join(''):'<div id=empty>Winners and their qualifying comments will appear here.</div>'
}
$('result').onchange=e=>checked[e.target.checked?'add':'delete'](e.target.value)
$('save').onclick=()=>{
 const a=document.createElement('a')
 a.href=URL.createObjectURL(new Blob([JSON.stringify({time,label,post,rules:Object.fromEntries(['n','m','k','weight','follow','exclude'].map(id=>[id,val(id)])),eligible:pool.length,winners:winners.map((a,i)=>({rank:i+1,username:a.u,comments:a.all.length,qualifying:a.ok,follow:['unchecked','list match',checked.has(a.u)?'confirmed':'pending'][$('follow').selectedIndex]}))},null,2)],{type:'application/json'}))
 a.download='giveaway-'+Date.now()+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
$('rules').oninput=refresh;$('search').oninput=list
$('demo').onclick=()=>{ $('url').value='';install(['maya @leo @zoe Love this!','kai @mia','ana @leo @kai','maya @ana @kai','leo Yes please','zoe @maya @maya','ana @maya @zoe'].map(s=>({user:s.split(' ')[0],text:s.slice(s.indexOf(' ')+1)})),{},'Demo')}
$('importer').onclick=()=>{
 const data=val('raw').split(/\r?\n/).filter(s=>s.trim()).map(s=>s.trim().match(/^(@?[\w.]{1,30})\s+(.+)$/))
 if(!data.length||data.includes(null))return $('note').textContent='Check each line for a username and comment.'
 $('url').value='';install(data.map(x=>({user:x[1],text:x[2]})));$('manual').open=false
}
$('url').oninput=()=>install([],{},'')
$('load').onclick=async()=>{
 if(!session){$('connection').open=true;$('feedback').textContent='Connect using your own token first.';return}
 if(location.protocol==='file:'){ $('note').textContent='Open Start.cmd for Instagram imports.';return}
 if(!/^https?:\/\/(www\.|m\.)?instagram\.com\//i.test(val('url')))return $('note').textContent='Paste an Instagram link first.'
 const lock=v=>{busy=v;for(const id of ['url','demo','importer','load','reset','forget','recent'])$(id).disabled=v}
 lock(true);install([],{},'');$('note').textContent='Loading post and comments…'
 try{
 const r=await fetch('/load',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({url:val('url'),...session})})
 const data=await r.json()
 if(data.error)throw Error(data.error)
 install(data.rows,data.p,'Instagram • @'+data.p.username);$('connection').open=false
 }catch(e){$('note').textContent=e.message;$('connection').open=true}finally{lock(false);refresh()}
}
function record(message){
 $('log').textContent=new Date().toLocaleTimeString()+'  '+message+'\n'+$('log').textContent
}
$('reset').onclick=()=>{
 if((rows.length||val('raw'))&&!confirm('Clear this session, including unsaved results and pasted comments?'))return
 for(const id of ['url','raw','fans','exclude','search','token'])$(id).value=''
 for(const id of ['n','m','k'])$(id).value=1
 $('follow').selectedIndex=$('weight').selectedIndex=0
 $('log').textContent='';install([],{},'');$('recent').selectedIndex=0;record('Session reset')
}
record('Luci Instagram Picker ready')

let session = null
$('mode').onchange = () => { $('accountRow').hidden = val('mode') !== 'business' }
$('connect').onclick = async () => {
  if (location.origin !== 'http://127.0.0.1:4898') {
    $('feedback').textContent = 'Run Start.cmd or node server.mjs and open http://127.0.0.1:4898.'
    return
  }
  const input = {mode:val('mode'), account:val('account'), token:val('token')}
  if (!input.token) { $('feedback').textContent='Paste your access token first.'; return }
  $('feedback').textContent='Checking recent posts…'
  $('token').value=''
  $('credentials').inert=true
  $('reset').disabled=true
  try {
    const r = await fetch('/connect',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input)})
    const {posts,error} = await r.json()
    if (error) { $('feedback').textContent=error;return }
    const user=posts.find(p=>p.username)?.username
    $('summary').textContent=user?'Connected • @'+user:'Connected • Instagram'
    $('feedback').textContent=posts.length?'Media access verified. Disconnect to change accounts.':'Connected, but no posts were returned.'
    $('recent').replaceChildren(new Option('Choose a recent post…',''),...posts.map(p=>new Option((p.comments_count??'–')+' comments · '+p.permalink.split('/').filter(Boolean).pop(),p.permalink)))
    $('recent').hidden=!posts.length
    $('connection').open=!posts.length
    $('credentials').hidden=true
    $('forget').hidden=false
    session=input
  } catch { $('feedback').textContent='Local server unavailable. Restart Luci and retry.' }
  finally { $('credentials').inert=false; $('reset').disabled=false }
}
$('recent').onchange=()=>{$('url').value=val('recent');$('url').oninput()}
function disconnect(){
  session=null
  $('account').value=$('token').value=''
  $('recent').replaceChildren()
  $('recent').hidden=$('forget').hidden=true
  $('credentials').hidden=false
  $('connection').open=true
  $('summary').textContent='Connect Instagram'
  $('feedback').textContent='Disconnected. Reset the session to clear imported data.'
}
$('forget').onclick=disconnect
window.addEventListener('pagehide',disconnect)
refresh()
