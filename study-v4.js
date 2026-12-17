const distributions={"Amidfit": [1, 2, 6, 2, 1], "AmidLOO": [1, 2, 6, 2, 1], "Alowerfit": [1, 2, 6, 2, 1], "AlowerLOO": [1, 2, 6, 2, 1], "Aupperfit": [1, 2, 6, 2, 1], "AupperLOO": [1, 2, 6, 2, 1], "Bmidfit": [0, 3, 6, 2, 1], "BmidLOO": [2, 1, 6, 1, 2], "Blowerfit": [0, 3, 6, 2, 1], "BlowerLOO": [2, 2, 5, 1, 2], "Bupperfit": [0, 3, 6, 2, 1], "BupperLOO": [2, 1, 6, 1, 2]};
const research=OVERLOAD_V4.own;
const initial={sample:'LOO',scenario:'mid',view:'pearson',external:'student'};
const choice={...initial};
$('.dashboard').classList.add('study');
Object.assign(about,{
 own:['Собственные интервью','Две волны, возможны повторные участники'],
 a:['Модель A','Нагрузка по возрасту, 12 интервью первой волны'],
 b:['Модель B','Возраст и наличие учёбы, 12 интервью первой волны'],
 compare:['Внешняя проверка','Разные вопросы и шкалы ограничивают сопоставление']
});
function selectResearch(key,label,options){
 filter(key,'',options,choice[key],v=>choice[key]=v);
 const node=$('select[name='+key+']');node.title=label;node.setAttribute('aria-label',label);
}
function overview(){
 filter('wave','Волна',[['all','Обе волны'],['1','Первая волна'],['2','Вторая волна']],S.wave,v=>S.wave=v);
 const all=S.wave==='all',waves=D.own.waves.filter(w=>all||String(w.wave)===S.wave);
 const coding=all?research.coding:research.codingByWave[S.wave];
 const n=count(waves),loadN=waves.reduce((s,w)=>s+w.loadN,0);
 stats([['Интервью',n],['Средний возраст',format(all?research.profile.meanAge:waves[0].meanAge),null,'лет'],['Оценки нагрузки',loadN]]);
 $('#selection').textContent=loadN?'Из 20 интервью первой волны в модели вошли 7 точных оценок и 5 диапазонов. Вторая волна не содержит сопоставимых оценок.':'Во второй волне нет числовых оценок текущей нагрузки. Обе модели используют первую волну.';
 const colors=[P.orange,P.purple];
 const legend=waves.map(w=>['Волна '+w.wave,colors[w.wave-1]]);
 function bars(title,note,names,fn){
 const svg=panel(title,note,legend);
 groupedBars(svg,names,waves.map(w=>({name:'Волна '+w.wave,values:fn(w),color:colors[w.wave-1],action:()=>selectWave(w.wave)})),20,{labels:true});
 }
 bars('Контексты интервью','Количество записей, нажмите столбец для выбора волны',['Учёба','Совмещение','Работа','Не уточнено'],w=>research.contexts.map(r=>r['wave'+w.wave]));
 bars('Возраст участников','Количество интервью по возрастным группам, лет',D.own.ageLabels,w=>w.ages);
 const names=['Сон','Концентрация','Отдых','Стресс','Восстановление','Паузы'];
 for(const [start,title] of [[0,'Проявления перегрузки'],[3,'Стресс и восстановление']]){
 const svg=panel(title,start?'О плановых паузах спрашивали только во второй волне':'Количество записей по каждому признаку',[['Есть',P.green],['Нет',P.purple],['Нет записи',P.gray]]);
 horizontal(svg,coding.slice(start,start+3).map((r,i)=>({label:names[start+i],values:[r.yes,r.no,r.missing].map((v,j)=>({n:v,color:[P.green,P.purple,P.gray][j],tip:r.field+', '+['есть','нет','нет записи'][j]+': '+v+' из '+r.eligible}))})),n);
 }
}
function model(){
 selectResearch('sample','Оценка',[['LOO','Проверка LOO'],['fit','Обучение']]);
 selectResearch('scenario','Кодирование диапазонов',[['mid','Середины'],['lower','Нижние границы'],['upper','Верхние границы']]);
 selectResearch('view','Анализ',[['pearson','Пирсон'],['spearman','Спирмен'],['tests','Диагностика'],['pairs','Парные связи']]);
 const {sample,scenario,view}=choice,tag=S.source.toUpperCase(),d=research.scenarioData[scenario];
 const rows=d.metrics.filter(r=>r.sample===sample),r=rows.find(v=>v.model===tag),beta=d.betas[tag];
 stats([['MAE, баллы',fixed(r.mae)],['MSE, баллы²',fixed(r.mse)],['R²',fixed(r.r2)]]);
 $('#selection').textContent='Нагрузка = '+fixed(beta[0],4)+' − '+fixed(-beta[1],4)+' × возраст'+(tag==='B'?' + '+fixed(beta[2],4)+' × учёба':'')+'. '+(sample==='LOO'?'Каждый ответ проверяется по модели на остальных 11 записях.':'Ошибки на тех же 12 записях, по которым построена модель.');
 const curves=research.regressionLines[scenario],ages=research.regressionLines.ages;
 const series=tag==='A'?[['A','Модель A',P.orange,18,26]]:[['B0','Работа',P.purple,23,26],['B1','С учёбой',P.green,18,25]];
 let svg=panel('Прогноз нагрузки','Возраст в годах, нагрузка в баллах, полоса — 95% ДИ среднего',series.map(x=>[x[1],x[2]]));
 const X=x=>50+(x-18)*56,Y=y=>152-y*11;
 for(let i=0;i<=12;i+=2){line(svg,42,Y(i),515,Y(i),'gridline');txt(svg,32,Y(i)+4,i,'end')}
 ages.forEach(x=>txt(svg,X(x),177,x,'middle'));
 for(const [key,name,color,lo,hi] of series){
 const c=curves[key],ii=ages.map((a,i)=>i).filter(i=>ages[i]>=lo&&ages[i]<=hi);
 const points=k=>ii.map(i=>X(ages[i])+','+Y(c[k][i]));
 add(svg,'polygon',{points:[...points('hi'),...points('lo').reverse()].join(' '),fill:color,opacity:.16,'pointer-events':'none'});
 add(svg,'polyline',{points:points('fit').join(' '),fill:'none',stroke:color,'stroke-width':3,'pointer-events':'none'});
 for(const i of ii){
 const label=name+', возраст '+ages[i]+', прогноз '+fixed(c.fit[i])+', ДИ '+fixed(c.lo[i],2)+' … '+fixed(c.hi[i],2);
 tooltip(add(svg,'circle',{cx:X(ages[i]),cy:Y(c.fit[i]),r:5,fill:color,role:'img',tabindex:0,'aria-label':label}),label);
 }}
 if(view==='tests'){
 const t=research.tests.find(x=>x.model===tag),f=research.influence.find(x=>x.model===tag);
 summaryPanel('Диагностика модели '+tag,'Только обучение по серединам диапазонов, n = 12',[
 ['Кёнкер, LM и p',fixed(t.koenkerBP)+' / '+fixed(t.bpP,4)],['Жарка — Бера, JB и p',fixed(t.jb)+' / '+fixed(t.jbP,4)],['Рычаг выше 2p/n',f.highLeverage],['Расстояние Кука выше 4/n',f.highCook]]);
 }else if(view==='pairs'){
 summaryPanel('Связи с нагрузкой','Спирмен, число полных пар указано отдельно',research.pairwiseScenarios[scenario].map(x=>[x.variable,'ρ = '+fixed(x.rho)+', n = '+x.n]));
 }else{
 svg=panel('Матрица корреляций',(view==='pearson'?'Пирсон':'Спирмен')+', 12 интервью. Цвет показывает модуль от 0 до 1');
 const names=['Возраст','Учёба','Нагрузка'];
 names.forEach((name,i)=>{
 txt(svg,105,35+i*50,name,'end');txt(svg,175+i*128,178,name,'middle');
 names.forEach((other,j)=>{
 const x=112+j*128,y=6+i*50,v=research.correlationScenarios[scenario][view][i][j],id='fire'+i+j;
 const g=add(svg.querySelector('defs'),'linearGradient',{id,x1:0,x2:0,y1:0,y2:1});
 [-.05,0,.05].forEach((a,k)=>add(g,'stop',{offset:k/2,'stop-color':heatColor(1+4*Math.max(0,Math.min(1,Math.abs(v)+a)))}));
 const label=name+' / '+other+', '+fixed(v,5);
 tooltip(rect(svg,x,y,126,48,'url(#'+id+')',{role:'img',tabindex:0,'aria-label':label}),label);
 txt(svg,x+63,y+29,fixed(v),'middle');
 });});
 }
 svg=panel(sample==='LOO'?'Ошибки LOO':'Остатки на обучении','Количество интервью по интервалам ошибки, факт минус прогноз в баллах');
 groupedBars(svg,['< −3','[−3, −1)','[−1, 1)','[1, 3)','≥ 3'],[{name:'Интервью',values:distributions[tag+scenario+sample],color:tag==='A'?P.orange:P.purple}],12,{labels:true});
 svg=panel('Сравнение моделей',(sample==='LOO'?'Проверка LOO':'Обучение')+', по 12 записей. Выберите строку A или B');
 ['Модель','MAE','MSE','R²'].forEach((x,i)=>txt(svg,75+i*130,22,x,'middle'));
 rows.forEach((row,i)=>{
 const y=30+49*i;
 const bar=rect(svg,8,y,524,44,row.model===tag?'#ffebc5':i?'#fff1f7':'#f6f5f7');
 if(i)mark(bar,'Открыть модель '+row.model,()=>{S.source=row.model.toLowerCase();render()});
 [row.model,fixed(row.mae),fixed(row.mse),fixed(row.r2)].forEach((x,j)=>txt(svg,75+j*130,y+27,x,'middle'));
 });
}
function external(){
 selectResearch('external','Источник',[['student','Student Stress Monitoring'],['osmi','OSMI 2017–2021']]);
 if(choice.external==='student'){
 const d=OVERLOAD_V4.external.student;
 stats([['Интервью',7],['Анкеты Student',750],['ρ прогноза',fixed(d.rho)]]);
 $('#selection').textContent='Учебный контекст, 18–21 год. Сравниваем порядок оценок на разных шкалах. Точность моделей A и B здесь не измеряется.';
 for(const [name,key,max,color] of [['Прогноз по 7 интервью','predictedLoad',10,P.purple],['Средняя перегруженность Student','studentMean',5,P.orange]]){
 const svg=panel(name,'Возраст в годах, шкала '+(max===10?'0–10':'1–5')+' баллов');
 groupedBars(svg,d.ages,[{name,values:d.byAge.map(r=>+r[key].toFixed(2)),color}],max,{labels:true});
 }
 summaryPanel('Общие возрасты','Число записей интервью / анкет Student',d.byAge.map(r=>[r.age+(r.age===21?' год':' лет'),r.ownN+' / '+r.studentN]));
 summaryPanel('Ранговое сопоставление','Прогноз по возрасту сопоставлен с каждой из 750 анкет',[
 ['Возраст и нагрузка в интервью, ρ',fixed(d.ownRhoByScenario.mid)],['Возраст и нагрузка Student, ρ',fixed(d.studentAgeRho)],['Прогноз и ответы Student, ρ',fixed(d.rho)],['Прогноз и ответы Student, τ Кендалла',fixed(d.tau)]]);
 return;
 }
 const d=OVERLOAD_V4.external.osmi;
 filter('year','Год',[['all','Все годы'],...d.rankByYear.map(r=>[r.year,r.year])],S.year,v=>S.year=v);
 const rows=D.osmi.filter(r=>S.year==='all'||String(r.year)===S.year);
 const keys=Object.keys(interference),pairs=rows.filter(r=>keys.slice(0,4).includes(r.interference_treated)&&keys.slice(0,4).includes(r.interference_untreated));
 const rho=S.year==='all'?.359143247:d.rankByYear.find(r=>String(r.year)===S.year).rho;
 stats([['Анкеты OSMI',count(rows)],['Парные ответы',count(pairs)],['ρ Спирмена',fixed(rho)]]);
 $('#selection').textContent='Год меняет только OSMI. Коэффициент ρ связывает два ответа внутри OSMI. С интервью сопоставляется рабочий контекст.';
 const svg=panel('Рабочий контекст интервью','16 записей двух волн',[['Есть',P.green],['Нет',P.purple],['Нет записи',P.gray]]);
 horizontal(svg,['Стресс','Перенос отдыха','Нарушение сна'].map((label,i)=>({label,values:[[9,0,7],[11,0,5],[7,1,8]][i].map((n,j)=>({n,color:[P.green,P.purple,P.gray][j],tip:label+', '+['есть','нет','нет записи'][j]+': '+n}))})),16);
 for(const [key,title,color] of [['interference_untreated','Без лечения',P.orange],['interference_treated','При эффективном лечении',P.purple]]){
 const vals=keys.map(k=>count(rows.filter(r=>r[key]===k)));
 groupedBars(panel(title,'OSMI, частота влияния состояния на работу, анкеты'),keys.map(k=>interference[k]),[{name:title,values:vals,color}],4*Math.ceil(Math.max(...vals)/4),{labels:true});
 }
 const mat=panel('Парные ответы OSMI','Строки — при лечении, столбцы — без лечения. Число анкет');
 const data=keys.slice(0,4).map(a=>keys.slice(0,4).map(b=>count(pairs.filter(r=>r.interference_treated===a&&r.interference_untreated===b))));
 data.forEach((row,i)=>{
 txt(mat,104,28+39*i,interference[keys[i]],'end');txt(mat,162+i*101,178,interference[keys[i]],'middle');
 row.forEach((v,j)=>{const x=112+101*j,y=5+39*i;
 tooltip(rect(mat,x,y,99,37,P.green,{opacity:.12+.88*v/Math.max(...data.flat())}),interference[keys[i]]+' / '+interference[keys[j]]+': '+v);
 txt(mat,x+50,y+24,v,'middle')});
 });
}
window.studyViews={own:overview,a:model,b:model,compare:external};
function clearResearch(){Object.assign(choice,initial);S.year=S.wave='all'}
$('#reset').addEventListener('click',clearResearch,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.sources').open)clearResearch()},true);
render();
