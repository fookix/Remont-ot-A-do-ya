'use strict';
(()=>{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const defaults={length:4.2,width:3.4,height:2.7,doorW:.9,doorH:2.1,windowW:1.4,windowH:1.4};
const fmt=n=>Number(n.toFixed(2)).toLocaleString('ru-RU',{maximumFractionDigits:2}).replaceAll('\u00a0',' '),cash=n=>Math.round(n).toLocaleString('ru-RU')+' ₽',range=(a,b)=>cash(a).replace(' ₽','')+'–'+cash(b);
const stages=[{name:'Демонтаж',note:'Снять старые покрытия',icon:'<path d="M9 3l8 8-4 4-3-3-8 8-3-3 8-8-3-3z" fill="none" stroke="currentColor" stroke-width="1.7"/>'},{name:'Подготовка',note:'Проверить основание',icon:'<path d="M2 18l16-15 2 17zM11 10l5 5" fill="none" stroke="currentColor" stroke-width="1.7"/>'},{name:'Отделка',note:'Новые поверхности',icon:'<path d="M2 2h17v7H2zM19 5h3v7h-10v8m0-8v8" fill="none" stroke="currentColor" stroke-width="1.7"/>'}];
const data=[
 ['oldfloor',0,'Снять старое покрытие пола','floor','м²',150,300,'auto','Определить тип покрытия и состояние основания.'],
 ['wallpaper',0,'Снять обои','walls','м²',100,220,'auto','Проверить несколько слоёв, клей и прочность основания.'],
 ['baseboard',0,'Снять плинтус','base','м',50,110,'auto','Проверить способ крепления и материал.'],
 ['wallprep',1,'Заделать дефекты и выровнять стены','walls','м²',380,850,'unknown','Проверить трещины, отслоения, геометрию и площадь, требующую выравнивания.'],
 ['floorprep',1,'Выровнять основание пола','floor','м²',350,750,'unknown','Померить перепад высот, проверить прочность и влажность основания.'],
 ['prime',1,'Грунтовать стены и потолок','allpaint','м²',80,150,'auto','Согласовать число проходов и тип грунта.'],
 ['ceiling',2,'Покрасить потолок','floor','м²',250,500,'auto','Проверить покрытие и необходимость шпаклёвки.'],
 ['paint',2,'Покрасить стены','walls','м²',300,650,'auto','Согласовать краску, число слоёв, цвет.'],
 ['laminate',2,'Уложить ламинат','floor','м²',400,700,'auto','Согласовать подложку и направление укладки.'],
 ['newbase',2,'Поставить плинтус','base','м',180,350,'auto','Уточнить число углов, стыков и порогов.']
].map(a=>({id:a[0],stage:a[1],title:a[2],source:a[3],unit:a[4],lo:a[5],hi:a[6],initial:a[7],state:a[7],question:a[8],qty:0}));
let geo={...defaults},metrics={},geometryValid=true,model=null;
function rounded(n){return Math.round(n*100)/100}
function metricsFor(g){const cm=k=>Math.round(g[k]*100),l=cm('length'),w=cm('width'),h=cm('height'),dw=cm('doorW'),dh=cm('doorH'),ww=cm('windowW'),wh=cm('windowH'),toArea=x=>Math.floor((x+50)/100)/100;let floor=toArea(l*w),walls=toArea(2*(l+w)*h-dw*dh-ww*wh),base=(2*(l+w)-dw)/100;return {floor,walls,base,allpaint:rounded(floor+walls)}}
function floorDrawing(){
 const g=geo,mobile=matchMedia('(max-width:720px)').matches,k=Math.min(mobile?47:36,(mobile?258:285)/g.length,195/g.width),w=g.length*k,h=g.width*k,x=(mobile?183:183)-w/2,y=136-h/2,door=g.doorW*k,win=g.windowW*k,dx=x+Math.min(w-door,Math.max(0,w*.76-door/2)),wx=x+Math.min(w-win,Math.max(0,w*.48-win/2));
 const color='#323232',blue='#616161';
 const lines='<defs><pattern id="wood" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 0v14m7-7v7M0 7h14" fill="none" stroke="#c0c0c0" stroke-width=".7"/></pattern><marker id="tick" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M1 7L7 1" stroke="#616161" stroke-width="1.5"/></marker></defs>';
 const dim=(x1,y1,x2,y2,text,rot=false)=>'<path d="M'+x1+' '+y1+'L'+x2+' '+y2+'" fill="none" stroke="'+blue+'" marker-start="url(#tick)" marker-end="url(#tick)"/><text x="'+((x1+x2)/2+(rot?-8:0))+'" y="'+((y1+y2)/2-(rot?0:6))+'" font-size="'+(mobile?14:12)+'" fill="'+blue+'" text-anchor="middle"'+(rot?' transform="rotate(-90 '+((x1+x2)/2-8)+' '+((y1+y2)/2)+')"':'')+'>'+text+'</text>';
 let art=lines+'<g stroke-linejoin="miter"><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="#e2e2e2"/><rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" fill="url(#wood)" stroke="'+color+'" stroke-width="6"/><path d="M'+wx+' '+y+'h'+win+'" stroke="#f4f4f4" stroke-width="9"/><path d="M'+wx+' '+(y-2)+'h'+win+'m-'+win+' 4h'+win+'" stroke="'+blue+'" stroke-width="2"/>';
 art+='<path d="M'+dx+' '+(y+h)+'h'+door+'" stroke="#f4f4f4" stroke-width="9"/><path d="M'+(dx+door)+' '+(y+h)+'v-'+door+'" fill="none" stroke="'+color+'" stroke-width="2"/><path d="M'+dx+' '+(y+h)+'A'+door+' '+door+' 0 0 1 '+(dx+door)+' '+(y+h-door)+'" fill="none" stroke="#858585" stroke-dasharray="3 3"/>';
 art+=dim(x,y-23,x+w,y-23,fmt(g.length)+' м')+dim(x-22,y,x-22,y+h,fmt(g.width)+' м',true);
 let extension='<path d="M'+x+' '+(y-31)+'v27M'+(x+w)+' '+(y-31)+'v27M'+(x-29)+' '+y+'h24m-24 '+h+'h24" stroke="'+blue+'" fill="none"/>';
 art+=extension+'<text x="'+(x+w/2)+'" y="'+(y+h/2-4)+'" font-size="12" fill="'+color+'" text-anchor="middle">ПОЛ</text><text x="'+(x+w/2)+'" y="'+(y+h/2+20)+'" font-size="24" font-weight="700" fill="'+color+'" text-anchor="middle">'+fmt(metrics.floor)+' м²</text>';
 // The four sides match the unfolding, clockwise from door-side bottom edge.
 for(const [label,cx,cy] of [['A',x+w*.18,y+h+16],['B',x+w+15,y+h/2],['C',x+w*.15,y-10],['D',x-13,y+h/2]])art+='<text x="'+cx+'" y="'+cy+'" fill="#626262" font-weight="700" font-size="'+(mobile?13:11)+'" text-anchor="middle">'+label+'</text>';
 if(!mobile)art+='<path d="M411 60v132m-5-129 5-3 5 3m-5 4v-7" stroke="'+blue+'" fill="none"/><text x="411" y="53" text-anchor="middle" fill="'+blue+'" font-size="12" font-weight="700">C</text><text x="411" y="206" text-anchor="middle" fill="'+blue+'" font-size="12" font-weight="700">A</text><path d="M384 85h53M384 142h53" stroke="#b3b3b3" stroke-dasharray="3 4"/><text x="411" y="99" font-size="10" fill="#6d6d6d" text-anchor="middle">окно</text><text x="411" y="156" font-size="10" fill="#6d6d6d" text-anchor="middle">дверь</text>';
 const bar=k,barX=mobile?270:356;art+='<path d="M'+barX+' 248h'+bar+'m-'+bar+' -4v8m'+bar+' -8v8" fill="none" stroke="'+color+'" stroke-width="2"/><text x="'+(barX+bar/2)+'" y="264" text-anchor="middle" font-size="11" fill="'+color+'">1 м</text></g>';
 return art;
}
function wallDrawing(){
 const g=geo,ls=[g.length,g.width,g.length,g.width],span=2*(g.length+g.width),mobile=matchMedia('(max-width:720px)').matches,ww=mobile?420:675,k=Math.min(mobile?338/(g.length+g.width):590/span,mobile?29:37),height=g.height*k;
 const startX=(ww-(mobile?(g.length+g.width):span)*k-(mobile?8:24))/2;
 let x=startX,y=mobile?102-height/2:156-height/2,art='<defs><pattern id="wallhatch" width="7" height="7" patternTransform="rotate(45)" patternUnits="userSpaceOnUse"><path d="M0 0v7" fill="none" stroke="#b9b9b9" stroke-width=".6"/></pattern></defs>';
 const fills=['#dddddd','#ececec','#dddddd','#ececec'];
 ls.forEach((l,i)=>{
 if(mobile&&i===2){x=startX;y=242-height/2}
 const width=l*k;let x1=x+width;
 art+='<g><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="'+fills[i]+'" stroke="#484848" stroke-width="1.8"/><rect x="'+x+'" y="'+y+'" width="'+width+'" height="'+height+'" fill="url(#wallhatch)"/><path d="M'+x+' '+(y+height+8)+'H'+x1+'" stroke="#616161"/><path d="M'+(x-3)+' '+(y+height+12)+'l6 -8m'+(width-6)+' 8l6 -8" fill="none" stroke="#616161"/><text x="'+(x+width/2)+'" y="'+(y+height+24)+'" text-anchor="middle" fill="#616161" font-size="12">'+fmt(l)+' м</text><text x="'+(x+width/2)+'" y="'+(y-12)+'" font-size="13" fill="#323232" font-weight="700" text-anchor="middle">'+['A','B','C','D'][i]+'</text>';
 if(i===0){let dw=g.doorW*k,dh=g.doorH*k,dx=x+Math.min(width-dw,Math.max(0,width*.76-dw/2));art+='<path d="M'+dx+' '+(y+height)+'v-'+dh+'h'+dw+'v'+dh+'" fill="#f4f4f4" stroke="#5f5f5f" stroke-width="1.6"/><text x="'+(dx+dw/2)+'" y="'+(y+height-dh/2)+'" fill="#5f5f5f" font-size="10" text-anchor="middle">'+fmt(g.doorW)+'</text>'}
 if(i===2){let ww=g.windowW*k,wh=g.windowH*k,wx=x+Math.min(width-ww,Math.max(0,width*.48-ww/2)),wy=y+(height-wh)*.45;art+='<rect x="'+wx+'" y="'+wy+'" width="'+ww+'" height="'+wh+'" fill="#f4f4f4" stroke="#616161" stroke-width="1.5"/><path d="M'+(wx+ww/2)+' '+wy+'v'+wh+'M'+wx+' '+(wy+wh/2)+'h'+ww+'" stroke="#999999" stroke-width="1"/>'}
 art+='</g>';x=x1+8;
 });
 const firstY=mobile?102-height/2:156-height/2,dx=startX-14;
 art+='<path d="M'+dx+' '+firstY+'v'+height+'" stroke="#616161" stroke-width="1.4"/><text x="'+(dx-4)+'" y="'+(firstY+height/2)+'" font-size="'+(mobile?14:12)+'" fill="#616161" text-anchor="middle" transform="rotate(-90 '+(dx-4)+' '+(firstY+height/2)+')">'+fmt(g.height)+' м</text>';
 if(!mobile){art+='<g fill="#626262" font-size="12"><text x="25" y="38">A–D · четыре внутренние стороны</text><text x="25" y="259">Стены без площади окна и двери</text></g><text x="650" y="48" text-anchor="end" font-size="25" font-weight="700" fill="#323232">'+fmt(metrics.walls)+' м²</text>'}
 return art;
}
function getGeometry(){
 const next={},bad=[];
 Object.keys(defaults).forEach(k=>{const e=$('#'+k),n=e.valueAsNumber,ok=Number.isFinite(n)&&n>=Number(e.min)&&n<=Number(e.max)&&Math.abs(n*100-Math.round(n*100))<1e-6;e.setAttribute('aria-invalid',String(!ok));if(!ok){bad.push(e.labels[0].textContent.trim()+': '+e.min+'–'+e.max+' м')}else next[k]=rounded(n)});
 if(bad.length){geometryValid=false;$('#floorArea').textContent=$('#wallArea').textContent=$('#baseLength').textContent='—';$('#geometryError').textContent='Проверьте размеры. '+bad.join('; ')+'. До двух знаков после запятой. Расчёт приостановлен.';return}
 geometryValid=true;geo=next;$('#geometryError').textContent='';metrics=metricsFor(geo);
 $('#floorArea').textContent=fmt(metrics.floor)+' м²';$('#wallArea').textContent=fmt(metrics.walls)+' м²';$('#baseLength').textContent=fmt(metrics.base)+' м';
 $('#doorSize').textContent='Дверь A · '+fmt(geo.doorW)+' × '+fmt(geo.doorH)+' м';$('#windowSize').textContent='Окно C · '+fmt(geo.windowW)+' × '+fmt(geo.windowH)+' м';$('#openingSummary').textContent='Дверь '+fmt(geo.doorW)+'×'+fmt(geo.doorH)+' м · окно '+fmt(geo.windowW)+'×'+fmt(geo.windowH)+' м';
 let narrow=matchMedia('(max-width:720px)').matches;$('#plan').setAttribute('viewBox',narrow?'0 0 360 275':'0 0 460 288');$('#wall').setAttribute('viewBox',narrow?'0 0 420 318':'0 0 675 288');$('#plan').innerHTML=floorDrawing();$('#plan').setAttribute('aria-label','План комнаты '+fmt(geo.length)+' на '+fmt(geo.width)+' метра. Пол '+fmt(metrics.floor)+' квадратных метров.');
 $('#wall').innerHTML=wallDrawing();$('#wall').setAttribute('aria-label','Четыре стороны комнаты A–D, высота '+fmt(geo.height)+' метра. Стены без проёмов '+fmt(metrics.walls)+' квадратных метров.');
 Object.keys(defaults).forEach(k=>$('#'+k).setAttribute('aria-invalid','false'))
}
function rowMarkup(r,i){return '<div class="work-row" data-id="'+r.id+'"><span class="line-n">'+String(i+1).padStart(2,'0')+'</span><div class="work-name"><label for="state-'+r.id+'">'+r.title+'</label><small class="source-label">'+({floor:'Площадь пола / потолка',walls:'Площадь стен',base:'Метраж плинтуса',allpaint:'Стены + потолок'}[r.source])+'</small></div><label class="sr" for="state-'+r.id+'">Способ определения количества: '+r.title+'</label><select class="state-select" id="state-'+r.id+'"><option value="auto">По обмеру</option><option value="manual">Вручную</option><option value="unknown">Уточнить</option><option value="off">Не нужно</option></select><label class="qty-field"><span class="sr">Количество: '+r.title+', '+r.unit+'</span><input id="qty-'+r.id+'" type="number" value="0" min=".01" max="1000" step=".01" inputmode="decimal"><span>'+r.unit+'</span></label><div class="unit-price">'+r.lo+'–'+r.hi+' <small>₽/'+r.unit+'</small></div><output class="row-sum" id="sum-'+r.id+'">—</output><div class="local-compare" hidden><span>К варианту А · вся ведомость</span><output role="status" class="local-delta">—</output></div></div>'}
$('#worklist').innerHTML=stages.map((st,i)=>'<section class="stage" aria-labelledby="stage-'+i+'"><div class="stage-heading"><svg viewBox="-2 -1 26 26" width="26" height="26" aria-hidden="true">'+st.icon+'</svg><b class="roman">'+['I','II','III'][i]+'</b><h3 id="stage-'+i+'">'+st.name+'</h3><span class="stage-description">'+st.note+'</span><b id="subtotal-'+i+'" class="subtotal">—</b></div><div class="columns" aria-hidden="true"><span>№</span><span>Работа</span><span>Количество</span><span>Объём</span><span>Ставка</span><span>Сумма</span></div>'+data.filter(r=>r.stage===i).map(r=>rowMarkup(r,data.indexOf(r))).join('')+'</section>').join('');
let baseline=null,lastEdited=null;
function syncLocal(){
 const compact=getComputedStyle($('#baseSave').closest('.compare-est')).position!=='sticky';document.body.classList.toggle('compact-comparison',compact);
 for(const row of $$('.work-row')){
  const out=row.querySelector('.local-compare'),shown=compact&&baseline!==null&&lastEdited===row.dataset.id;
  row.classList.toggle('has-local',shown);out.hidden=!shown;
  if(shown){const val=model?.valid?$('#deltaVal').textContent:'Проверьте данные';const el=out.querySelector('.local-delta');if(el.textContent!==val)el.textContent=val}
 }
}
function revealLocal(control){
 const local=control.closest('.work-row')?.querySelector('.local-compare');if(!local||local.hidden)return;
 const a=control.getBoundingClientRect(),z=local.getBoundingClientRect(),h=window.innerHeight,top=Math.min(a.top,z.top),bottom=Math.max(a.bottom,z.bottom);
 if(bottom-top>=h-12)return;
 if(bottom>h-8)window.scrollBy({top:bottom-h+8,behavior:'instant'});
 else if(top<0)window.scrollBy({top:top-8,behavior:'instant'});
}
function compareVals(){const b=$('#baselineVal'),v=$('#variantVal'),d=$('#deltaVal');$('#baseSave').disabled=!model?.valid;$('#compareExport').disabled=!baseline||!model?.valid;v.textContent=model?.valid?$('#topTotal').textContent:'Исправьте данные';b.textContent=baseline?baseline.range:'Не сохранён';if(!baseline||!model?.valid){d.textContent='—';syncLocal();return}const sign=x=>(x>0?'+':x<0?'−':'')+Math.abs(x).toLocaleString('ru-RU')+' ₽';d.textContent=sign(model.lo-baseline.lo)+' / '+sign(model.hi-baseline.hi);syncLocal()}
function update(){
 getGeometry();let mins=[0,0,0],maxs=[0,0,0],known=0,unknown=[],invalid=[],all=0;
 for(const r of data){const state=$('#state-'+r.id),input=$('#qty-'+r.id),output=$('#sum-'+r.id),row=state.closest('.work-row');
  state.value=r.state;input.disabled=r.state!=='manual';row.dataset.state=r.state;input.setAttribute('aria-invalid','false');if(r.state==='auto'){r.qty=metrics[r.source]||0;input.value=geometryValid?r.qty:''}
  if(r.state==='unknown'){input.value='';output.textContent='Без оценки';unknown.push(r);all++;continue}
  if(r.state==='off'){input.value='';output.textContent='—';continue}
  all++;
  if(r.state==='manual'){r.qty=input.valueAsNumber;const valid=Number.isFinite(r.qty)&&r.qty>=.01&&r.qty<=1000&&Math.abs(r.qty*100-Math.round(r.qty*100))<1e-6;input.setAttribute('aria-invalid',String(!valid));if(!valid){invalid.push(r);output.textContent='Проверьте';continue}}
  if(!geometryValid&&r.state==='auto'){output.textContent='—';continue}
  const cents=Math.round(r.qty*100),lo=Math.floor((cents*r.lo+50)/100),hi=Math.floor((cents*r.hi+50)/100);mins[r.stage]+=lo;maxs[r.stage]+=hi;known++;r.sum=[lo,hi];output.textContent=range(lo,hi);
 }
 const lo=mins.reduce((a,b)=>a+b,0),hi=maxs.reduce((a,b)=>a+b,0),valid=geometryValid&&!invalid.length;
 stages.forEach((v,i)=>{$('#subtotal-'+i).textContent=valid?range(mins[i],maxs[i]):'—'});
 $('#topTotal').textContent=$('#bottomTotal').textContent=valid?(known?range(lo,hi):'Нет оценённых работ'):'Проверьте данные';
 $('#topUnknown').textContent=unknown.length+' из '+all+' позиций без расчёта'+(invalid.length?' · ошибка ввода':'');
 $('#coverage').textContent='Оценены '+known+' из '+all+' выбранных позиций. '+(unknown.length?'Неизвестные работы могут увеличить сумму после осмотра.':'Неизвестные дефекты всё равно требуют осмотра.');
 $('#unknowns').replaceChildren(...(unknown.length?unknown.map(r=>{const li=document.createElement('li'),strong=document.createElement('strong');strong.textContent=r.title;li.append(strong,document.createTextNode(': '+r.question));return li}):[Object.assign(document.createElement('li'),{textContent:'Все выбранные позиции имеют количество. Мастер всё равно должен проверить состояние комнаты.'})]));
 $('#save').disabled=$('#print').disabled=!valid;
 model={valid,lo,hi,known,all,unknown,mins,maxs};compareVals();
 $('#result').textContent=invalid.length?'Введите объём от 0,01 до 1 000, не больше двух знаков после запятой, или выберите «Уточнить».':'';
}
function reset(){
 lastEdited=null;Object.keys(defaults).forEach(k=>$('#'+k).value=defaults[k]);$('#comment').value='';$('#printNote').textContent='—';
 for(const r of data){r.state=r.initial;$('#state-'+r.id).value=r.initial}
 update()
}
for(const r of data){
 const state=$('#state-'+r.id),input=$('#qty-'+r.id);
 state.addEventListener('change',()=>{lastEdited=r.id;r.state=state.value;if(r.state==='manual'){input.value=metrics[r.source]||''}update();revealLocal(state)});
 input.addEventListener('input',()=>{lastEdited=r.id;update();revealLocal(input)})
}
Object.keys(defaults).forEach(k=>$('#'+k).addEventListener('input',()=>{lastEdited=null;update()}));
$('#reset').addEventListener('click',reset);$('#comment').addEventListener('input',()=>{$('#result').textContent='';$('#printNote').textContent=$('#comment').value.trim()||'—'});
function download(){
 const m=model;if(!m||!m.valid)return;
 const lines=['РЕМОНТ ОТ А ДО Я / ВЕДОМОСТЬ КОМНАТЫ','Демонстрационная модель, условные ставки работ. Не заказ, не оферта.','',
 'Размеры: '+fmt(geo.length)+' × '+fmt(geo.width)+' × '+fmt(geo.height)+' м','Дверь: '+fmt(geo.doorW)+' × '+fmt(geo.doorH)+' м; окно: '+fmt(geo.windowW)+' × '+fmt(geo.windowH)+' м.','Пол и потолок: '+fmt(metrics.floor)+' м²; стены без проёмов: '+fmt(metrics.walls)+' м²; плинтус: '+fmt(metrics.base)+' м.',''];
 for(let i=0;i<stages.length;i++){lines.push((i+1)+'. '+stages[i].name);for(const r of data.filter(d=>d.stage===i)){lines.push('• '+r.title+' — '+(r.state==='off'?'не нужно':r.state==='unknown'?'уточнить: '+r.question:fmt(r.qty)+' '+r.unit+' × '+r.lo+'–'+r.hi+' ₽/'+r.unit+' = '+range(...r.sum)+(r.state==='manual'?' (введено вручную)':' (по обмеру)')+'.'))}lines.push('Условно по этапу: '+range(m.mins[i],m.maxs[i]),'')}
 lines.push('Известные работы: '+range(m.lo,m.hi),'Оценены '+m.known+' из '+m.all+' выбранных позиций. Без оценки: '+m.unknown.length+'.','Материалы, вывоз мусора, доставка, электрика и сантехника не включены. Неизвестные работы — после осмотра.','','Заметка: '+($('#comment').value.trim()||'—'),'','Проверьте все количества и ставки с исполнителем по фактическому замеру.');
 const a=document.createElement('a'),u=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));a.href=u;a.download='Ведомость-комнаты.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),20000);$('#result').textContent='Файл ведомости готов к скачиванию.';
}
function snapshot(){return {range:$('#topTotal').textContent,lo:model.lo,hi:model.hi,known:model.known,all:model.all,geom:[geo.length,geo.width,geo.height].map(fmt).join(' × ')+' м',items:data.map(r=>r.title+': '+(r.state==='off'?'не нужно':r.state==='unknown'?'уточнить':fmt(r.qty)+' '+r.unit+' = '+range(...r.sum)))}}
const cmp=$('.compare-est'),measurePanel=()=>{cmp.classList.toggle('tall',cmp.offsetHeight>innerHeight*.32);syncLocal()};if(window.ResizeObserver)new ResizeObserver(measurePanel).observe(cmp);window.addEventListener('resize',measurePanel);$('#baseSave').onclick=()=>{if(!model?.valid)return;baseline=snapshot();lastEdited=null;compareVals();$('#cmpStatus').textContent='Исходный вариант сохранён для сравнения в этой вкладке.'};
$('#compareExport').onclick=()=>{if(!model?.valid||!baseline)return;const cur=snapshot(),lines=['СРАВНЕНИЕ ДВУХ ВЕДОМОСТЕЙ','Демонстрационные ставки работ без материалов. Это не смета подрядчика.','',...['А','Б'].flatMap((l,i)=>{const v=i?cur:baseline;return ['Вариант '+l+': '+v.geom,'Оценено '+v.known+' из '+v.all+' выбранных работ.',...v.items,'Итого: '+v.range,'']}),'Разница, нижняя / верхняя граница: '+$('#deltaVal').textContent];const u=URL.createObjectURL(new Blob(['\ufeff'+lines.join('\n')],{type:'text/plain;charset=utf-8'})),a=document.createElement('a');a.href=u;a.download='sravnenie-vedomostey.txt';a.click();setTimeout(()=>URL.revokeObjectURL(u),1000);$('#cmpStatus').textContent='Сравнение подготовлено к скачиванию.'};
matchMedia('(max-width:720px)').addEventListener('change',update);$('#save').addEventListener('click',download);$('#print').addEventListener('click',()=>window.print());reset();
})();
{
 // Do not interpolate displayed numbers: exact output appears synchronously and stays in place.
 // A short underline fades only under changed values; rapid edits cancel the previous cue.
 const selector='#floorArea,#wallArea,#baseLength,#topTotal,#bottomTotal,#variantVal,#baselineVal,#deltaVal,.row-sum,.subtotal,.local-delta';
 const previous=new WeakMap(),running=new WeakMap(),reduce=matchMedia('(prefers-reduced-motion: reduce)');
 document.querySelectorAll(selector).forEach(el=>previous.set(el,el.textContent));
 const cue=event=>{
  if(event.type==='input'&&event.target.matches('select'))return;
  if(event.type==='change'&&!event.target.matches('select'))return;
  for(const el of document.querySelectorAll(selector)){
   const old=previous.get(el),next=el.textContent; if(old===next)continue; previous.set(el,next);
   running.get(el)?.cancel();
   if(reduce.matches||!el.animate||!(el.checkVisibility?el.checkVisibility():el.getClientRects().length))continue;
   const a=el.animate([{boxShadow:'inset 0 -2px 0 currentColor'},{boxShadow:'inset 0 -2px 0 transparent'}],{duration:380,easing:'cubic-bezier(.22,.7,.32,1)'});
   running.set(el,a);
  }
 };
 document.addEventListener('input',cue);
 document.addEventListener('change',cue);
 for(const id of ['baseSave','reset'])document.getElementById(id).addEventListener('click',cue);
 reduce.addEventListener('change',e=>{if(e.matches)document.querySelectorAll(selector).forEach(el=>running.get(el)?.cancel())});
}
