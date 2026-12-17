'use strict';
// Reuse the site's navigation, responsive SVG helpers and other source tabs.
ramps[P.pink]=[[0,'#ffecf4'],[48,'#ffadd1'],[100,'#e53c8f']];
const study={feature:0,group:'all'};
const fields=['Нагрузка','Трудности с отдыхом','Трудности со сном','Стресс'];
const short=['Нагрузка','Отдых','Сон','Стресс'];
const fixed=(n,k=3)=>Number(n).toFixed(k).replace('.',',');
const sum=(a,f)=>a.reduce((z,r)=>z+r.n*f(r),0);
const dot=(a,b)=>a.reduce((v,t,i)=>v+t*b[i],0);
const cases=StudyData.rows.map(([x,r,s,y,t,test,n])=>({v:[x,r,s,y],y,t,test,n}));
function modelPanel(){
 const model=S.source==='student'?'A':'B',j=model==='A'?0:study.feature,group=study.group;
 $('.dashboard').classList.add('study');
 const choose=(key,label,options,convert=String)=>{
   filter(key,'',options,study[key],v=>study[key]=convert(v));
   const el=$('#filters select[name='+key+']');
   el.setAttribute('aria-label',label);el.title=label;
 };
 choose('group','Тип стресса',[['all','Все типы'],['Eustress','Эустресс'],['Distress','Дистресс'],['No','Нет стресса']]);
 if(model==='B')choose('feature','Показатель',short.slice(0,3).map((v,i)=>[i,v]),Number);
 const rows=cases.filter(r=>group==='all'||group===r.t);
 const train=rows.filter(r=>!r.test),test=rows.filter(r=>r.test);
 const a=StudyData.models[0],b=StudyData.models[3],m=model==='A'?a:b;
 const prediction=(r,fit)=>dot(fit.b,fit===a?[1,r.v[0]]:[1,...r.v.slice(0,3)]);
 const metric=(fit,k)=>sum(test,r=>Math.abs(r.y-prediction(r,fit))**k)/count(test);
 const r2=fit=>1-metric(fit,2)*count(test)/sum(test,r=>(r.y-sum(test,d=>d.y)/count(test))**2);
 stats([['Обучение',count(train)],['Тест',count(test)],['MAE на тесте',fixed(metric(m,1))]]);
 $('#selection').textContent='Модель '+model+': стресс = '+fixed(m.b[0],4)+m.b.slice(1).map((b,i)=>(b<0?' − ':' + ')+fixed(Math.abs(b),4)+' × '+short[i].toLowerCase()).join('')+'. R² на тесте: A '+fixed(r2(a))+'; B '+fixed(r2(b));
 $('#hint').textContent='';
 const x=v=>52+(v-1)*110,y=v=>149-(v-1)*33;
 let s=panel(fields[j]+' и стресс','По горизонтали — '+short[j].toLowerCase()+', по вертикали — стресс (баллы)');
 for(const v of nums){
  line(s,32,y(v),514,y(v),'gridline');txt(s,23,y(v)+5,v,'end');
  line(s,x(v),5,x(v),161,'gridline');txt(s,x(v),182,v,'middle');
 }
 const maxN=Math.max(...nums.flatMap(i=>nums.map(k=>count(train.filter(r=>r.v[j]===i&&r.y===k)))));
 for(const i of nums)for(const k of nums){
  const n=count(train.filter(r=>r.v[j]===i&&r.y===k));if(!n)continue;
  const c=add(s,'circle',{cx:x(i),cy:y(k),r:19*Math.sqrt(n/maxN),fill:paint(s,P.green)});
  mark(c,fields[j]+': '+i+', стресс: '+k+', анкет: '+n,()=>{study.focus=study.focus===i+'-'+k?null:i+'-'+k;render()},!!study.focus&&study.focus!==i+'-'+k);
 }
 const series=Array.from({length:41},(_,i)=>{
   const v=1+i/10,z=m.mean.slice();z[m===a?1:j+1]=v;
   const f=dot(m.b,z),err=1.96*Math.sqrt(Math.max(0,dot(z,m.cov.map(row=>dot(row,z)))));
   return [x(v),y(f),y(f-err),y(f+err)];
 });
 const points=(d,k)=>d.map(t=>t[0]+','+t[k]).join(' ');
 add(s,'polygon',{points:points(series,2)+' '+points([...series].reverse(),3),fill:'#8747da',opacity:.14,'pointer-events':'none'});
 add(s,'polyline',{points:points(series,1),stroke:'#171217','stroke-width':2,fill:'none','pointer-events':'none'});
 s=panel('Матрица корреляций','Пирсон на обучающей выборке, цвет показывает силу связи по модулю');
 // Four vertical stops from the Pearson matrix in slide 09.
 const samples={
  '0.019':['#fff58a','#fff589','#fff27e','#ffed70'],
  '0.024':['#fff58a','#fff487','#fff17d','#ffed6e'],
  '0.119':['#ffef76','#ffeb68','#ffe85d','#ffe44e'],
  '0.124':['#ffef75','#ffeb66','#ffe85b','#ffe34d'],
  '0.132':['#ffee72','#ffea63','#ffe759','#ffe34a'],
  '1.000':['#ff402e','#ff3435','#ff3038','#ff3038']
 };
 const gradient=(id,colors)=>{
  const g=add(s.querySelector('defs'),'linearGradient',{id,x1:0,x2:0,y1:0,y2:1});
  colors.forEach((color,n)=>add(g,'stop',{offset:n/3,'stop-color':color}));
  return 'url(#'+id+')';
 };
 rect(s,462,4,13,151,gradient('pearson-scale',['#ff3038','#ff8a00','#ffd51b','#fff58a']),{stroke:'#333','stroke-width':0.5});
 ['1','0,75','0,5','0,25','0'].forEach((label,i)=>{
  line(s,475,4+i*37.75,480,4+i*37.75);
  txt(s,484,9+i*37.75,label);
 });
 const means=fields.map((_,i)=>sum(train,r=>r.v[i])/count(train));
 const cov=(i,k)=>sum(train,r=>(r.v[i]-means[i])*(r.v[k]-means[k]));
 for(let i=0;i<4;i++){
  txt(s,102,28+i*38,short[i],'end');txt(s,150+i*84,179,short[i],'middle');
  for(let k=0;k<4;k++){
   const corr=cov(i,k)/Math.sqrt(cov(i,i)*cov(k,k));
   const strength=Math.min(1,Math.abs(corr));
   // Filtered subsets use the same local range on the linear fire scale.
   const colors=samples[strength.toFixed(3)] ?? [-.06,-.017,.017,.06].map(d=>
    heatColor(1+4*Math.max(0,Math.min(1,strength+d))));
   const cell=rect(s,108+84*k,4+i*38,83,37,gradient('pearson-'+i+'-'+k,colors));
   mark(cell,fields[i]+' / '+fields[k]+': '+fixed(corr),()=>{study.feature=i===3?(k===3?j:k):i;switchModel(study.feature?'B':model)});
   txt(s,150+k*84,28+i*38,fixed(corr),'middle');
  }
 }
 const focus=train.filter(r=>r.v[j]+'-'+r.y===study.focus);
 s=panel('Остатки модели '+model,focus.length?'Выделено анкет: '+count(focus)+'. Повторный клик снимает выбор':'По горизонтали — прогноз, по вертикали — факт минус прогноз');
 const pp=train.map(r=>prediction(r,m)),lo=Math.min(...pp),hi=Math.max(...pp);
 const xx=v=>49+457*(v-lo)/(hi-lo||1),limit=Math.max(2.4,...train.map((r,i)=>Math.abs(r.y-pp[i])+.2)),yy=v=>82-76*v/limit;
 for(let i=-2;i<=2;i++){line(s,38,yy(i),518,yy(i),i?'gridline':'axis');txt(s,28,yy(i)+5,i,'end')}
 for(let i=0;i<=5;i++){let v=lo+(hi-lo)*i/5;txt(s,xx(v),182,fixed(v,hi-lo<.08?3:2),'middle')}
 const bins=new Map();
 train.forEach((r,i)=>{const key=pp[i]+'/'+r.y;if(!bins.has(key))bins.set(key,{p:pp[i],v:r.y,n:0,on:0});let bin=bins.get(key);bin.n+=r.n;if(focus.includes(r))bin.on+=r.n});
 for(const {p,v,n,on} of [...bins.values()].sort((a,b)=>a.on-b.on)){
  const c=add(s,'circle',{cx:xx(p),cy:yy(v-p),r:Math.min(11,2.8+Math.sqrt(n)),fill:paint(s,P.pink),opacity:focus.length&&!on?.13:1,role:'img',tabindex:0});
  const label='Прогноз: '+fixed(p)+', остаток: '+fixed(v-p)+', анкет: '+n;c.setAttribute('aria-label',label);tooltip(c,label);
 }
 s=panel('Сравнение моделей','Тест, MAE в баллах и MSE в баллах²',[['Модель A',P.orange],['Модель B',P.purple]]);
 const max=Math.ceil((Math.max(metric(a,1),metric(a,2),metric(b,1),metric(b,2))+.1)*5)/5;
 for(let i=0;i<=5;i++){let pos=65+i*80;line(s,pos,6,pos,158,'gridline');txt(s,pos,181,fixed(max*i/5,2),'middle')}
 for(const k of [1,2]){
  const name=k===1?'MAE':'MSE',cy=k===1?42:118;txt(s,55,cy+4,name,'end');
  [a,b].forEach((fit,i)=>{
    const val=metric(fit,k),width=400*val/max,tag=i?'B':'A',top=cy-26+i*28;
    mark(rect(s,65,top,width,24,i?P.purple:P.orange),'Модель '+tag+', '+name+': '+fixed(val),()=>switchModel(tag));
    txt(s,71+width,top+17,fixed(val));
  });
 }
}
const sections={own:['Собственные данные: текущая нагрузка','Интервью первой волны, оценки от 0 до 10'],student:['Дополнительный анализ Student: модель A','Только внешний источник, стресс по учебной нагрузке'],osmi:['Дополнительный анализ Student: модель B','Только внешний источник, стресс по трём признакам'],compare:['Внешнее сопоставление','Student для учебного контекста, OSMI для рабочего контекста']};
Object.assign(about,sections);
let scope='wave1', externalSource='student', externalYear='all';
function summaryPanel(title,note,rows){
 const svg=panel(title,note);
 rows.forEach(([label,value],i)=>{
  let y=14+42*i;
  rect(svg,14,y,510,35,i%2?'#fff2f8':'#fffae6');
  txt(svg,25,y+22,label);txt(svg,510,y+22,value,'end',{'font-weight':700});
 });
}
function loadPanel(){
 $('#hint').textContent='';
 filter('scope','Выборка',[['wave1','Первая волна'],['academic','С учёбой'],['common','Учёба 18–21']],scope,v=>scope=v);
 const d=InterviewStudy[scope];
 stats([['В расчёте',d.n],['MAE',fixed(d.mae)],['R² по прогнозам',fixed(d.r2_loo)]]);
 $('#selection').textContent='Нагрузка = '+fixed(d.intercept)+' − '+fixed(-d.slope)+' × возраст в годах. Каждая оценка проверена на модели без этой записи';
 const ages=scope==='common'?[18,19,20,21]:scope==='academic'?[18,19,20,21,23,25]:[18,19,20,21,23,25,26];
 const svg=panel('Прогноз нагрузки по возрасту','По горизонтали — годы, по вертикали — баллы от 0 до 10');
 const xx=x=>48+448*(x-18)/(ages.at(-1)-18),yy=y=>154-y*14;
 for(let y=0;y<=10;y+=2){line(svg,42,yy(y),514,yy(y),'gridline');txt(svg,31,yy(y)+4,y,'end')}
 add(svg,'polyline',{points:ages.map(x=>xx(x)+','+yy(d.intercept+d.slope*x)).join(' '),fill:'none',stroke:'#8747da','stroke-width':3});
 for(const x of ages){
  txt(svg,xx(x),176,x,'middle');
  const val=d.intercept+d.slope*x;
  const c=add(svg,'circle',{cx:xx(x),cy:yy(val),r:8,fill:paint(svg,P.orange),tabindex:0});
  tooltip(c,x+' лет, прогноз '+fixed(val,2)+' балла');
 }
 summaryPanel('Доступные оценки','Отбор записей для модели нагрузки',[
  ['Записи двух волн',40],['Первая волна',20],['Точная оценка или диапазон',12],['В расчёте',d.n]]);
 summaryPanel('Ошибки при исключении по одной записи','Контроль — среднее остальных ответов',[
  ['MAE модели, баллы',fixed(d.mae)],['MAE контроля, баллы',fixed(d.baseline_mae)],['MSE модели, баллы²',fixed(d.mse)],['MSE контроля, баллы²',fixed(d.baseline_mse)]]);
 summaryPanel('Чувствительность к кодировке',d.scenarios+' комбинаций границ диапазонов, отдельно от середин',[
 ['ρ Спирмена по серединам',fixed(d.rho)],...d.bounds.map(([l,h],i)=>[['Наклон, баллы за год','ρ Спирмена','MAE, баллы'][i],fixed(l)+' … '+fixed(h)])]);
}
function externalPanel(){
 $('#hint').textContent='';
 filter('externalSource','Источник',[['student','Student Stress Monitoring'],['osmi','OSMI Mental Health Survey']],externalSource,v=>{externalSource=v;externalYear='all'});
 if(externalSource==='osmi'){osmiContextPanel();return;}
 const d=InterviewStudy.external;
 stats([['Интервью',7],['Анкеты Student',750],['ρ прогноза',fixed(d.rho)]]);
 $('#selection').textContent='Сопоставление порядка оценок нагрузки по возрасту. Разные вопросы и шкалы: проверка абсолютной точности невозможна.';
 const names=['18','19','20','21'];
 for(const [title,values,cap,color,sub] of [
  ['Прогноз по интервью',d.forecast,10,P.purple,'Текущая нагрузка, баллы от 0 до 10'],
  ['Средние ответы Student',d.mean,5,P.orange,'Учебная перегруженность, баллы от 1 до 5']]){
  const svg=panel(title,sub);
  groupedBars(svg,names,[{name:title,values:values.map(x=>+x.toFixed(2)),color}],cap,{labels:true,axis:'Возраст, лет'});
 }
 summaryPanel('Сопоставление по рангам','Прогноз по возрасту сопоставлен с каждой из 750 анкет',[
 ['Возраст и нагрузка в интервью, ρ',fixed(d.own)],['Возраст и перегрузка в Student, ρ',fixed(d.student)],['Прогноз и ответы Student, ρ',fixed(d.rho)],['Прогноз и ответы Student, τ Кендалла',fixed(d.tau)]]);
 summaryPanel('Состав Student','Количество анкет каждого возраста',names.map((x,i)=>[x+' '+(i===3?'год':'лет'),d.counts[i]]));
}
function osmiContextPanel(){
 // Own counts are the already published PDF's "Рабочий контекст (n = 16)" category.
 // Do not infer missing responses, match individuals, or fit interview scores to OSMI.
 const ownCounts=[[9,0,7],[11,0,5],[7,1,8]];
 const names=['Никогда','Редко','Иногда','Часто','Не применимо'];
 const values=['Never','Rarely','Sometimes','Often','Not applicable to me'];
 const years=[...new Set(D.osmi.map(r=>r.year))].sort();
 filter('externalYear','Год OSMI',[['all','Все годы'],...years.map(y=>[String(y),String(y)])],externalYear,v=>externalYear=v);
 const rows=D.osmi.filter(r=>externalYear==='all'||String(r.year)===externalYear);
 const total=count(rows), aggregate=key=>values.map(v=>count(rows.filter(r=>r[key]===v)));
 const untreated=aggregate('interference_untreated'),treated=aggregate('interference_treated');
 const paired=count(rows.filter(r=>values.slice(0,4).includes(r.interference_untreated)&&values.slice(0,4).includes(r.interference_treated)));
 stats([['Интервью',16],['Анкеты OSMI',total],['Парных применимых ответов',paired]]);
 $('#selection').textContent='Рабочий контекст: разные вопросы, шкалы и участники. Только тематическое сопоставление, не проверка точности модели.';
 let svg=panel('Собственные интервью','Категория «Рабочий контекст» из отчёта, 16 записей',[['Есть',P.green],['Отрицается',P.purple],['Нет записи',P.gray]]);
 horizontal(svg,['Стресс','Перенос отдыха','Нарушение сна'].map((label,i)=>({label,values:ownCounts[i].map((n,j)=>({n,color:[P.green,P.purple,P.gray][j],tip:label+': '+['есть','отрицается','нет записи'][j]+' — '+n}))})),16);
 const cap=Math.max(4,Math.ceil(Math.max(...untreated,...treated)/4)*4);
 for(const [title,counts,color] of [['Влияние на работу без лечения',untreated,P.orange],['Влияние при эффективном лечении',treated,P.purple]]){
   svg=panel(title,'OSMI: частота влияния психического состояния на работу, анкеты');
   groupedBars(svg,names,[{name:title,values:counts,color}],cap,{labels:true});
 }
 summaryPanel('Доступные ответы OSMI','«Не применимо» показано отдельно, не считается отрицательным ответом',[
  ['Анкеты за выбранный период',total],['Применимые ответы без лечения',total-untreated[4]],['Ответы при эффективном лечении',total-treated[4]],['Применимые ответы на оба вопроса',paired]]);
}
window.studyViews={own:loadPanel,student:modelPanel,osmi:modelPanel,compare:externalPanel};
function switchModel(tag){
 S.source=tag==='B'?'osmi':'student';study.focus=null;render();
}
$('.dashboard').classList.add('study');
document.addEventListener('change',e=>{if(e.target.closest('#filters'))study.focus=null},true);
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{study.focus=null},true));
$('#reset').addEventListener('click',()=>{scope='wave1';externalSource='student';externalYear='all';Object.assign(study,{feature:0,group:'all',focus:null})},true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')study.focus=null},true);
S.source='own';render();
