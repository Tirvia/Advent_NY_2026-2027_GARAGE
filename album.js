'use strict';
const $=q=>document.querySelector(q);
const dialog=$('dialog'), content=$('#content');
let current=0;
function add(parent,type,text){
  const node=document.createElement(type);
  if(text) node.textContent=text;
  parent.append(node);
  return node;
}
for(let i=0;i<27;i++){
  const lamp=add($('.lights'),'i');
  lamp.style.setProperty('--delay',i*0.12+'s');
  lamp.style.transform='translateY('+Math.sin(i*Math.PI/26)*14+'px)';
}
stories.forEach((s,i)=>{
  const button=add($('#windows'),'button');
  button.setAttribute('aria-label','Открыть окошко · '+s.name+', '+s.city);
  const photo=add(button,'img');
  photo.alt='';
  photo.src='media/'+s.code+'.webp';
  add(button,'b',String(i+1).padStart(2,'0'));
  add(button,'small',s.city);
  add(button,'strong',s.name);
  add(button,'span','↗').setAttribute('aria-hidden','true');
  button.onclick=()=>openStory(i);
});
function clearStory(){
  content.querySelectorAll('video').forEach(v=>{v.pause();v.removeAttribute('src');v.load()});
  content.replaceChildren();
}
function openStory(index){
  current=(index+stories.length)%stories.length;
  const s=stories[current];
  clearStory();
  $('#team').textContent=s.name;
  $('#city').textContent=s.city;
  $('#position').textContent=(current+1)+' / '+stories.length;
  for(const key of ['task','result']){
    const item=s[key];
    if(!item)continue;
    const block=add(content,'section');
    add(block,'small',key==='task'?(s.from?'Задание от команды «'+s.from+'»':'Новогоднее задание'):s.task?'Ответ команды':'Поздравление');
    if(item.title) add(block,'h3',item.title);
    if(item.body) add(block,'p',item.body);
    if(item.file){
      const video=item.file.endsWith('.mp4');
      const el=add(block,video?'video':'img');
      if(video){
        el.controls=true;el.playsInline=true;el.preload='metadata';
        el.setAttribute('aria-label',s.name+' · '+block.firstChild.textContent);
        el.onplay=()=>content.querySelectorAll('video').forEach(other=>{if(other!==el)other.pause()});
      }else el.alt='Открытка команды «'+s.name+'»';
      el.src='media/'+item.file;
      el.onerror=()=>{
        if(!el.hasAttribute('src'))return;
        const link=add(block,'a','Открыть файл отдельно');
        link.href=el.src;
      };
    }
  }
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
}
$('#prev').onclick=()=>openStory(current-1);
$('#next').onclick=()=>openStory(current+1);
$('#close').onclick=()=>dialog.close();
dialog.onclose=clearStory;
dialog.onclick=e=>{if(e.target===dialog && !dialog.matches(':hover'))dialog.close()};
dialog.onkeydown=e=>{
  if(e.target.tagName==='VIDEO')return;
  if(e.key==='ArrowRight')openStory(current+1);
  if(e.key==='ArrowLeft')openStory(current-1);
};
