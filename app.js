'use strict';
const D=window.RESEARCH_DATA, $=s=>document.querySelector(s);
const P={purple:'#8747da',pink:'#f7a5d4',green:'#06c755',lightgreen:'#85f46c',orange:'#ff8a00',yellow:'#ffd51b',gray:'#FFF7DE',red:'#ff3038'};
// Figma's gradients, applied to individual chart marks (not to entire plot backgrounds).
const ramps={
 [P.orange]:[[0,'#FFF58A'],[33.333,'#FFD51B'],[66.667,'#FF8A00'],[100,'#FF3038']],
 [P.purple]:[[0,'#FFF0F7'],[33.333,'#F7A5D4'],[66.667,'#C87AEB'],[100,'#8747DA']],
 [P.green]:[[0,'#E0FFD9'],[50,'#85F46C'],[100,'#06C755']]
};
const rampCSS=color=>ramps[color]?'linear-gradient(90deg,'+ramps[color].map(([at,c])=>c+' '+at+'%').join(',')+')':color;
let chartId=0;
const S={source:'own',wave:'all',type:'all',year:'all',topic:'stress',pick:null};
const nums=[1,2,3,4,5], count=rows=>rows.reduce((s,r)=>s+r.n,0);
const format=n=>Number(n).toLocaleString('ru-RU',{maximumFractionDigits:2});
const avg=(rows,k)=>count(rows)?rows.reduce((s,r)=>s+r[k]*r.n,0)/count(rows):null;
const num=n=>n===null||Number.isNaN(n)?'—':format(n);
const studentTypes={'Eustress (Positive Stress)':'Эустресс','Distress (Negative Stress)':'Дистресс','No Stress':'Нет стресса'};
const mental={'Yes':'Да','No':'Нет','Possibly':'Возможно',"Don't Know":'Не знаю'};
const interference={'Never':'Никогда','Rarely':'Редко','Sometimes':'Иногда','Often':'Часто','Not applicable to me':'Не применимо'};
const about={own:['Собственные данные','Две волны, 40 интервью. Некоторые участники могли отвечать дважды.'],student:['Студенческая аудитория','Student Stress Monitoring. Шкалы 1–5, 843 записи'],osmi:['Профессиональная среда','OSMI 2017–2021. 1 463 записи с подтверждённой IT-ролью'],compare:['Валидация результатов исследования','Сопоставление источников с разными шкалами']};
const tip=$('#tooltip');
function tooltip(el,text){
  function show(e){tip.textContent=text;tip.hidden=false;let r=el.getBoundingClientRect();const x=e.clientX||r.left+r.width/2,y=e.clientY||r.top;tip.style.left=Math.max(6,Math.min(innerWidth-tip.offsetWidth-6,x+12))+'px';tip.style.top=Math.max(6,Math.min(innerHeight-tip.offsetHeight-6,y+12))+'px'}
  el.addEventListener('pointerenter',show);el.addEventListener('pointermove',show);el.addEventListener('pointerleave',()=>tip.hidden=true);el.addEventListener('focus',show);el.addEventListener('blur',()=>tip.hidden=true);
}
const NS='http://www.w3.org/2000/svg';
function svgEl(tag,attrs={},text=''){let e=document.createElementNS(NS,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,v);if(text)e.textContent=text;return e}
function add(parent,tag,attrs,text){let e=svgEl(tag,attrs,text);parent.append(e);return e}
function paint(s,color){let root=s.tagName==='svg'?s:s.ownerSVGElement;return root?.paintIds?.[color]?'url(#'+root.paintIds[color]+')':color}
function rect(s,x,y,w,h,fill,attr={}){return add(s,'rect',{x,y,width:Math.max(0,w),height:Math.max(0,h),fill:paint(s,fill),...attr})}
function line(s,x1,y1,x2,y2,cl='axis'){add(s,'line',{x1,y1,x2,y2,class:cl})}
function txt(s,x,y,t,anchor='start',extra={}){return add(s,'text',{x,y,'text-anchor':anchor,'pointer-events':'none',...extra},String(t))}
function panel(title,note,legend=[]){
 const card=document.createElement('article');card.className='panel';let h=document.createElement('h3');h.textContent=title;card.append(h);
 let p=document.createElement('p');p.className='note';p.textContent=note;card.append(p);
 if(legend.length){let l=document.createElement('div');l.className='legend';for(const [label,color] of legend){let span=document.createElement('span'),i=document.createElement('i');i.style.background=rampCSS(color);span.append(i,document.createTextNode(label));l.append(span)}card.append(l)}
 let s=svgEl('svg',{viewBox:'0 0 540 190',role:'group','aria-label':title});card.append(s);$('#charts').append(card);
 let defs=add(s,'defs',{}),prefix='chart-'+(++chartId);s.paintIds={};
 for(let [color,stops] of Object.entries(ramps)){let id=prefix+'-'+color.slice(1);s.paintIds[color]=id;let g=add(defs,'linearGradient',{id,x1:'0%',y1:'0%',x2:'100%',y2:'0%'});for(let [at,c] of stops)add(g,'stop',{offset:at+'%','stop-color':c});}
 return s;
}
function mark(e,description,fn,dim=false,selected=false){e.classList.add('mark');if(dim)e.classList.add('dim');if(selected)e.classList.add('selected');e.setAttribute('tabindex','0');e.setAttribute('role','button');e.setAttribute('aria-label',description);tooltip(e,description);e.addEventListener('click',()=>{tip.hidden=true;fn()});e.addEventListener('keydown',ev=>{if(ev.key==='Enter'||ev.key===' '){ev.preventDefault();tip.hidden=true;fn()}});return e}
function setPick(filters,label){let key=JSON.stringify(filters);S.pick=S.pick&&JSON.stringify(S.pick.filters)===key?null:{filters,label};render()}
function activeRows(rows){return S.pick?rows.filter(r=>Object.entries(S.pick.filters).every(([k,v])=>r[k]===v)):rows}
function selectWave(w){S.wave=String(w)===S.wave?'all':String(w);render()}
function filter(name,label,options,value,handler){let l=document.createElement('label');l.className='filter';l.append(document.createTextNode(label+' '));let s=document.createElement('select');s.name=name;for(const [v,t] of options){let o=document.createElement('option');o.value=v;o.textContent=t;if(String(v)===String(value))o.setAttribute('selected','');s.append(o)}s.addEventListener('change',()=>{handler(s.value);S.pick=null;render()});l.append(s);$('#filters').append(l)}
function stats(items){
 $('#stats').replaceChildren();
 for(const [label,value,sub,unit] of items){
  let d=document.createElement('div');d.className='stat';
  let info=document.createElement('div');info.className='stat-info';
  let labelElement=document.createElement('div');labelElement.className='label';labelElement.textContent=label;info.append(labelElement);
  // Preserve only methodological caveats for the other datasets, without visible sublabels.
  if(sub&&(S.source==='own'||(S.source==='osmi'&&label!=='Всего'&&label!=='Выделено')))d.title=sub;
  let quantity=document.createElement('div');quantity.className='stat-quantity';
  let v=document.createElement('div');v.className='value';v.textContent=value;quantity.append(v);
  if(unit){let u=document.createElement('div');u.className='unit';u.textContent=unit;quantity.append(u)}
  d.append(info,quantity);$('#stats').append(d)
 }
}
function grid(s,max,x0=45,x1=525,y0=15,y1=157){for(let i=0;i<=4;i++){let y=y1-(y1-y0)*i/4;line(s,x0,y,x1,y,'gridline');txt(s,x0-6,y+3,format(max*i/4),'end')}line(s,x0,y1,x1,y1)}
function groupedBars(s,labels,sets,max,options={}){
 let x0=45,x1=525,y0=16,y1=138;grid(s,max,x0,x1,y0,y1);let step=(x1-x0)/labels.length;
 labels.forEach((lab,i)=>{let center=x0+(i+.5)*step;txt(s,center,163,lab,'middle');sets.forEach((set,j)=>{let n=set.values[i],h=n/max*(y1-y0),bw=Math.min(35,step*.76/sets.length),x=center-(sets.length*bw)/2+j*bw+1;
 let e=rect(s,x,y1-h,bw-2,h,set.color,{rx:1,'data-motion':'bar:'+i+':'+set.color+':'+sets.slice(0,j).filter(v=>v.color===set.color).length});if(n>0&&set.action)mark(e,`${set.name}. ${lab}: ${format(n)}`,()=>set.action(i),set.selection!==undefined?set.selection!==lab:!!set.dim,set.selection!==undefined?set.selection===lab:!!set.selected);else if(n>0)tooltip(e,`${set.name}. ${lab}: ${format(n)}`);
 if(options.labels&&n>0)txt(s,x+(bw-2)/2,y1-h-6,n,'middle',{'data-value':'','font-size':9});})});if(options.axis)txt(s,285,185,options.axis,'middle');
}
function horizontal(s,items,max){
 const x=items.some(r=>r.label.length>16)?190:120,w=510-x,step=142/items.length;
 items.forEach((r,i)=>{let y=9+i*step;txt(s,x-8,y+13,r.label,'end');let p=x;for(const v of r.values){let ww=v.n/max*w;let e=rect(s,p,y,ww,Math.min(22,step-4),v.color,{'data-row':i,'data-origin':x});if(v.n>0){if(v.action)mark(e,v.tip,v.action,!!v.dim,!!v.selected);else tooltip(e,v.tip);if(ww>22)txt(s,p+ww/2,y+15,v.n,'middle',{'data-value':'','font-weight':400,fill:'#0d0d0d'})}p+=ww;}});
 for(let k=0;k<=4;k++)txt(s,x+w*k/4,168,format(max*k/4),'middle');line(s,x,154,x+w,154);
}
function own(){
 filter('wave','Волна',[['all','Обе волны'],['1','Ноябрь–декабрь'],['2','Февраль–март']],S.wave,v=>S.wave=v);
 let waves=D.own.waves,active=waves.filter(w=>S.wave==='all'||String(w.wave)===S.wave),total=active.reduce((a,w)=>a+w.n,0);
 let mean=active.length===2?23.775:active[0].meanAge,load=active.find(w=>w.exactN);
 stats([['Интервью',format(total),'единица наблюдения'],['Средний возраст',format(mean),'по выбранным волнам','лет'],['Средняя текущая нагрузка',load?format(load.exactMean)+' / 10':'—',load?'7 точных оценок, первая волна':'Нет сопоставимых точных оценок']]);
 $('#selection').textContent=S.wave==='all'?'Обе волны. Нажмите на столбец, чтобы выделить волну на всех графиках':`Выделена волна ${S.wave}. Остальные столбцы приглушены`;
 let legend=[['Волна 1',P.orange],['Волна 2',P.purple]];
 let dim=w=>S.wave!=='all'&&S.wave!==String(w),sel=w=>S.wave===String(w);
 let waveSets=fn=>waves.map((w,j)=>({name:'Волна '+w.wave,color:[P.orange,P.purple][j],values:fn(w),dim:dim(w.wave),selected:sel(w.wave),action:()=>selectWave(w.wave)}));
 let f=['sleep_disruption','concentration_decline','rest_interrupted','stress_or_tension','recovery_practices_used'];
 let s=panel('Проявления перегрузки','Число интервью с упоминанием признака',legend);
 groupedBars(s,['Сон','Концентрация','Отдых','Стресс','Восстановление'],waveSets(w=>f.map(k=>w.features[k][0])),20,{labels:true});
 s=panel('Возрастная структура','Число интервью по возрастным интервалам, лет',legend);
 groupedBars(s,D.own.ageLabels,waveSets(w=>w.ages),20,{labels:true});
 s=panel('Стресс и прерывание отдыха','Количество интервью по волнам',[['Есть',P.green],['Нет',P.purple],['Не зафиксировано',P.gray]]);
 horizontal(s,["stress_or_tension","rest_interrupted"].flatMap((key,i)=>waves.map(w=>({label:(i===0?'Стресс':'Отдых')+', В'+w.wave,values:w.features[key].map((n,j)=>({n,color:[P.green,P.purple,P.gray][j],tip:`Волна ${w.wave}. ${['Есть','Нет','Не зафиксировано'][j]}: ${n}`,action:()=>selectWave(w.wave),dim:dim(w.wave),selected:sel(w.wave)}))}))),20);
 s=panel('Планирование и восстановление','О регулярных паузах спрашивали только во второй волне',[['Есть',P.green],['Нет',P.purple],['Не зафиксировано',P.gray]]);
 let items=waves.map(w=>({label:'Способы, В'+w.wave,values:w.features.recovery_practices_used.map((n,j)=>({n,color:[P.green,P.purple,P.gray][j],tip:`Волна ${w.wave}. ${['Есть','Нет','Не зафиксировано'][j]}: ${n}`,action:()=>selectWave(w.wave),dim:dim(w.wave),selected:sel(w.wave)}))}));
 let w=waves[1];items.push({label:'Паузы, В2',values:w.features.regular_planned_breaks.map((n,j)=>({n,color:[P.green,P.purple,P.gray][j],tip:`Паузы. ${['Есть','Нет','Не зафиксировано'][j]}: ${n}`,action:()=>selectWave(2),dim:dim(2),selected:sel(2)}))});horizontal(s,items,20);
 $('#hint').textContent='Пропуск не означает отсутствие признака. В открытом доступе только сводные данные по волнам.';
}
function series(base,active,key,domain,color,action,name=''){
 const values=rows=>domain.map(v=>count(rows.filter(r=>r[key]===v)));
 const prefix=name?name+'. ':'';
 if(!S.pick)return [{name:name||'Всего',color,values:values(base),action}];
 return [{name:prefix+'В фильтре',color:P.gray,values:values(base),action},
         {name:prefix+'Выделено',color,values:values(active),action}];
}
function selectionLegend(color){return S.pick?[['В фильтре',P.gray],['Выделено',color]]:[]}
function distribution(s,base,active,key,domain,label){
 let max=Math.max(4,...domain.map(v=>count(base.filter(r=>r[key]===v))));max=Math.ceil(max/4)*4;
 groupedBars(s,domain.map(v=>String(v)),series(base,active,key,domain,P.purple,i=>setPick({[key]:domain[i]},label+': '+domain[i])),max,{axis:label});
}
function weightedMedian(rows,k){let n=count(rows);if(!n)return null;let sorted=[...rows].sort((a,b)=>a[k]-b[k]);function at(index){let a=0;for(let r of sorted){a+=r.n;if(a>index)return r[k]}}return (at(Math.floor((n-1)/2))+at(Math.floor(n/2)))/2}
function heatColor(v){if(v===null)return 'transparent';let stops=[[255,245,138],[255,213,27],[255,138,0],[255,48,56]],pos=(v-1)/4*3,i=Math.min(2,Math.floor(pos)),t=pos-i;return 'rgb('+stops[i].map((a,j)=>Math.round(a+(stops[i+1][j]-a)*t)).join(',')+')'}
function student(){
 filter('type','Тип стресса',[['all','Все типы'],...Object.entries(studentTypes)],S.type,v=>S.type=v);
 let base=D.student.filter(r=>S.type==='all'||r.stress_type===S.type),active=activeRows(base);
 stats([[S.pick?'Выделено':'Всего',format(count(active)),'из '+format(count(base))+' после фильтра','записей'],['Средний стресс',num(avg(active,'stress'))+'/5','выбранные записи','баллов'],['Средняя нагрузка',num(avg(active,'overload'))+'/5','выбранные записи','баллов']]);
 $('#selection').textContent=S.pick?'Выделение: '+S.pick.label+'. На остальных графиках выделены соответствующие записи':'Нажмите на пузырёк, столбец или ячейку карты для перекрёстного выделения';
 let s=panel('Нагрузка и стресс','Площадь круга отражает число совпавших ответов');
 const x0=112,x1=512,y0=10,y1=138,dx=(x1-x0)/5,dy=(y1-y0)/5;
 for(let v of nums){let xc=x0+(v-.5)*dx,yc=y1-(v-.5)*dy;txt(s,xc,163,v,'middle');txt(s,x0-9,yc+3,v,'end');line(s,x0,yc,x1,yc,'gridline');line(s,xc,y0,xc,y1,'gridline')}
 line(s,x0,y0,x0,y1);line(s,x0,y1,x1,y1);
 txt(s,(x0+x1)/2,185,'Учебная нагрузка (1–5)','middle');txt(s,3,17,'Стресс (1–5)');
 // Area (not diameter) is proportional to the count; use the full sample as a stable scale.
 const maxN=Math.max(...nums.flatMap(x=>nums.map(y=>count(D.student.filter(r=>r.overload===x&&r.stress===y)))));
 const radius=n=>Math.sqrt(n/maxN)*12;
 for(let x of nums)for(let y of nums){
   let n=count(base.filter(r=>r.overload===x&&r.stress===y)),m=count(active.filter(r=>r.overload===x&&r.stress===y));if(!n)continue;
   let cx=x0+(x-.5)*dx,cy=y1-(y-.5)*dy;
   let bubble=add(s,'circle',{cx,cy,r:radius(n),fill:paint(s,P.orange),'fill-opacity':S.pick&&m<n ? 0.2 : 1,class:'bubble','data-motion':'bubble:'+x+':'+y,'data-count':n});
   mark(bubble,`Нагрузка ${x}, стресс ${y}: ${n} записей${S.pick?'. Выделено '+m:''}`,()=>setPick({overload:x,stress:y},`нагрузка ${x}, стресс ${y}`),false,!!S.pick&&m===n);
   if(S.pick&&m>0&&m<n)add(s,'circle',{cx,cy,r:radius(m),'data-motion':'subset:'+x+':'+y,fill:paint(s,P.orange),'pointer-events':'none'});
 }
 s=panel('Распределение стресса','Число ответов по шкале 1–5',selectionLegend(P.purple));
 distribution(s,base,active,'stress',nums,'Стресс (баллы)');
 s=panel('Нагрузка, отдых и стресс','В ячейке указаны медиана стресса и число ответов');
 const hx=152,hy=4,cw=74,ch=27;
 for(let x of nums)for(let y of nums){let rows=active.filter(r=>r.overload===x&&r.rest_difficulty===y),n=count(rows),v=weightedMedian(rows,'stress'),all=count(base.filter(r=>r.overload===x&&r.rest_difficulty===y));let e=rect(s,hx+(x-1)*cw,hy+(5-y)*ch,cw-2,ch-2,all?heatColor(v):P.gray,{'data-cell':x+4-y});if(all)mark(e,`Нагрузка ${x}, трудности отдыха ${y}: медиана стресса ${num(v)}, n=${n} из ${all}`,()=>setPick({overload:x,rest_difficulty:y},`нагрузка ${x}, трудности отдыха ${y}`),false,!!S.pick&&n===all&&n>0);txt(s,hx+(x-.5)*cw,hy+(5-y)*ch+16,n?num(v)+' / '+n:'—','middle',{'pointer-events':'none','data-value':'','font-size':9});}
 nums.forEach(v=>{txt(s,hx+(v-.5)*cw,163,v,'middle');txt(s,hx-8,hy+(5-v)*ch+16,v,'end')});txt(s,3,17,'Трудности отдыха');txt(s,337,185,'Учебная нагрузка (баллы)','middle');txt(s,3,78,'Стресс');rect(s,8,90,110,12,P.orange);nums.forEach((v,i)=>txt(s,8+i*110/4,128,v,'middle'));
 s=panel('Сон и восстановление','Число ответов по шкале 1–5',S.pick?[['В фильтре',P.gray],['Отдых',P.orange],['Сон',P.purple]]:[['Отдых',P.orange],['Сон',P.purple]]);
 let m=Math.max(4,...nums.map(v=>count(base.filter(r=>r.rest_difficulty===v))),...nums.map(v=>count(base.filter(r=>r.sleep_difficulty===v))));m=Math.ceil(m/4)*4;
 groupedBars(s,nums,[...series(base,active,'rest_difficulty',nums,P.orange,i=>setPick({rest_difficulty:nums[i]},'трудности отдыха: '+nums[i]),'Отдых'),...series(base,active,'sleep_difficulty',nums,P.purple,i=>setPick({sleep_difficulty:nums[i]},'трудности сна: '+nums[i]),'Сон')],m,{axis:'Трудности (баллы)'});
 $('#hint').textContent='';
}
function countPanel(title,note,base,active,key,domain,labels,color=P.purple){
 let s=panel(title,note,selectionLegend(color));
 let m=Math.max(4,...domain.map(v=>count(base.filter(r=>r[key]===v))));m=Math.ceil(m/4)*4;
 groupedBars(s,domain.map(v=>labels[v]||String(v)),series(base,active,key,domain,color,i=>setPick({[key]:domain[i]},labels[domain[i]]||String(domain[i]))),m,{axis:'Количество записей'});
}
function osmi(){
 filter('year','Год',[['all','2017–2021'],...[2017,2018,2019,2020,2021].map(y=>[String(y),String(y)])],S.year,v=>S.year=v);
 let base=D.osmi.filter(r=>S.year==='all'||r.year===Number(S.year)),active=activeRows(base);
 stats([[S.pick?'Выделено':'Всего',format(count(active)),'из '+format(count(base))+' после фильтра','записей'],['Самоотчёт «Да»',count(active)?format(count(active.filter(r=>r.mental_health==='Yes'))/count(active)*100)+'%':'—','текущее психическое расстройство'],['Влияние «Часто»',format(count(active.filter(r=>r.interference_untreated==='Often'))),'ответы без эффективного лечения']]);
 $('#selection').textContent=S.pick?'Выделение: '+S.pick.label+'. Остальные графики пересчитаны':'Выберите категорию на любом графике';
 countPanel('Распределение по годам','Количество записей с подтверждённой IT-ролью',base,active,'year',[2017,2018,2019,2020,2021],{},P.green);
 countPanel('Самооценка психического состояния','Самоотчёт о текущем психическом расстройстве',base,active,'mental_health',Object.keys(mental),mental,P.purple);
 countPanel('Влияние на работу','Ответы для ситуации без эффективного лечения',base,active,'interference_untreated',Object.keys(interference),interference,P.orange);
 countPanel('Влияние на работу','Ответы для ситуации с эффективным лечением',base,active,'interference_treated',Object.keys(interference),interference,P.green);
 $('#hint').textContent='Сценарии при эффективном лечении и без него — ответы на вопросы анкеты, а не наблюдение эффекта лечения.';
}
function compare(){
 const topics={stress:['Стресс и напряжение','stress_or_tension','stress'],rest:['Трудности восстановления','rest_interrupted','rest_difficulty'],sleep:['Трудности со сном','sleep_disruption','sleep_difficulty']};
 filter('topic','Тема',[...Object.entries(topics).map(([v,t])=>[v,t[0]])],S.topic,v=>S.topic=v);
 let [label,key,studentKey]=topics[S.topic],waves=D.own.waves,stud=D.student;
 const categories=['Есть','Нет','Не зафиксировано'];
 const sources=[
  {id:'own',name:'Интервью',total:count(waves),color:P.orange},
  {id:'student',name:'Student',total:count(stud),color:P.purple},
  {id:'osmi',name:'OSMI',total:count(D.osmi),color:P.green}
 ];
 const pick=S.pick?.filters;
 const focused=id=>pick?.source===id;
 const volume=id=>focused(id)?pick.n:sources.find(d=>d.id===id).total;
 const choose=(source,n,title,details={})=>setPick({source,n,...details},title);
 stats(sources.map(({id,name})=>[focused(id)?name+' в группе':id==='own'?'Собственные интервью':name,format(volume(id))]));
 $('#selection').textContent=pick
  ? S.pick.label+'. Записей в группе: '+format(pick.n)+'. Повторный клик снимет выделение.'
  : 'Выберите столбец или сегмент. Фильтр действует только внутри одного источника.';
 function chart(id,...args){
  const svg=panel(...args);
  if(pick && !pick.field && !focused(id)) svg.style.opacity='.45';
  return svg;
 }
 let s=chart('own','Собственные интервью','Число ответов в каждой волне из 20 интервью',categories.map((name,i)=>[name,[P.green,P.purple,P.gray][i]]));
 horizontal(s,waves.map(w=>({label:'Волна '+w.wave,values:w.features[key].map((n,i)=>{
  const title='Волна '+w.wave+'. '+categories[i];
  const selected=focused('own') && pick.wave===w.wave && pick.value===i;
  return {n,color:[P.green,P.purple,P.gray][i],tip:title+': '+n+' ('+format(n/w.n*100)+'%)',
   action:()=>choose('own',n,title,{field:key,wave:w.wave,value:i}),selected,dim:focused('own')&&!!pick.field&&!selected};
 })})),20);
 s=chart('student',label+'. Student','Распределение ответов по шкале 1–5');
 const vals=nums.map(v=>count(stud.filter(r=>r[studentKey]===v)));
 groupedBars(s,nums,[{name:label,values:vals,color:P.orange,
  action:i=>choose('student',vals[i],'Student. '+label+': '+nums[i],{field:studentKey,value:nums[i]}),
  selection:focused('student')?pick.value:undefined
 }],Math.ceil(Math.max(...vals)/4)*4,{axis:'Баллы (1–5)',labels:true});
 // Only OSMI records link the two scenarios. Keep the selected series available for switching.
 const domain=Object.keys(interference);
 const subset=focused('osmi')&&pick.field?D.osmi.filter(r=>r[pick.field]===pick.value):D.osmi;
 s=chart('osmi','Профессиональная среда. OSMI',subset===D.osmi?'Влияние состояния на работу с лечением и без него':'Для другой серии показаны ответы выбранной группы',[['Без',P.orange],['С',P.green]]);
 const sets=['interference_untreated','interference_treated'].map((field,j)=>{
  const name=j?'С лечением':'Без лечения';
  const values=domain.map(v=>count(D.osmi.filter(r=>r[field]===v)));
  const selected=pick?.field===field;
  return {name,color:j?P.green:P.orange,values:selected||subset===D.osmi?values:domain.map(v=>count(subset.filter(r=>r[field]===v))),
   selection:selected?interference[pick.value]:undefined,
   action:i=>choose('osmi',values[i],'OSMI. '+name+': '+interference[domain[i]],{field,value:domain[i]})};
 });
 groupedBars(s,domain.map(v=>interference[v]),sets,Math.ceil(Math.max(...sets.flatMap(d=>d.values))/4)*4,{labels:true});
 s=panel('Объём исследовательских массивов',pick?'Показан объём выбранной группы и полные объёмы других источников':'Нажмите на полосу, чтобы выделить источник');
 horizontal(s,sources.map(({id,name,total,color})=>({
  label:name,values:[{n:volume(id),color,tip:name+': '+format(volume(id))+' из '+format(total),
   action:()=>choose(id,total,name),selected:focused(id),dim:!!pick&&!focused(id)}]
 })),1600);
 $('#hint').textContent='Тематическое сравнение не подтверждает гипотезу статистически. Шкалы, вопросы и состав выборок различаются.';
}
// Match the same data marks across renders, even when comparison bars appear.
let lastSource;
function motionState(){
 const result=new Map();
 document.querySelectorAll('#charts svg').forEach((svg,index)=>{
  svg.querySelectorAll('rect:not([data-exit]),circle').forEach((el,i)=>{
   const key=index+':'+(el.dataset.motion||el.tagName+i);
   const css=getComputedStyle(el);
   const frame={opacity:css.opacity,fillOpacity:css.fillOpacity};
   if(el.tagName==='circle') frame.r=css.r;
   else {
    Object.assign(frame,{x:css.x,y:css.y,width:css.width,height:css.height});
    if(!css.fill.startsWith('url'))frame.fill=css.fill;
   }
   result.set(key,{el,frame});
  });
 });
 return result;
}
function animateUpdate(before,values){
 const timing={duration:380,easing:'cubic-bezier(.22,.75,.28,1)'};
 const fade=el=>el.animate([{opacity:0},{opacity:1}],{...timing,duration:280});
 if(lastSource!==S.source){
  document.querySelectorAll('.stat-info,.stat-quantity,#filters').forEach(fade);
  $('#section-description').animate([{opacity:0,transform:'translateY(5px)'},{opacity:1,transform:'none'}],timing);
  return;
 }
 const after=motionState();
 const plots=document.querySelectorAll('#charts svg');
 before.forEach(({frame},key)=>{
  if(after.has(key)||!key.includes(':bar:')||!key.includes(P.gray))return;
  const plot=plots[Number(key.split(':')[0])];
  const ghost=add(plot,'rect',{'data-exit':'','pointer-events':'none','aria-hidden':'true'});
  Object.assign(ghost.style,frame);
  ghost.animate([frame,{...frame,height:'0px',y:'138px',opacity:0}],{...timing,duration:220,fill:'forwards'}).onfinish=()=>ghost.remove();
 });
 after.forEach(({el,frame},key)=>{
  let start=before.get(key)?.frame;
  if(!start){
   start={...frame,opacity:0};
   if(el.dataset.motion) Object.assign(start,{height:'0px',y:'138px'});
   if(el.tagName==='circle') start.r='0px';
  }
  if(JSON.stringify(start)!==JSON.stringify(frame))el.animate([start,frame],timing);
 });
 document.querySelectorAll('.stat-info,.stat-quantity').forEach((el,i)=>{
  if(el.textContent!==values[i])fade(el);
 });
 document.querySelectorAll('.legend').forEach(el=>{
  if(el.textContent.includes('В фильтре'))fade(el);
 });
}
// The plot fills its cell. Counter-scale text and circles to preserve their proportions.
const desktop = matchMedia('(min-width:1051px)');
function fitPlots(){
 const px = parseFloat(getComputedStyle(document.querySelector('.selection')).fontSize);
 for(const svg of document.querySelectorAll('.panel svg')){
  const w=svg.clientWidth, h=svg.clientHeight;
  if(!w || !h) continue;
  const sx=w/540, sy=h/216;
  svg.setAttribute('preserveAspectRatio',desktop.matches?'none':'xMidYMid meet');
  svg.setAttribute('viewBox',desktop.matches?'0 -12 540 216':'0 0 540 190');
  for(const node of svg.querySelectorAll('text,circle')){
   if(!desktop.matches){node.removeAttribute('transform'); node.style.fontSize=''; continue}
   const circle=node.tagName==='circle';
   const x=+node.getAttribute(circle?'cx':'x'), y=+node.getAttribute(circle?'cy':'y');
   const scale=circle?Math.min(sx,sy):px/14;
   const baseline=(!circle && y===185)?194:y;
   if(!circle) node.style.fontSize=(y===185||y===17)?'17px':'14px';
   node.setAttribute('transform', 'translate('+x+' '+baseline+') scale('+scale/sx+' '+scale/sy+') translate('+(-x)+' '+(-y)+')');
  }
 }
}
const plotObserver=new ResizeObserver(fitPlots);
desktop.addEventListener('change',fitPlots);
plotObserver.observe($('#charts'));
const sources=$('.sources');
document.addEventListener('click',e=>{
 if(sources.open&&!sources.contains(e.target)) sources.open=false;
});


// Animate each series only on entry. Filter changes use animateUpdate instead.
function animateEntry(){
 const easing='cubic-bezier(.2,.7,.25,1)';
 for(const [index,svg] of [...document.querySelectorAll('.panel svg')].entries()){
  const start=75+index*45;
  for(const el of svg.querySelectorAll('rect[data-motion], [data-row], circle, [data-cell]')){
   let delay=start, frames;
   if(el.tagName==='circle'){
    delay+=Number(el.getAttribute('cx'))*.23+(150-Number(el.getAttribute('cy')))*.65;
    frames=[{r:'0px'},{r:el.getAttribute('r')+'px'}];
   }else if(el.hasAttribute('data-row')){
    delay+=Number(el.dataset.row)*55;
    frames=[{x:el.dataset.origin+'px',width:'0px'},
            {x:el.getAttribute('x')+'px',width:el.getAttribute('width')+'px'}];
   }else if(el.hasAttribute('data-cell')){
    delay+=Number(el.dataset.cell)*35;
    el.style.transformBox='fill-box';
    el.style.transformOrigin='center';
    frames=[{opacity:0,transform:'scale(.72)'},{opacity:1,transform:'scale(1)'}];
   }else{
    delay+=Number(el.dataset.motion.split(':')[1])*43;
    const y=Number(el.getAttribute('y')), height=Number(el.getAttribute('height'));
    frames=[{y:(y+height)+'px',height:'0px'},{y:y+'px',height:height+'px'}];
   }
   el.animate(frames,{duration:560,delay,easing,fill:'backwards'});
  }
  for(const value of svg.querySelectorAll('[data-value]')){
   value.animate([{opacity:0},{opacity:1}],{duration:210,delay:start+475,fill:'backwards'});
  }
 }
}

// Keep short Russian function words with the words that follow them.
function keepWordsTogether(root){
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const words=/(?<![\p{L}\p{N}])(а|без|в|во|для|до|за|и|из|или|к|ко|на|над|не|ни|но|о|об|от|по|под|при|про|с|со|у|что|чтобы|как|если|между|через|из-за|перед|после|вместо|либо|хотя|также|пока) /giu;
 for(let node; (node=walker.nextNode()); ){
  if(node.parentElement.closest('svg,select,script,style')) continue;
  const text=node.nodeValue.replace(words,'$1\u00a0');
  if(text!==node.nodeValue) node.nodeValue=text;
 }
}

function render(){
 const motion=Element.prototype.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches;
 const entering=lastSource!==S.source;
 const before=motion&&!entering?motionState():null;
 const values=motion?Array.from(document.querySelectorAll('.stat-info,.stat-quantity'),el=>el.textContent):[];

 tip.hidden=true;$('#charts').replaceChildren();$('#filters').replaceChildren();
 const [title,desc]=about[S.source];$('#section-title').textContent=title;$('#section-description').textContent=desc;
 document.querySelectorAll('.tab').forEach(t=>{let on=t.dataset.source===S.source;t.classList.toggle('active',on);t.setAttribute('aria-pressed',String(on))});
 (window.studyViews || {own,student,osmi,compare})[S.source]();
 keepWordsTogether($('.dashboard'));
 fitPlots();
 $('.dashboard').classList.toggle('entering',lastSource!==S.source);
 if(motion && lastSource)animateUpdate(before,values);
 if(motion && entering)animateEntry();
 lastSource=S.source;
}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{S.source=b.dataset.source;S.pick=null;render()});
$('#reset').onclick=()=>{S.wave='all';S.type='all';S.year='all';S.topic='stress';S.pick=null;render()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(sources.open){sources.open=false;return}S.pick=null;S.wave='all';render()}});
keepWordsTogether($('.sources'));
if (!document.body.hasAttribute("data-study")) render();
