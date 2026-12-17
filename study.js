'use strict';
// Reuse the site's navigation, responsive SVG helpers and other source tabs.
about.student=['Корреляция и регрессия','Student Stress Monitoring, 843 анкеты'];
ramps[P.pink]=[[0,'#ffecf4'],[48,'#ffadd1'],[100,'#e53c8f']];
const study={feature:0,model:'A',group:'all'};
const fields=['Нагрузка','Трудности с отдыхом','Трудности со сном','Стресс'];
const short=['Нагрузка','Отдых','Сон','Стресс'];
const fixed=(n,k=3)=>Number(n).toFixed(k).replace('.',',');
const sum=(a,f)=>a.reduce((z,r)=>z+r.n*f(r),0);
const dot=(a,b)=>a.reduce((v,t,i)=>v+t*b[i],0);
const cases=StudyData.rows.map(([x,r,s,y,t,test,n])=>({v:[x,r,s,y],y,t,test,n}));
function student(){
 const {feature:j,model,group}=study;
 $('.dashboard').classList.add('study');
 const choose=(key,label,options,convert=String)=>{
   filter(key,'',options,study[key],v=>study[key]=convert(v));
   const el=$('#filters select[name='+key+']');
   el.setAttribute('aria-label',label);el.title=label;
 };
 choose('group','Тип стресса',[['all','Все типы'],['Eustress','Эустресс'],['Distress','Дистресс'],['No','Нет стресса']]);
 choose('feature','Показатель',short.slice(0,3).map((v,i)=>[i,v]),Number);
 choose('model','Спецификация модели',[['A','Модель A'],['B','Модель B']]);
 const rows=cases.filter(r=>group==='all'||group===r.t);
 const train=rows.filter(r=>!r.test),test=rows.filter(r=>r.test);
 const a=StudyData.models[j],b=StudyData.models[3],m=model==='A'?a:b;
 const prediction=(r,fit)=>dot(fit.b,fit===a?[1,r.v[j]]:[1,...r.v.slice(0,3)]);
 const metric=(fit,k)=>sum(test,r=>Math.abs(r.y-prediction(r,fit))**k)/count(test);
 stats([['Обучение',count(train)],['Тест',count(test)],['MAE на тесте',fixed(metric(m,1))]]);
 $('#selection').textContent='Модель '+model+'  /  '+(model==='A'?fields[j]:'Нагрузка, трудности с отдыхом и сном')+'  /  R² на тесте = '+fixed(1-metric(m,2)*count(test)/sum(test,r=>(r.y-sum(test,d=>d.y)/count(test))**2));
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
   mark(cell,fields[i]+' / '+fields[k]+': '+fixed(corr),()=>{study.feature=i===3?(k===3?j:k):i;study.focus=null;render()});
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
 s=panel('Сравнение моделей','Ошибки на тестовой выборке',[['Модель A',P.orange],['Модель B',P.purple]]);
 const max=Math.ceil((Math.max(metric(a,1),metric(a,2),metric(b,1),metric(b,2))+.1)*5)/5;
 for(let i=0;i<=5;i++){let pos=65+i*80;line(s,pos,6,pos,158,'gridline');txt(s,pos,181,fixed(max*i/5,2),'middle')}
 for(const k of [1,2]){
  const name=k===1?'MAE':'MSE',cy=k===1?42:118;txt(s,55,cy+4,name,'end');
  [a,b].forEach((fit,i)=>{
    const val=metric(fit,k),width=400*val/max,tag=i?'B':'A',top=cy-26+i*28;
    mark(rect(s,65,top,width,24,i?P.purple:P.orange),'Модель '+tag+', '+name+': '+fixed(val),()=>{study.model=tag;render()});
    txt(s,71+width,top+17,fixed(val));
  });
 }
}
document.addEventListener('change',e=>{if(e.target.closest('#filters'))study.focus=null},true);
document.querySelectorAll('.tab').forEach(t=>t.addEventListener('click',()=>{$('.dashboard').classList.toggle('study',t.dataset.source==='student');study.focus=null},true));
$('#reset').addEventListener('click',()=>Object.assign(study,{feature:0,model:'A',group:'all',focus:null}),true);
document.addEventListener('keydown',e=>{if(e.key==='Escape')study.focus=null},true);
S.source='student';
render();
