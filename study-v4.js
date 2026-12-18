const plotData={"Amidfit": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.73156, "error": -0.06489}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.08706, "error": -0.58706}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 5.99141, "error": 0.50859}], "AmidLOO": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.7548, "error": -0.08813}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.14906, "error": -0.64906}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 6.10927, "error": 0.39073}], "Alowerfit": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.40508, "error": -0.07175}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 6.8416, "error": -0.5916}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.88368, "error": 0.51632}], "AlowerLOO": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.40077, "error": -0.06744}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 6.90408, "error": -0.65408}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.99172, "error": 0.40828}], "Aupperfit": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 8.05804, "error": -0.05804}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.33253, "error": -0.58253}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 6.09915, "error": 0.50085}], "AupperLOO": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 8.10883, "error": -0.10883}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.39405, "error": -0.64405}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 6.22681, "error": 0.37319}], "Bmidfit": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.65359, "error": 0.01307}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.23393, "error": -0.73393}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 5.9207, "error": 0.5793}], "BmidLOO": [{"group": 0, "age": 19.0, "y": 7.66667, "pred": 7.64285, "error": 0.02381}, {"group": 1, "age": 21.0, "y": 6.5, "pred": 7.31823, "error": -0.81823}, {"group": 2, "age": 24.4, "y": 6.5, "pred": 5.73441, "error": 0.76559}], "Blowerfit": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.33554, "error": -0.00221}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 6.97259, "error": -0.72259}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.8206, "error": 0.5794}], "BlowerLOO": [{"group": 0, "age": 19.0, "y": 7.33333, "pred": 7.29798, "error": 0.03536}, {"group": 1, "age": 21.0, "y": 6.25, "pred": 7.05558, "error": -0.80558}, {"group": 2, "age": 24.4, "y": 6.4, "pred": 5.61345, "error": 0.78655}], "Bupperfit": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 7.97164, "error": 0.02836}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.49527, "error": -0.74527}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 6.02079, "error": 0.57921}], "BupperLOO": [{"group": 0, "age": 19.0, "y": 8.0, "pred": 7.98773, "error": 0.01227}, {"group": 1, "age": 21.0, "y": 6.75, "pred": 7.58087, "error": -0.83087}, {"group": 2, "age": 24.4, "y": 6.6, "pred": 5.85537, "error": 0.74463}]};
const research=OVERLOAD_V4.own;
ramps[P.pink]=[[0,'#fff5f6'],[50,'#fad5e5'],[100,'#f28dba']];
const initial={group:'all',sample:'LOO',scenario:'mid',view:'pearson',external:'student',pair:null,externalAge:null};
let lastCurveKey='';
const choice={...initial};
$('.dashboard').classList.add('study');
Object.assign(about,{
 own:['Собственные интервью','Две волны, возможны повторные участники'],
 a:['Модель A','Нагрузка по возрасту, 12 интервью первой волны'],
 b:['Модель B','Возраст и наличие учёбы, 12 интервью первой волны'],
 compare:['Внешняя проверка','Разные вопросы и шкалы ограничивают сопоставление']
});
function selectResearch(key,label,options){
 filter(key,'',options,choice[key],v=>{choice[key]=v;if(key==='view'||key==='scenario')choice.pair=null;if(key==='external')choice.externalAge=null;});
 const node=$('select[name='+key+']');node.title=label;node.setAttribute('aria-label',label);
}
function overview(){
 filter('wave','Волна',[['all','Обе волны'],['1','Первая волна'],['2','Вторая волна']],S.wave,v=>S.wave=v);
 const all=S.wave==='all',waves=D.own.waves.filter(w=>all||String(w.wave)===S.wave);
 const coding=all?research.coding:research.codingByWave[S.wave];
 const n=count(waves),loadN=waves.reduce((s,w)=>s+w.loadN,0);
 stats([['Интервью',n],['Средний возраст',format(all?research.profile.meanAge:waves[0].meanAge),null,'лет'],['Оценки нагрузки',loadN]]);
 $('#selection').textContent=loadN?'Из 20 интервью первой волны в модели вошли 7 точных оценок и 5 диапазонов. Вторая волна не содержит сопоставимых оценок.':'Во второй волне нет числовых оценок текущей нагрузки. Обе модели используют первую волну.';
 const colors=[P.purple,P.orange];
 const legend=waves.map(w=>['Волна '+w.wave,colors[w.wave-1]]);
 function bars(title,note,names,fn){
 const svg=panel(title,note,legend);
 groupedBars(svg,names,waves.map(w=>({name:'Волна '+w.wave,values:fn(w),color:colors[w.wave-1],action:()=>selectWave(w.wave)})),20,{labels:true,axis:'Количество записей'});
 }
 bars('Контексты интервью','Количество записей, нажмите столбец для выбора волны',['Учёба','Совмещение','Работа','Не уточнено'],w=>research.contexts.map(r=>r['wave'+w.wave]));
 bars('Возраст участников','Количество интервью по возрастным группам, лет',D.own.ageLabels,w=>w.ages);
 const names=['Сон','Концентрация','Отдых','Стресс','Восстановление','Паузы'];
 for(const [start,title] of [[0,'Проявления перегрузки'],[3,'Стресс и восстановление']]){
 const svg=panel(title,start?'О плановых паузах спрашивали только во второй волне':'Количество записей по каждому признаку',[['Есть',P.green],['Нет',P.purple],['Нет записи',P.gray]]);
 horizontal(svg,coding.slice(start,start+3).map((r,i)=>({label:names[start+i],values:[r.yes,r.no,r.missing].map((v,j)=>({n:v,color:[P.green,P.purple,P.gray][j],tip:r.field+', '+['есть','нет','нет записи'][j]+': '+v+' из '+r.eligible}))})),n);
 }
}
const aggregates={"Amid": {"inv": [[7.053204353083408, -0.31801692865779807], [-0.31801692865779807, 0.01451027811366379]], "xy": [81.5, 1764.0], "t": 2.228138851986274, "sst": 51.729166666666664, "flags": [[0, 0, 0], [0, 0, 0], [2, 2, 0]], "fit": [[0.3760580411124499, 0.06473990721259071], [3.174123337363964, 4.878565611342694], [13.090689238210391, 39.629245872013]], "LOO": [[0.47448888091821284, 0.10226184010090905], [3.509358288770051, 5.963482834796528], [16.87454779714595, 69.21238331263861]]}, "Alower": {"inv": [[7.053204353083408, -0.31801692865779807], [-0.31801692865779807, 0.01451027811366379]], "xy": [79.0, 1712.0], "t": 2.228138851986274, "sst": 48.91666666666667, "flags": [[0, 0, 0], [0, 0, 0], [2, 2, 0]], "fit": [[0.841596130592511, 0.2773825938072576], [3.0, 4.14994392692808], [12.876662636033847, 39.01886453125978]], "LOO": [[1.104747386759593, 0.4847918076734078], [3.316844919786096, 5.0728270039177445], [16.620739553418346, 68.3448481535755]]}, "Aupper": {"inv": [[7.053204353083408, -0.31801692865779807], [-0.31801692865779807, 0.01451027811366379]], "xy": [84.0, 1816.0], "t": 2.228138851986274, "sst": 56.0, "flags": [[0, 0, 0], [0, 0, 0], [1, 2, 0]], "fit": [[0.7835550181378403, 0.27329152587475436], [3.665054413542922, 6.107351786515842], [13.30471584038693, 40.55043286656944]], "LOO": [[1.0323836851813772, 0.49748689761797205], [4.05213903743315, 7.465531971174456], [17.128356040873545, 70.47899433718588]]}, "Bmid": {"inv": [[11.846880907372304, -0.4631379962192779, -1.9357277882797561], [-0.46313799621927804, 0.01890359168241952, 0.058601134215500304], [-1.9357277882797532, 0.058601134215500165, 0.7816635160680496]], "xy": [81.5, 1764.0, 71.5], "t": 2.262157162798205, "sst": 51.729166666666664, "flags": [[0, 0, 0], [0, 0, 0], [1, 3, 2]], "fit": [[0.3464083175803241, 0.045406811367885894], [3.4678638941399775, 5.65462441171978], [13.056238185255149, 35.9958572457214]], "LOO": [[0.45973161741651314, 0.0821062831629259], [3.8661749209695455, 7.028176739755238], [22.87930984026226, 116.4910439704981]]}, "Blower": {"inv": [[11.846880907372304, -0.4631379962192779, -1.9357277882797561], [-0.46313799621927804, 0.01890359168241952, 0.058601134215500304], [-1.9357277882797532, 0.058601134215500165, 0.7816635160680496]], "xy": [79.0, 1712.0, 69.0], "t": 2.262157162798205, "sst": 48.91666666666667, "flags": [[0, 0, 0], [0, 0, 0], [1, 3, 2]], "fit": [[0.9725897920605302, 0.3695982718758207], [3.0, 4.838544030360362], [12.84593572778823, 35.94970268831204]], "LOO": [[1.3114039863707245, 0.7140726358996385], [3.3445732349841957, 6.013864075212334], [22.718423405538672, 118.37540434173923]]}, "Bupper": {"inv": [[11.846880907372304, -0.4631379962192779, -1.9357277882797561], [-0.46313799621927804, 0.01890359168241952, 0.058601134215500304], [-1.9357277882797532, 0.058601134215500165, 0.7816635160680496]], "xy": [84.0, 1816.0, 74.0], "t": 2.262157162798205, "sst": 56.0, "flags": [[0, 0, 0], [0, 0, 0], [0, 4, 2]], "fit": [[0.5047258979205616, 0.11587651559277948], [3.990548204158884, 6.971733948921273], [13.266540642722067, 36.31125531998499]], "LOO": [[0.6526198314937544, 0.19149240220535835], [4.448893572181351, 8.665222445900373], [23.040196274985842, 115.08584901389537]]}};
function fitResearch(model,scenario,sample){
 const a=aggregates[model+scenario];
 const dot=(v,w)=>v.reduce((sum,x,i)=>sum+x*w[i],0);
 const beta=a.inv.map(row=>dot(row,a.xy));
 const abs=a[sample].reduce((sum,g)=>sum+g[0],0),sq=a[sample].reduce((sum,g)=>sum+g[1],0);
 const variance=a.fit.reduce((sum,g)=>sum+g[1],0)/(12-beta.length);
 const line=study=>{
 const fit=[],hi=[],lo=[];
 for(const age of research.regressionLines.ages){
 const x=[1,age,study].slice(0,beta.length),y=dot(beta,x);
 const half=a.t*Math.sqrt(variance*dot(x,a.inv.map(row=>dot(row,x))));
 fit.push(y);hi.push(y+half);lo.push(y-half);
 }
 return {fit,hi,lo};
 };
 return {model,beta,mae:abs/12,mse:sq/12,r2:1-sq/a.sst,flags:a.flags,curves:model==='A'?{A:line(0)}:{B0:line(0),B1:line(1)}};
}
function model(){
 selectResearch('sample','Оценка',[['LOO','Проверка LOO'],['fit','Обучение']]);
 selectResearch('scenario','Кодирование диапазонов',[['mid','Середины'],['lower','Нижние границы'],['upper','Верхние границы']]);
 selectResearch('view','Анализ',[['pearson','Пирсон'],['spearman','Спирмен'],['tests','Диагностика'],['pairs','Парные связи']]);
 selectResearch('group','Возраст точек на графиках',[['all','Все возрасты'],['0','18–20 лет'],['1','21 год'],['2','23–26 лет']]);
 const {sample,scenario,view}=choice,tag=S.source.toUpperCase(),d=research.scenarioData[scenario];
 const rows=d.metrics.filter(r=>r.sample===sample).map(row=>row.model==="Контроль"?row:fitResearch(row.model,scenario,sample)),r=rows.find(v=>v.model===tag),beta=r.beta;
 stats([['MAE, баллы',fixed(r.mae)],['MSE, баллы²',fixed(r.mse)],['R²',fixed(r.r2)]]);
 $('#selection').textContent='Нагрузка = '+fixed(beta[0],4)+' − '+fixed(-beta[1],4)+' × возраст'+(tag==='B'?' + '+fixed(beta[2],4)+' × учёба':'')+'. '+(sample==='LOO'?'Каждый ответ проверяется по модели на остальных 11 записях.':'Ошибки на тех же 12 записях, по которым построена модель.');
 const curves=r.curves,ages=research.regressionLines.ages;
 const series=tag==='A'?[['A','Прогноз',P.orange,18,26]]:[['B0','Работа',P.green,23,26],['B1','С учёбой',P.purple,18,25]];
 const observationColor=tag==='A'?P.purple:P.orange;
 const curveKey=tag+scenario;
 const animateCurves=(lastSource!==S.source||lastCurveKey!==curveKey)&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&typeof Element.prototype.animate==='function';
 lastCurveKey=curveKey;
 const pts=plotData[tag+scenario+sample].filter(t=>choice.group==='all'||String(t.group)===choice.group);
 const grouped=plotData[tag+scenario+sample].length===3;
 let svg=panel('Возраст и нагрузка','Возраст, лет. Нагрузка, баллы. Линии — прогноз; полосы — 95% ДИ',[...series.map(x=>[x[1],x[2]]),[grouped?'Средние оценки':'Оценки интервью',observationColor]]);
 const agePlot=svg;
 svg.parentElement.querySelector('.legend span:last-child i').classList.add('legend-observation');
 const ageGroup=age=>age<=20?'0':age===21?'1':age>=23?'2':null;
 const toggleGroup=group=>{choice.group=choice.group===group?'all':group;render()};
 const X=x=>50+(x-18)*56,Y=y=>152-y*11;
 for(let i=0;i<=12;i+=2){line(svg,42,Y(i),515,Y(i),'gridline');txt(svg,32,Y(i)+4,i,'end')}
 ages.forEach(x=>txt(svg,X(x),177,x,'middle'));
 for(const [key,name,color,lo,hi] of series){
 const c=curves[key],ii=ages.map((a,i)=>i).filter(i=>ages[i]>=lo&&ages[i]<=hi);
 const points=k=>ii.map(i=>X(ages[i])+','+Y(c[k][i]));
 const band=add(svg,'polygon',{points:[...points('hi'),...points('lo').reverse()].join(' '),fill:paint(svg,color),opacity:.16,'pointer-events':'none','data-curve':key});
 const curve=add(svg,'polyline',{points:points('fit').join(' '),fill:'none',stroke:paint(svg,color),'stroke-width':3,'stroke-linecap':'round','pointer-events':'none','data-curve':key});
 if(animateCurves){const length=curve.getTotalLength();curve.style.strokeDasharray=String(length);curve.animate([{strokeDashoffset:length},{strokeDashoffset:0}],{duration:720,easing:'cubic-bezier(.22,.75,.28,1)',fill:'backwards'});band.animate([{opacity:0},{opacity:.16}],{duration:500,delay:180,fill:'backwards'});}
 for(const i of ii){
 const label=name+', возраст '+ages[i]+', прогноз '+fixed(c.fit[i])+', ДИ '+fixed(c.lo[i],2)+' … '+fixed(c.hi[i],2);
 const point=add(svg,'circle',{cx:X(ages[i]),cy:Y(c.fit[i]),r:3.2,fill:color,role:'img',tabindex:0,'aria-label':label,'data-curve':key});
 const group=ageGroup(ages[i]);
 if(group!==null)mark(point,label+'. Выделить возрастную группу',()=>toggleGroup(group),choice.group!=='all'&&choice.group!==group,choice.group===group);
 else tooltip(point,label);
 }}
 
 const groupNames=['18–20 лет','21 год','23–26 лет'];
 function groupMarkers(plot,x,y,xlabel,ylabel){
 const bins=new Map();
 pts.forEach(t=>{const key=x(t)+'/'+y(t);if(!bins.has(key))bins.set(key,[]);bins.get(key).push(t)});
 for(const rows of bins.values()){
 const t=rows[0],cx=x(t),cy=y(t),w=(grouped?8:3.6)*Math.sqrt(rows.length);
 const [large,cook,lev]=r.flags[t.group];
 const flags='В группе: крупных остатков '+large+', влиятельных записей '+cook+', высокий рычаг у '+lev;
 const tipText=(grouped?groupNames[t.group]+', средние':('Записей '+rows.length))+', '+xlabel+' '+fixed(plot===agePlot?t.age:t.pred,2)+', '+ylabel+' '+fixed(plot===agePlot?t.y:t.error,2)+'. '+flags;
 const el=add(plot,'circle',{cx,cy,r:w,fill:paint(plot,observationColor),stroke:'#fff','stroke-width':1.6,tabindex:0,role:'img','aria-label':tipText,'data-age':t.group});
 el.style.cursor='pointer';
 const toggle=()=>toggleGroup(String(t.group));
 el.setAttribute('role','button');el.setAttribute('aria-pressed',String(choice.group===String(t.group)));
 el.addEventListener('click',toggle);
 el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
 
 const highlight=on=>document.querySelectorAll('#charts [data-age]').forEach(node=>node.style.opacity=on&&node.dataset.age!==String(t.group)?'.32':'1');
 for(const event of ['pointerenter','focus'])el.addEventListener(event,()=>highlight(true));
 for(const event of ['pointerleave','blur'])el.addEventListener(event,()=>highlight(false));
 tooltip(el,tipText);
 }}
 groupMarkers(svg,t=>X(t.age),t=>Y(t.y),'возраст','нагрузка');
 if(choice.group!=='all')$('#selection').textContent='Выбраны точки группы «'+groupNames[choice.group]+'». Линии, матрица и метрики рассчитаны по всем 12 интервью.';
 if(view==='tests'){
 const t=research.tests.find(x=>x.model===tag),f=research.influence.find(x=>x.model===tag);
 summaryPanel('Диагностика модели '+tag,'Только обучение по серединам диапазонов, n = 12',[
 ['Кёнкер, LM и p',fixed(t.koenkerBP)+' / '+fixed(t.bpP,4)],['Жарка — Бера, JB и p',fixed(t.jb)+' / '+fixed(t.jbP,4)],['Рычаг выше 2p/n',f.highLeverage],['Расстояние Кука выше 4/n',f.highCook]]);
 }else if(view==='pairs'){
 summaryPanel('Связи с нагрузкой','Спирмен, число полных пар указано отдельно',research.pairwiseScenarios[scenario].map(x=>[x.variable,'ρ = '+fixed(x.rho)+', n = '+x.n]));
 }else{
 svg=panel('Матрица корреляций',(view==='pearson'?'Пирсон':'Спирмен')+', 12 интервью. Выберите пару переменных');
 const names=['Возраст','Учёба','Нагрузка'];
 names.forEach((name,i)=>{
 txt(svg,105,35+i*50,name,'end');txt(svg,170+i*116,178,name,'middle');
 names.forEach((other,j)=>{
 const x=112+j*116,y=6+i*50,v=research.correlationScenarios[scenario][view][i][j],id='fire'+i+j;
 const g=add(svg.querySelector('defs'),'linearGradient',{id,x1:0,x2:0,y1:0,y2:1});
 // The cell gradients follow the signed correlation palette in the PDF.
 const stops=[
 [-1,'#8747da','#a767e5'],
 [-0.496,'#b66ce6','#cf8aec'],
 [-0.482,'#b86ee7','#d18ded'],
 [-0.372,'#c679eb','#dda8ef'],
 [-0.178,'#dca7ef','#f2d8f3'],
 [0,'#fff5f6','#fff5f6'],
 [0.163,'#fef0f3','#f9c7db'],
 [0.386,'#f9c2d8','#f398c0'],
 [0.5,'#f7b3cd','#f28dba'],
 [1,'#fb8b34','#ff8a00']
 ];
 const value=Math.max(-1,Math.min(1,Number(v.toFixed(3))));
 const hi=Math.max(1,stops.findIndex(stop=>value<=stop[0]));
 const lo=stops[hi-1],up=stops[hi],t=(value-lo[0])/(up[0]-lo[0]);
 const interpolate=(a,b)=>'rgb('+[1,3,5].map(k=>Math.round(parseInt(a.slice(k,k+2),16)*(1-t)+parseInt(b.slice(k,k+2),16)*t)).join(',')+')';
 const shades=[1,2].map(k=>interpolate(lo[k],up[k]));
 shades.forEach((color,k)=>add(g,'stop',{offset:k,'stop-color':color}));
  const label=name+' / '+other+', '+fixed(v,5);
 const pair=[Math.min(i,j),Math.max(i,j)].join(':');
 const selected=choice.pair===pair;
 const cell=rect(svg,x,y,114,48,'url(#'+id+')',{'data-cell':i+j,role:'img',tabindex:0,'aria-label':label});
 if(i!==j){mark(cell,label,()=>{choice.pair=selected?null:pair;render()},!!choice.pair&&!selected,selected);cell.setAttribute('aria-pressed',String(selected));}
 else tooltip(cell,label);
 txt(svg,x+57,y+29,fixed(v),'middle',{'data-value':''});
 });});
 const scaleId='correlation-scale';
 const scale=add(svg.querySelector('defs'),'linearGradient',{id:scaleId,x1:0,x2:0,y1:1,y2:0});
 [[0,'#8747da'],[.25,'#c87aeb'],[.5,'#fff5f6'],[.75,'#f28dba'],[1,'#ff8a00']].forEach(([offset,color])=>add(scale,'stop',{offset,'stop-color':color}));
 rect(svg,478,6,12,148,'url(#'+scaleId+')');
 [[1,'+1'],[.5,'+0,5'],[0,'0'],[-.5,'−0,5'],[-1,'−1']].forEach(([v,label])=>{const y=6+(1-v)*74;line(svg,490,y,495,y);txt(svg,499,y+4,label);});
 if(choice.pair){
  const [i,j]=choice.pair.split(':').map(Number);
  const v=research.correlationScenarios[scenario][view][i][j];
  const studyPair=i===1||j===1;
  $('#selection').textContent='Выбрана связь: '+names[i].toLowerCase()+' и '+names[j].toLowerCase()+', '+fixed(v)+'. '+(studyPair?'Модель B учитывает учёбу. Она выделена в сравнении.':'Модель A описывает связь возраста и нагрузки. Она выделена в сравнении.')+' Коэффициент рассчитан по всем 12 интервью.';
  if(!studyPair||tag==='B')agePlot.parentElement.classList.add('correlation-linked');
 }
 }
 const err=panel(sample==='LOO'?'Ошибки LOO':'Остатки на обучении',(grouped?'Средние групп. ':'')+'X — прогноз, Y — факт минус прогноз, баллы',[]);
 const counts=r.flags[2];
 err.parentElement.querySelector('.note').textContent='Прогноз и ошибка, баллы. 23–26 лет: влиятельных '+counts[1]+', крупных ошибок '+counts[0];
 const px=v=>50+112*(v-5),py=v=>83-67*v;
 for(let j=-1;j<=1;j+=.5){line(err,46,py(j),510,py(j),j?'gridline':'axis');txt(err,36,py(j)+4,String(j).replace('.',','),'end')}
 for(let j=5;j<=9;j++)txt(err,px(j),178,j,'middle');
 groupMarkers(err,t=>px(t.pred),t=>py(t.error),'прогноз','ошибка');
 svg=panel('Сравнение моделей',(sample==='LOO'?'Проверка LOO':'Обучение')+', по 12 записей. Выберите строку A или B');
 ['Модель','MAE','MSE','R²'].forEach((x,i)=>txt(svg,75+i*130,22,x,'middle',{class:'comparison-heading'}));
 const linkedModel=choice.pair?(choice.pair.includes('1')?'B':'A'):null;
 if(linkedModel)svg.parentElement.classList.add('correlation-linked');
 rows.forEach((row,i)=>{
 const y=30+49*i;
 const hue=[P.pink,P.purple,P.orange][i];
 const rowPalettes=[
  [[0,'#f28dba'],[.5,'#fad5e5'],[1,'#fff5f6']],
  [[0,'#8747da'],[.5,'#f7a5d4'],[1,'#ffffff']],
  [[0,'#ff3038'],[1/3,'#ff8a00'],[2/3,'#ffd51b'],[1,'#fff58a']]
 ];
 const rowFillId='comparison-row-'+i;
 const rowFill=add(svg.querySelector('defs'),'linearGradient',{id:rowFillId,gradientUnits:'userSpaceOnUse',x1:16,x2:532,y1:0,y2:0});
 rowPalettes[i].forEach(([offset,color])=>add(rowFill,'stop',{offset,'stop-color':color}));
 rect(svg,8,y,524,44,'url(#'+rowFillId+')');
 rect(svg,8,y,8,44,hue);
 const bar=rect(svg,8,y,524,44,'transparent');
 if(i)mark(bar,'Открыть модель '+row.model,()=>{S.source=row.model.toLowerCase();render()},false,row.model===linkedModel);
 [row.model,fixed(row.mae),fixed(row.mse),fixed(row.r2)].forEach((x,j)=>txt(svg,75+j*130,y+27,x,'middle'));
 });
}
function external(){
 selectResearch('external','Источник',[['student','Student Stress Monitoring'],['osmi','OSMI 2017–2021']]);
 if(choice.external==='student'){
 const d=OVERLOAD_V4.external.student;
 const selected=d.byAge.find(r=>String(r.age)===choice.externalAge);
 stats([['Интервью',selected?selected.ownN:7],['Анкеты Student',selected?selected.studentN:750],['ρ прогноза',fixed(d.rho)]]);
 $('#selection').textContent=(selected?'Возраст '+selected.age+' лет выбран на обоих графиках. ':'Выберите возраст на любом столбце. ')+'Сопоставляем порядок оценок на разных шкалах. ρ рассчитан по всем 750 анкетам.';
 for(const [name,key,max,color] of [['Прогноз по 7 интервью','predictedLoad',10,P.purple],['Средняя перегруженность Student','studentMean',5,P.orange]]){
 const svg=panel(name,'Возраст в годах, шкала '+(max===10?'0–10':'1–5')+' баллов');
 groupedBars(svg,d.ages,[{name,values:d.byAge.map(r=>+r[key].toFixed(2)),color,action:i=>{const age=String(d.ages[i]);choice.externalAge=choice.externalAge===age?null:age;render()},selection:selected?d.ages.find(age=>String(age)===choice.externalAge):undefined}],max,{labels:true,axis:'Возраст (лет)'});
 svg.querySelectorAll('[data-value]').forEach(label=>label.textContent=label.textContent.replace('.',','));
 }
 summaryPanel('Общие возрасты','Число записей интервью / анкет Student',d.byAge.map(r=>[r.age+(r.age===21?' год':' лет'),r.ownN+' / '+r.studentN]));
 summaryPanel('Ранговое сопоставление','Прогноз по возрасту сопоставлен с каждой из 750 анкет',[
 ['Возраст и нагрузка в интервью, ρ',fixed(d.ownRhoByScenario.mid)],['Возраст и нагрузка Student, ρ',fixed(d.studentAgeRho)],['Прогноз и ответы Student, ρ',fixed(d.rho)],['Прогноз и ответы Student, τ Кендалла',fixed(d.tau)]]);
 return;
 }
 const d=OVERLOAD_V4.external.osmi;
 filter('year','Год',[['all','Все годы'],...d.rankByYear.map(r=>[r.year,r.year])],S.year,v=>S.year=v);
 const rows=D.osmi.filter(r=>S.year==='all'||String(r.year)===S.year),active=activeRows(rows);
 const keys=Object.keys(interference),pairKeys=keys.slice(0,4),pairs=rows.filter(r=>pairKeys.includes(r.interference_treated)&&pairKeys.includes(r.interference_untreated)),activePairs=activeRows(pairs);
 const rho=S.year==='all'?.359143247:d.rankByYear.find(r=>String(r.year)===S.year).rho;
 stats([[S.pick?'Выделено анкет':'Анкеты OSMI',count(active)],['Парные ответы',count(activePairs)],['ρ Спирмена',fixed(rho)]]);
 $('#selection').textContent=S.pick?'Выделение: '+S.pick.label+'. На графиках выделены соответствующие ответы. ρ рассчитан по всем парам выбранного года.':'Выберите столбец или ячейку, чтобы выделить связанные ответы. ρ связывает два сценария внутри OSMI.';
 const svg=panel('Рабочий контекст интервью','16 записей двух волн',[['Есть',P.green],['Нет',P.purple],['Нет записи',P.gray]]);
 horizontal(svg,['Стресс','Перенос отдыха','Нарушение сна'].map((label,i)=>({label,values:[[9,0,7],[11,0,5],[7,1,8]][i].map((n,j)=>({n,color:[P.green,P.purple,P.gray][j],tip:label+', '+['есть','нет','нет записи'][j]+': '+n}))})),16);
 for(const [key,title,color] of [['interference_untreated','Без лечения',P.orange],['interference_treated','При эффективном лечении',P.purple]]){
 const vals=keys.map(k=>count(rows.filter(r=>r[key]===k)));
 const plot=panel(title,'OSMI, частота влияния состояния на работу, анкеты',selectionLegend(color));
 groupedBars(plot,keys.map(k=>interference[k]),series(rows,active,key,keys,color,i=>setPick({[key]:keys[i]},title+': '+interference[keys[i]]),title),Math.max(4,4*Math.ceil(Math.max(...vals)/4)),{labels:true,axis:'Количество записей'});
 }
 const mat=panel('Парные ответы OSMI','Строки: при лечении. Столбцы: без лечения. Выберите ячейку');
 const matrix=source=>pairKeys.map(a=>pairKeys.map(b=>count(source.filter(r=>r.interference_treated===a&&r.interference_untreated===b))));
 const data=matrix(pairs),selected=matrix(activePairs),max=Math.max(1,...data.flat());
 const heatX=158,heatY=5,cw=93,ch=39;
 data.forEach((row,i)=>{
  txt(mat,heatX-7,heatY+i*ch+24,interference[pairKeys[i]],'end');
  txt(mat,heatX+(i+.5)*cw,178,interference[pairKeys[i]],'middle');
  row.forEach((v,j)=>{
   const x=heatX+cw*j,y=heatY+ch*i,n=selected[i][j];
   const label='При лечении: '+interference[pairKeys[i]]+', без лечения: '+interference[pairKeys[j]]+' — '+v+' анкет';
   const cell=rect(mat,x,y,cw-2,ch-2,v?heatColor(1+4*v/max):P.gray,{'data-cell':i+j});
   if(v){mark(cell,label+(S.pick?', выделено '+n:''),()=>setPick({interference_treated:pairKeys[i],interference_untreated:pairKeys[j]},interference[pairKeys[i]]+' при лечении / '+interference[pairKeys[j]]+' без лечения'),!!S.pick&&n===0,!!S.pick&&n===v);cell.setAttribute('aria-pressed',String(!!S.pick&&n===v));}
   else tooltip(cell,label);
   txt(mat,x+(cw-2)/2,y+24,S.pick?n+' / '+v:v,'middle',{'data-value':'','pointer-events':'none'});
  });
 });
 txt(mat,6,69,'Анкет');
 rect(mat,8,83,76,12,P.orange);
 [0,Math.round(max/2),max].forEach((value,i)=>txt(mat,8+i*76/2,112,value,['start','middle','end'][i]));

}
window.studyViews={own:overview,a:model,b:model,compare:external};
function clearResearch(){Object.assign(choice,initial);S.year=S.wave='all';S.pick=null;}
$('#reset').addEventListener('click',clearResearch,true);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('.sources').open)clearResearch()},true);
render();

