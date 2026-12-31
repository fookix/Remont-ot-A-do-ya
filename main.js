'use strict';
const byId=id=>document.getElementById(id),form=byId('brief'),ready=byId('ready'),message=byId('message'),feedback=byId('feedback'),details=byId('detail'),boxes=[...form.querySelectorAll('input[type=checkbox]')],key='fookix:repair:v4:'+new URL('./',location.href).pathname,draftKey=key+':draft',incomingKey=key+':incoming',measured=byId('measured'),measuredText=byId('measuredText'),clear=byId('clearDraft');
let measurement=null;
function load(k){try{const raw=sessionStorage.getItem(k);return raw?JSON.parse(raw):null}catch{return null}}
function store(k,v){try{sessionStorage.setItem(k,JSON.stringify(v))}catch{}}
function forget(k){try{sessionStorage.removeItem(k)}catch{}}
function invalidate(){ready.hidden=true;feedback.textContent='';byId('copied').textContent=''}
function values(){return boxes.filter(c=>c.checked).map(c=>c.value)}
function refresh(){
 measured.hidden=!measurement;
 if(measurement)measuredText.textContent=measurement.summary+(measurement.note?'\nЗаметка по обмеру: '+measurement.note:'');else measuredText.textContent='';
 const n=values().length;
 byId('selectionNote').textContent=n===0?'Можно выбрать несколько работ.':n===1?'Выбрана 1 работа.':'Выбрано '+n+' работы.';
 clear.hidden=!measurement&&!n&&!details.value.trim();
}
function persist(){const v={jobs:values(),details:details.value,measurement};if(v.jobs.length||v.details||v.measurement)store(draftKey,v);else forget(draftKey);refresh()}
function recover(){
 const saved=load(draftKey)||{};
 boxes.forEach(c=>c.checked=Array.isArray(saved.jobs)&&saved.jobs.includes(c.value));
 details.value=typeof saved.details==='string'?saved.details.slice(0,800):'';
 measurement=saved.measurement&&typeof saved.measurement.summary==='string'?saved.measurement:null;
 const imported=load(incomingKey);
 if(imported&&typeof imported.summary==='string'){measurement=imported;forget(incomingKey);persist();feedback.textContent='Обмер добавлен. Ваши выбранные работы и описание не изменились.'}
 refresh()
}
form.addEventListener('input',()=>{if(message===document.activeElement)return;invalidate();persist()});
byId('removeMeasure').addEventListener('click',()=>{measurement=null;invalidate();persist();details.focus();feedback.textContent='Обмер убран из обращения.';});
clear.addEventListener('click',()=>{boxes.forEach(c=>c.checked=false);details.value='';measurement=null;message.value='';invalidate();forget(draftKey);forget(incomingKey);refresh();boxes[0].focus();feedback.textContent='Черновик очищен.';});
form.addEventListener('submit',e=>{
 e.preventDefault();const jobs=values(),notes=details.value.trim();
 if(!jobs.length&&!notes&&!measurement){feedback.textContent='Выберите хотя бы одну работу или опишите её своими словами.';boxes[0].focus();return;}
 const m=['Здравствуйте!',jobs.length?'Планирую '+jobs.join(', ')+'.':'Хочу уточнить по ремонту.',notes,measurement?measurement.summary:'',measurement?.note?'Заметка по обмеру: '+measurement.note:'','Подскажите, берётесь ли за такую работу? Что нужно прислать для оценки?'].filter(Boolean).join('\n\n');
 message.value=m;byId('mail').href='mailto:?subject='+encodeURIComponent('Вопрос о ремонте')+'&body='+encodeURIComponent(m);
 ready.hidden=false;byId('readyTitle').focus({preventScroll:true});ready.scrollIntoView({block:'nearest',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
});
byId('copy').addEventListener('click',async()=>{const status=byId('copied');try{await navigator.clipboard.writeText(message.value);status.textContent='Текст скопирован.'}catch{message.focus();message.select();status.textContent='Текст выделен. Скопируйте его через меню или Ctrl+C.'}});
document.querySelectorAll('a[href="#contact"]').forEach(a=>a.addEventListener('click',()=>{
 if(a.dataset.startWork){
  const box=boxes.find(b=>b.value===a.dataset.startWork);
  if(box&&!box.checked){box.checked=true;invalidate();persist()}
 }
 // Normal anchor scrolling and keyboard focus; selected work, existing draft and obмер survive.
 setTimeout(()=>byId('form-title').focus({preventScroll:true}),0);
}));
recover();window.addEventListener('pageshow',e=>{if(e.persisted){invalidate();recover()}});
