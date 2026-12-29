import './objects.js';

const homeTitle=document.title;
const $=selector=>document.querySelector(selector);
const owner=$('.signature span').textContent;
const items={
 notes:['笔记与博客','NOTEBOOK'],music:['音乐收藏','STEREO CASSETTE'],bookmarks:['收藏夹','POSTCARDS'],
 files:['文件柜','FILES'],tools:['小工具','TOOLBOX'],games:['游戏记录','GAME LOG'],
 about:[owner,'ABOUT']
};
const panel=$('#panel'),music=$('#music'),q=$('#search input'),audio=$('#audio');
const sections = new Map();
for(const section of document.querySelectorAll('template[data-section]')){
 const page = section.content.firstElementChild;
 page.querySelector('.collection-heading')?.remove();
 sections.set(section.dataset.section,page);
}

function thumbnail(id){
 const cover = $('template[data-cover="'+id+'"]')?.content.firstElementChild;
 if(cover)return cover.cloneNode(true);
 if(id==='about'){
  const avatar=$('.signature img').cloneNode();
  avatar.className='thumb';
  return avatar;
 }
 const icon=document.createElement('i');
 icon.className='thumb '+id;
 return icon;
}

const setIcon=(sel,icon,label)=>{
 $(sel+' use').setAttribute('href','#'+icon);
 $(sel).setAttribute('aria-label',label);
 $(sel).title=label;
};
function refresh(){
 const night=document.documentElement.dataset.scheme==='dark';
 const text = night?'切换白昼':'切换夜景';
 $('#theme span').textContent=text;
 $('.lamp span').textContent=text;
 $('.lamp').setAttribute('aria-label',text);
 setIcon('#theme',night?'sun':'moon',night?'切换到白昼':'切换到夜晚');
}
refresh();
$('.lamp').onclick=$('#theme').onclick=()=>{
 const night=document.documentElement.dataset.scheme!=='dark';
 document.documentElement.dataset.scheme=night?'dark':'light';
 try{localStorage.setItem('StackColorScheme',night?'dark':'light')}catch{}
 refresh()
};
const drawer=$('#drawer'),handle=$('#handle');
let closeTimer;
function setDrawer(open,focus=false){
 clearTimeout(closeTimer);closeTimer=null;
 if(open&&panel.open)return;
 if(open&&drawer.inert)drawer.scrollTop=0;
 document.body.classList.toggle('drawer-open',open);
 handle.setAttribute('aria-expanded',open);
 drawer.inert=!open;
 if(focus)(open?$('#dismiss'):handle).focus({preventScroll:true});
}
function hoverOpen(e){if(e.pointerType==='mouse')setDrawer(true)}
$('#edge').onpointerenter=hoverOpen;
handle.onpointerenter=hoverOpen;
handle.onclick=()=>setDrawer(true,true);
$('#dismiss').onclick=()=>setDrawer(false,true);
function leaveDrawer(){
 if(closeTimer||drawer.inert||drawer.querySelector(':focus-visible'))return;
 closeTimer=setTimeout(()=>setDrawer(false),180);
}
document.addEventListener('pointermove',e=>{
 if(drawer.inert||e.pointerType!=='mouse')return;
 if(e.clientX>=drawer.offsetWidth)leaveDrawer();
 else{clearTimeout(closeTimer);closeTimer=null}
});
document.documentElement.addEventListener('pointerleave',e=>{
 if(e.pointerType==='mouse')leaveDrawer()
});
document.addEventListener('pointerdown',e=>{
 if(!drawer.inert&&!drawer.contains(e.target)&&!handle.contains(e.target))setDrawer(false);
});
document.addEventListener('focusin',e=>{
 if(!drawer.inert&&!drawer.contains(e.target)&&e.target!==handle)setDrawer(false);
});
const full=$('#fullscreen');
full.hidden=!document.fullscreenEnabled;
document.addEventListener('fullscreenchange',()=>{
 full.querySelector('span').textContent=document.fullscreenElement?'退出全屏':'进入全屏';
});
full.onclick=async()=>{
 try{
 if(document.fullscreenElement)await document.exitFullscreen();
 else await document.documentElement.requestFullscreen();
 setDrawer(false);
 }catch{full.querySelector('span').textContent='全屏不可用'}
};
let pinned=matchMedia('(hover:none)').matches;
try{pinned=JSON.parse(localStorage.getItem('desk-pins')??JSON.stringify(pinned))}catch{}
function pins(){
 $('#labels').setAttribute('aria-pressed',String(pinned));
 document.body.classList.toggle('quiet',!pinned);
}
pins();
$('#labels').onclick=()=>{
 pinned=!pinned;pins();
 try{localStorage.setItem('desk-pins',String(pinned))}catch{}
};
function clock(){$('time').textContent=new Date().toTimeString().slice(0,5)}
clock();setInterval(clock,10000);
const exit=()=>{if(history.state?.origin)history.back();else location.replace('#desk')};
$('#exit').onclick=exit;
panel.oncancel=e=>{e.preventDefault();exit()};
panel.onclick=e=>{
 const b=panel.getBoundingClientRect();
 if(e.target===panel&&(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom))exit()
};
function enter(id){
 if(!Object.hasOwn(items,id)){
  panel.close();document.title=homeTitle;return
 }
 const [name,english]=items[id];
 document.title=name+' · 白狐文库';
 panel.dataset.id=id;
 $('#heading').textContent=name;
 $('#section').textContent=english;
 music.hidden=id!=='music';
 const box=$('#content');
 const section=sections.get(id);
 if(section)box.replaceChildren(section);
 else box.replaceChildren();
 if(!panel.open)panel.showModal();
 panel.scrollTop=0;
 $('#exit').focus({preventScroll:true});
}
const link=$('#all');
let directory=false;
function showView(inDirectory){
 const changed=directory!==inDirectory;
 directory=inDirectory;
 document.body.classList.toggle('directory',directory);
 $('.table').hidden=directory;
 $('#search').hidden=!directory;
 $('#labels').hidden=directory;
 for(const button of [link,$('#toDesk')]){
  if((button===link)===directory)button.setAttribute('aria-current','page');
  else button.removeAttribute('aria-current')
 }
 $('#exit').setAttribute('aria-label',directory?'返回目录':'返回书桌');
 $('#exit').title=directory?'返回目录（Esc）':'返回书桌（Esc）';
 if(changed)q.value='';
 if(directory)matches();
}
function route(){
 setDrawer(false);
 const key=location.hash.slice(1);
 if(key==='directory'||key==='desk'||!key){
  panel.close();
  showView(key==='directory');
  document.title=directory?'目录 · 白狐文库':homeTitle;
 }else{
  if(!Object.hasOwn(items,key))return;
  if(history.state?.origin==='directory'&&!directory)showView(true);
  if(history.state?.origin==='desk'&&directory)showView(false);
  enter(key);
 }
}
window.addEventListener('hashchange',route);
document.addEventListener('click',e=>{
 const a=e.target.closest('a[href^="#"]');
 if(a?.closest('#content'))return;
 if(!a||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
 e.preventDefault();
 if(location.hash===a.hash){setDrawer(false);return}
 history.pushState({origin:directory?'directory':'desk'},'',a.hash);
 route();
});
const catalog=['notes','music','bookmarks','files','tools','games'];
for(const id of catalog){
 const a=document.createElement('a'),icon=thumbnail(id);
 a.href='#'+id;a.append(icon,items[id][0]);$('#quick').append(a);
}
const captions=['文章与随笔','在随身听里添加本机音乐','常用网站与链接','文档、备份与零散资料','偶尔用得上的工具','进度、感想与截图'];
function entries(id){
 if(id==='music')return tracks.map((track,i)=>({title:track.name,play:i}));
 const page=sections.get(id);
 if(!page)return [];
 return Array.from(page.querySelectorAll('.resource-item'),a=>({
  title:a.querySelector('.resource-title')?.textContent||a.textContent.trim(),
  desc:a.querySelector('.resource-description')?.textContent,
  url:a.href,download:a.hasAttribute('download')
 }));
}
function matches(){
 if(!directory)return;
 const list=$('#results');
 const term=q.value.trim().toLowerCase();
 list.replaceChildren();
 const add=(id,entry,detail,total)=>{
  const a=document.createElement('a'),icon=thumbnail(id),title=document.createElement('b'),desc=document.createElement('span'),count=document.createElement('small'),arrow=document.createElement('em');
  a.href=entry.url||'#'+id;
  if(entry.download)a.download='';
  else if(entry.url){a.target='_blank';a.rel='noopener noreferrer'}
  if(entry.play!==undefined)a.addEventListener('click',e=>{
   if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
   if(entry.play!==current)select(entry.play,true);else if(audio.paused)play();
  });
  title.textContent=entry.title;
  desc.textContent=detail;
  count.textContent=total??'';
  arrow.textContent=entry.url?'↗':'→';
  arrow.setAttribute('aria-hidden','true');
  a.append(icon,title,desc,count,arrow);
  list.append(a);
 };
 catalog.forEach((id,i)=>{
  const [name,english]=items[id],rows=entries(id);
  const category=[name,english,id,captions[i]].join(' ').toLowerCase().includes(term);
  if(category){
   const details=rows.slice(0,2).map(r=>r.title).join('、')+(rows.length>2?' …':'');
   add(id,{title:name},details||captions[i],rows.length+(id==='music'?' 首':' 项'));
  }
  if(term)for(const entry of rows){
   if([entry.title,entry.desc,entry.url].join(' ').toLowerCase().includes(term))add(id,entry,name);
  }
 });
 if(term&&('关于我 '+owner+' github').toLowerCase().includes(term))add('about',{title:'关于我'},owner);
 if(!list.childElementCount)list.textContent='没有找到匹配项，试试其他关键词。';
}
q.oninput=matches;
q.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing)$('#results a')?.click()};
document.addEventListener('keydown',e=>{
 if(e.isComposing||e.ctrlKey||e.altKey||e.metaKey)return;
 if(e.key==='Escape'){
  if(!drawer.inert){e.preventDefault();setDrawer(false,true)}
  else if(panel.open){e.preventDefault();exit()}
  else if(directory&&q.value){e.preventDefault();q.value='';matches()}
  else if(directory){e.preventDefault();$('#toDesk').click();handle.focus()}
 }
 if(!panel.open&&e.key==='/'&&e.target!==q){
  e.preventDefault();
  if(!directory)link.click();else setDrawer(false);
  q.focus();q.select();
 }
});
const tracks=[];
let current=-1,src,db;
const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
const message=s=>$('#status').textContent=s;
const openDB=new Promise(resolve=>{
 try{
 const req=indexedDB.open('white-fox-tapes',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('songs',{keyPath:'id'});
 req.onerror=()=>resolve();
 req.onsuccess=()=>{
 db=req.result;
 const all=db.transaction('songs').objectStore('songs').getAll();
 all.onsuccess=()=>{tracks.push(...all.result.sort((a,b)=>a.order-b.order));resolve()};
 all.onerror=()=>resolve();
 }
 }catch{resolve()}
});
function save(op,value){
 return new Promise(resolve=>{
 try{
 const tx=db.transaction('songs','readwrite');
 tx.objectStore('songs')[op](value);
 tx.oncomplete=()=>resolve(true);
 tx.onabort=()=>resolve(false);
 }catch{resolve(false)}
 });
}
function draw(){
 matches();
 const list=$('#playlist');
 list.replaceChildren();
 tracks.forEach((track,i)=>{
 const row=document.createElement('div'),pick=document.createElement('button'),remove=document.createElement('button');
 row.className='track';
 if(i===current)row.setAttribute('aria-current','true');
 pick.textContent=(i+1).toString().padStart(2,'0')+'　'+track.name;
 pick.onclick=()=>select(i,true);
 remove.textContent='×';
 remove.setAttribute('aria-label','从收藏中移除 '+track.name);
 remove.onclick=async()=>{
 if(!confirm('从本机收藏移除「'+track.name+'」？原文件会保留。'))return;
 if(!track.temporary&&!await save('delete',track.id)){message('移除失败，请重试。');return}
 const pos=tracks.indexOf(track);
 tracks.splice(pos,1);
 if(pos===current)select(Math.min(pos,tracks.length-1),false);
 else{if(pos<current)current--;draw()}
 };
 row.append(pick,remove);list.append(row);
 });
 for(const id of ['#play','#prev','#next'])$(id).disabled=!tracks.length;
 $('#song').textContent=tracks[current]?.name||'白狐文库 · 私人选曲';
 $('#mini span').textContent=tracks[current]?.name||'';
 $('#mini').hidden=!tracks.length;
 $('#mini').title=tracks[current]?.name||'音乐收藏';
 $('#mini').setAttribute('aria-label','随身听 '+$('#mini span').textContent);
}
function play(){audio.play().catch(e=>{if(e.name!=='AbortError')message('无法播放这首歌，请选择浏览器支持的音频格式。')})}
function select(i,auto){
 audio.pause();
 if(src)URL.revokeObjectURL(src);
 current=i;
 $('#seek').value=0;$('#elapsed').textContent=$('#length').textContent='0:00';
 $('#seek').disabled=true;
 if(tracks[i]){
 message(tracks[i].temporary?'浏览器未能保存，此曲只在本次打开时可用。':'');
 src=URL.createObjectURL(tracks[i].file);audio.src=src;
 if(auto)play();
 }else{audio.removeAttribute('src');audio.load();message('还没有装入磁带。')}
 draw();
}
$('#add').onclick=()=>$('#picker').click();
$('#picker').onchange=async e=>{
 const files=Array.from(e.target.files);
 e.target.value='';
 await openDB;
 let first=-1;
 $('#add').disabled=true;
 for(const file of files){
 const id=JSON.stringify([file.name,file.size,file.lastModified]);
 if(tracks.some(t=>t.id===id))continue;
 const track={id,name:file.name.replace(/\.[^.]+$/,''),file,order:Date.now()+tracks.length};
 track.temporary=!await save('put',track);
 if(first<0)first=tracks.length;
 tracks.push(track);
 }
 $('#add').disabled=false;
 if(first>=0){if(audio.paused)select(first,false);else draw()}
 else if(files.length)message('所选歌曲已在收藏中。');
};
$('#play').onclick=()=>audio.paused?play():audio.pause();
$('#prev').onclick=()=>select((current+tracks.length-1)%tracks.length,true);
$('#next').onclick=()=>select((current+1)%tracks.length,true);
audio.onended=()=>{if(current<tracks.length-1)select(current+1,true)};
audio.onloadedmetadata=()=>{
 if(Number.isFinite(audio.duration)){$('#length').textContent=time(audio.duration);$('#seek').disabled=false}
};
audio.ontimeupdate=()=>{
 $('#elapsed').textContent=time(audio.currentTime);
 if(audio.duration)$('#seek').value=1000*audio.currentTime/audio.duration
};
$('#seek').oninput=e=>{audio.currentTime=e.target.value*audio.duration/1000};
audio.onplay=()=>{setIcon('#play','pause','暂停');document.body.classList.add('playing')};
audio.onpause=()=>{setIcon('#play','tri','播放');document.body.classList.remove('playing')};
audio.onerror=()=>{if(audio.hasAttribute('src'))message('音频无法读取，请换一种格式。')};
openDB.then(()=>select(tracks.length?0:-1,false));
route();
document.body.classList.add('desk-ready');
