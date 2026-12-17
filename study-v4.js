const plotData={"Amidfit": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.73156, "error": -0.06489}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.08706, "error": -0.58706}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 5.99141, "error": 0.50859}], "AmidLOO": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.7548, "error": -0.08813}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.14906, "error": -0.64906}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 6.10927, "error": 0.39073}], "Alowerfit": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.40508, "error": -0.07175}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 6.8416, "error": -0.5916}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.88368, "error": 0.51632}], "AlowerLOO": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.40077, "error": -0.06744}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 6.90408, "error": -0.65408}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.99172, "error": 0.40828}], "Aupperfit": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 8.05804, "error": -0.05804}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.33253, "error": -0.58253}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 6.09915, "error": 0.50085}], "AupperLOO": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 8.10883, "error": -0.10883}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.39405, "error": -0.64405}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 6.22681, "error": 0.37319}], "Bmidfit": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.65359, "error": 0.01307}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.23393, "error": -0.73393}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 5.9207, "error": 0.5793}], "BmidLOO": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.64285, "error": 0.02381}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.31823, "error": -0.81823}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 5.73441, "error": 0.76559}], "Blowerfit": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.33554, "error": -0.00221}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 6.97259, "error": -0.72259}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.8206, "error": 0.5794}], "BlowerLOO": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.29798, "error": 0.03536}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 7.05558, "error": -0.80558}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.61345, "error": 0.78655}], "Bupperfit": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 7.97164, "error": 0.02836}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.49527, "error": -0.74527}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 6.02079, "error": 0.57921}], "BupperLOO": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 7.98773, "error": 0.01227}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.58087, "error": -0.83087}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 5.85537, "error": 0.74463}]};
const research=OVERLOAD_V4.own;
const initial={group:'all',sample:'LOO',scenario:'mid',view:'pearson',external:'student'};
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
 selectResearch('group','Возраст точек на графиках',[['all','Все возрасты'],['0','18–20 лет'],['1','21 год'],['2','23–26 лет']]);
 const {sample,scenario,view}=choice,tag=S.source.toUpperCase(),d=research.scenarioData[scenario];
 const rows=d.metrics.filter(r=>r.sample===sample),r=rows.find(v=>v.model===tag),beta=d.betas[tag];
 stats([['MAE, баллы',fixed(r.mae)],['MSE, баллы²',fixed(r.mse)],['R²',fixed(r.r2)]]);
 $('#selection').textContent='Нагрузка = '+fixed(beta[0],4)+' − '+fixed(-beta[1],4)+' × возраст'+(tag==='B'?' + '+fixed(beta[2],4)+' × учёба':'')+'. '+(sample==='LOO'?'Каждый ответ проверяется по модели на остальных 11 записях.':'Ошибки на тех же 12 записях, по которым построена модель.');
 const curves=research.regressionLines[scenario],ages=research.regressionLines.ages;
 const series=tag==='A'?[['A','Модель A',P.orange,18,26]]:[['B0','Работа',P.purple,23,26],['B1','С учёбой',P.green,18,25]];
 const pts=plotData[tag+scenario+sample].filter(t=>choice.group==='all'||String(t.group)===choice.group);
 const grouped=plotData[tag+scenario+sample].length===3;
 let svg=panel('Возраст и нагрузка','Годы и баллы. '+(grouped?'Ромбы — средние групп':'Ромбы — ответы')+', полосы — 95% ДИ',series.map(x=>[x[1],x[2]]));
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
 const groupNames=['18–20 лет','21 год','23–26 лет'];
 function diamonds(plot,x,y,xlabel,ylabel){
 const bins=new Map();
 pts.forEach(t=>{const key=x(t)+'/'+y(t);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(t)});
 for(const rows of bins.values()){
 const t=rows[0],cx=x(t),cy=y(t),w=(grouped?6:3.6)*Math.sqrt(rows.length);
 const tipText=(grouped?groupNames[t.group]+', средние':('Записей '+rows.length))+', '+xlabel+' '+fixed(plot===svg?t.age:t.pred,2)+', '+ylabel+' '+fixed(plot===svg?t.y:t.error,2);
 const el=add(plot,'polygon',{points:[[cx,cy-w],[cx+w,cy],[cx,cy+w],[cx-w,cy]].map(a=>a.join(',')).join(' '),fill:'#24152f',stroke:'white','stroke-width':1,tabindex:0,role:'img','aria-label':tipText});
 tooltip(el,tipText);
 }}
 diamonds(svg,t=>X(t.age),t=>Y(t.y),'возраст','нагрузка');
 if(choice.group!=='all')$('#selection').textContent='Выбраны точки группы «'+groupNames[choice.group]+'». Линии, матрица и метрики рассчитаны по всем 12 интервью.';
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
 const err=panel(sample==='LOO'?'Ошибки LOO':'Остатки на обучении',(grouped?'Средние групп. ':'')+'X — прогноз, Y — факт минус прогноз, баллы');
 const px=v=>50+45*v,py=v=>83-9*v;
 for(let j=-8;j<=8;j+=4){line(err,46,py(j),510,py(j),j?'gridline':'axis');txt(err,36,py(j)+4,j,'end')}
 for(let j=0;j<=10;j+=2)txt(err,px(j),178,j,'middle');
 diamonds(err,t=>px(t.pred),t=>py(t.error),'прогноз','ошибка');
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

