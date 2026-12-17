'use strict';
/* v4 own-data overview. Only aggregated public outputs are rendered here. */
let v4Correlation='pearson',v4Scenario='mid',v4Model='both',v4Sample='both';
function ownV4(){
 const d=OVERLOAD_V4.own;
 const waveOptions=[['all','Обе волны'],['1','Первая волна'],['2','Вторая волна']];
 filter('wave','Волна',waveOptions,S.wave,v=>S.wave=v);
 const n=S.wave==='all'?40:20,loadN=S.wave==='1'?12:S.wave==='2'?0:12;
 stats([
  ['Записи интервью',String(n),'Записи, не уникальные участники'],
  ['Волны',S.wave==='all'?'2':'1','По 20 записей в каждой волне'],
  ['Оценки нагрузки',String(loadN),'Числовые оценки доступны в первой волне'],
  ['В регрессионной выборке',String(loadN),'Шкала текущей нагрузки 0–10']
 ]);
 $('#selection').textContent='Основной анализ собственных интервью. Количественные модели рассчитаны на 12 записях первой волны; индивидуальные точки и ответы не публикуются.';
 $('#hint').textContent='Пропуски не трактуются как отрицательные ответы. Количество записей интервью не равно числу уникальных людей.';
 summaryPanel('Состав исследовательского массива','Число записей интервью по выбранным волнам',[
  ['Первая волна',S.wave==='2'?0:20],['Вторая волна',S.wave==='1'?0:20],['Записей в выбранной выборке',n],['Количественная выборка нагрузки',loadN]
 ]);
 summaryPanel('Контексты интервью','Число записей в выбранной выборке',d.contexts.map(r=>[
  r.context,S.wave==='1'?r.wave1:S.wave==='2'?r.wave2:r.n
 ]));
 summaryPanel('Возрастной профиль полной выборки','Агрегаты по 40 записям интервью; не пересчитываются при фильтре волны',[
  ['Средний возраст',fixed(d.profile.meanAge,1)+' года'],
  ['Медианный возраст',d.profile.medianAge+' года'],
  ['Стандартное отклонение',fixed(d.profile.sdAge,2)+' года'],
  ['Диапазон',d.profile.minAge+'–'+d.profile.maxAge+' лет']
 ]);
 const coding=panel('Кодировка интервью','Да / нет / не зафиксировано. Знаменатель показан отдельно; плановые паузы доступны только в первой волне.');
 (S.wave==='all'?d.coding:d.codingByWave[S.wave]).forEach((r,i)=>{
  const y=15+i*27;
  txt(coding,10,y+13,r.field);
  txt(coding,530,y+13,r.yes+' / '+r.no+' / '+r.missing+' · n='+r.eligible,'end',{'font-size':12});
  line(coding,10,y+20,530,y+20,'gridline');
 });
 const codingSensitivity=panel('Устойчивость качественной кодировки','Доля известных ответов = (да + нет) / применимые записи. Сравнение полного набора и исключения двух записей каждой волны.',
  [['Все записи',P.orange],['Без двух W1',P.purple],['Без двух W2',P.green]]);
 d.codingSensitivity.forEach((r,i)=>{
  const y=13+i*28;
  txt(codingSensitivity,145,y+16,r.field,'end',{'font-size':10});
  [['all',P.orange],['withoutW1',P.purple],['withoutW2',P.green]].forEach(([key,color],j)=>{
   const v=r[key],barY=y+j*7;
   rect(codingSensitivity,155,barY,250*v.share,5,color,{opacity:.85});
   txt(codingSensitivity,412,barY+5,(v.share*100).toFixed(1)+'% · n='+v.eligible,'start',{'font-size':9});
  });
 });
 const pairN=panel('Доступность пар качественных признаков','Полная выборка — 40 записей. Число совместно заполненных ответов, а не коэффициент корреляции; знаменатели различаются из-за пропусков.',[['Больше пар',P.green]]);
 const pairX=142,pairY=10,pairW=55,pairH=25,maxPair=28;
 for(let i=0;i<6;i++){
  txt(pairN,pairX-8,pairY+i*pairH+15,d.codingPairN.labels[i],'end',{'font-size':10});
  for(let j=0;j<6;j++){
   const value=d.codingPairN.values[i][j],cell=rect(pairN,pairX+j*pairW,pairY+i*pairH,50,20,P.green,{opacity:.12+.75*value/maxPair,stroke:'#777','stroke-width':.5});
   txt(pairN,pairX+j*pairW+25,pairY+i*pairH+14,value,'middle',{'font-size':10,'font-weight':700});
   tooltip(cell,d.codingPairN.labels[i]+' × '+d.codingPairN.labels[j]+': '+value+' совместно заполненных пар');
  }
  txt(pairN,pairX+i*pairW+25,176,d.codingPairN.labels[i],'middle',{'font-size':9});
 }
 if(S.wave==='2'){
  const unavailable=panel('Количественные модели и корреляции','Во второй волне числовые оценки нагрузки не собирались; расчёты на этой подвыборке недоступны.');
  txt(unavailable,270,92,'Недостаточно данных для расчёта','middle');
 } else {
 filter('sample','Тип оценки',[['both','Обучение и LOO'],['fit','Только обучение'],['LOO','Только LOO']],v4Sample,v=>v4Sample=v);
 filter('model','Модель на графике',[['both','A и B'],['A','Только A'],['B','Только B']],v4Model,v=>v4Model=v);
 filter('scenario','Кодирование диапазонов',[
  ['lower','Нижние границы'],['mid','Середины диапазонов'],['upper','Верхние границы']
 ],v4Scenario,v=>v4Scenario=v);
 const formatMetric=v=>Number(v).toFixed(3).replace('.',',');
 const scenarioData=d.scenarioData[v4Scenario];
 const sensitivity=d.sensitivity.find(r=>r.scenario===v4Scenario);
 filter('correlation','Метод корреляции',[['pearson','Пирсон'],['spearman','Спирмен']],v4Correlation,v=>v4Correlation=v);
 const matrix={...d.correlation[v4Correlation],values:d.correlationScenarios[v4Scenario][v4Correlation]},names=matrix.labels;
 const heat=panel('Корреляции собственных данных', (v4Correlation==='pearson'?'Пирсон':'Спирмен')+'. Оранжевый — положительная, фиолетовый — отрицательная связь; интенсивность отражает модуль коэффициента. n = 12.',[['Положительная',P.orange],['Отрицательная',P.purple]]);
 const x0=130,y0=8,cell=55;
 const cellColor=v=>v>=0?'#ff8a00':'#8747da';
 for(let i=0;i<3;i++){
  txt(heat,x0-8,y0+i*cell+27,names[i],'end');
  txt(heat,x0+i*cell+25,174,names[i],'middle');
  for(let j=0;j<3;j++){
   const v=matrix.values[i][j],x=x0+j*cell,y=y0+i*cell;
   const cellRect=rect(heat,x,y,50,48,cellColor(v),{opacity:.12+.72*Math.abs(v),stroke:'#555','stroke-width':.6,tabindex:0,role:'img','aria-label':(v4Correlation==='pearson'?'Пирсон':'Спирмен')+' '+names[i]+' / '+names[j]+': '+fixed(v,3)});
   txt(heat,x+25,y+28,fixed(v,3),'middle',{'font-weight':700,'font-size':16});
   tooltip(cellRect,(v4Correlation==='pearson'?'Пирсон':'Спирмен')+': '+fixed(v,3)+'. Пар: 12');
  }
 }
 summaryPanel('Связи с нагрузкой','Спирмен; парные наблюдения. В редких категориях минимальная частота равна 1.',d.pairwiseScenarios[v4Scenario].map(r=>[
  r.variable,'ρ = '+fixed(r.rho,3)+' · n = '+r.n
 ]));

 summaryPanel('Модель A и модель B','Коэффициенты обновляются вместе со сценарием кодирования',[
  ['A: y = '+formatMetric(scenarioData.betas.A[0])+' '+(scenarioData.betas.A[1]<0?'− ':'+ ')+formatMetric(Math.abs(scenarioData.betas.A[1]))+' × возраст','n = 12'],
  ['B: y = '+formatMetric(scenarioData.betas.B[0])+' '+(scenarioData.betas.B[1]<0?'− ':'+ ')+formatMetric(Math.abs(scenarioData.betas.B[1]))+' × возраст + '+formatMetric(scenarioData.betas.B[2])+' × учёба','n = 12'],
  ['Контроль: среднее обучающей выборки',formatMetric(scenarioData.controlMean)+' балла']
 ]);
 const scenarioLabel={lower:'нижние границы',mid:'середины диапазонов',upper:'верхние границы'}[v4Scenario];
 const curveLegend=v4Model==='A'?[['Модель A',P.orange]]:v4Model==='B'?[['B · учёба не указана',P.purple],['B · учёба указана',P.green]]:[['Модель A',P.orange],['B · учёба не указана',P.purple],['B · учёба указана',P.green]];
 const curves=panel('Регрессионные линии и 95% интервалы','Сценарий: '+scenarioLabel+'. Выбор: '+(v4Model==='both'?'модели A и B': 'модель '+v4Model)+'. Точечные 95% t-интервалы среднего прогноза. Ось расширена до 12, так как верхняя граница CI может превышать шкалу нагрузки 0–10. В группе B без учёбы только 2 записи, поэтому интервал широк. Индивидуальные наблюдения не показаны.',curveLegend);
 const xx=age=>54+(age-18)*56.5,yy=value=>158-value*11.5;
 for(let v=0;v<=12;v+=2){line(curves,48,yy(v),520,yy(v),'gridline');txt(curves,40,yy(v)+4,v,'end');}
 for(let age=18;age<=26;age+=2){const x=xx(age);line(curves,x,18,x,158,'gridline');txt(curves,x,168,age,'middle');}
 const drawCurve=(curve,color)=>{
  const upper=curve.hi.map((v,i)=>xx(d.regressionLines.ages[i])+','+yy(v));
  const lower=[...curve.lo].reverse().map((v,i)=>xx(d.regressionLines.ages[curve.lo.length-1-i])+','+yy(v));
  add(curves,'polygon',{points:upper.concat(lower).join(' '),fill:color,opacity:.13,'pointer-events':'none'});
  add(curves,'polyline',{points:curve.fit.map((v,i)=>xx(d.regressionLines.ages[i])+','+yy(v)).join(' '),fill:'none',stroke:color,'stroke-width':2.5,'pointer-events':'none'});
 };
 const curvesData=d.regressionLines[v4Scenario];
 if(v4Model==='both'||v4Model==='A')drawCurve(curvesData.A,P.orange);
 if(v4Model==='both'||v4Model==='B'){drawCurve(curvesData.B0,P.purple);drawCurve(curvesData.B1,P.green);}
 txt(curves,8,90,'Нагрузка, баллы 0–10','middle',{transform:'rotate(-90 8 90)','font-size':11});
 txt(curves,285,183,'Возраст, лет','middle');


 summaryPanel('Чувствительность модели A','Это диапазон результатов сценариев кодирования, а не доверительный интервал; MAE в баллах, MSE в баллах²',[
  ['Уравнение','y = '+formatMetric(sensitivity.intercept)+' '+(sensitivity.slope<0?'− ':'+ ')+formatMetric(Math.abs(sensitivity.slope))+' × возраст'],
  ['ρ Спирмена / R² LOO',formatMetric(sensitivity.rho)+' / '+formatMetric(sensitivity.r2)],
  ['MAE / MSE LOO',formatMetric(sensitivity.mae)+' / '+formatMetric(sensitivity.mse)]
 ]);
 const range=d.scenarioRange;
 summaryPanel('Полный диапазон 32 комбинаций кодирования','Минимум — максимум; не доверительный интервал',[
  ['Свободный член / наклон A',formatMetric(range.intercept[0])+' … '+formatMetric(range.intercept[1])+' / '+formatMetric(range.slope[0])+' … '+formatMetric(range.slope[1])],
  ['ρ Спирмена / r Пирсона',formatMetric(d.endpointRange.spearman[0])+' … '+formatMetric(d.endpointRange.spearman[1])+' / '+formatMetric(d.endpointRange.pearson[0])+' … '+formatMetric(d.endpointRange.pearson[1])],
  ['MAE / MSE LOO',formatMetric(range.mae[0])+' … '+formatMetric(range.mae[1])+' / '+formatMetric(range.mse[0])+' … '+formatMetric(range.mse[1])],
  ['R² LOO',formatMetric(range.r2loo[0])+' … '+formatMetric(range.r2loo[1])]
 ]);
 const rows=scenarioData.metrics.filter(r=>v4Sample==='both'||r.sample===v4Sample);
 const svg=panel(v4Sample==='both'?'Сравнение моделей':'Метрики · '+(v4Sample==='fit'?'обучение':'LOO'),'MAE — баллы, MSE — баллы², R² без единиц. Отрицательные R² сохранены; n для каждой модели = 12.');
 const labels=rows.map(r=>r.model+' · '+r.sample);
 const metrics=rows.map((r,i)=>[labels[i], 'MAE '+formatMetric(r.mae)+'; MSE '+formatMetric(r.mse)+'; R² '+formatMetric(r.r2)]);
 metrics.forEach(([label,value],i)=>{const y=9+i*27;txt(svg,10,y+13,label);txt(svg,528,y+13,value,'end',{'font-size':12});line(svg,10,y+20,530,y+20,'gridline')});
 summaryPanel('Диагностика и ограничения','Тесты на n = 12. Остатки и Q–Q точки по отдельным интервью не публикуются из-за риска раскрытия; Cook > 4/n, leverage > 2p/n; показаны агрегированные диагностики',[
  ['BP p · A / B',formatMetric(d.tests[0].bpP)+' / '+formatMetric(d.tests[1].bpP)],
  ['JB p · A / B',formatMetric(d.tests[0].jbP)+' / '+formatMetric(d.tests[1].jbP)],
  ['Cook max · A / B; выше порога',formatMetric(d.influence[0].maxCook)+' / '+formatMetric(d.influence[1].maxCook)+'; '+d.influence[0].highCook+' / '+d.influence[1].highCook],
  ['Leverage max · A / B; выше порога',formatMetric(d.influence[0].maxLeverage)+' / '+formatMetric(d.influence[1].maxLeverage)+'; '+d.influence[0].highLeverage+' / '+d.influence[1].highLeverage]
 ]);
 }
 summaryPanel('Внешняя проверка и сопоставимость','Внешние источники не заменяют основную модель собственных интервью',[
  ['Student Stress Monitoring',843],
  ['Общая возрастная выборка Student',750],
  ['Собственные интервью в возрастах 18–21',7],
  ['OSMI: отобранные анкеты / парные ответы', '1 463 / 903']
 ]);
}
function osmiExtra(){
 const d=OVERLOAD_V4.external.osmi;
 const order=['Never','Rarely','Sometimes','Often'];
 const labels=['Никогда','Редко','Иногда','Часто'];
 const heat=panel('Парные ответы OSMI','Строки — при эффективном лечении; столбцы — без лечения. Только 903 полные пары ответов; «Не применимо» не входит в эту матрицу.');
 const x0=145,y0=18,cw=57,ch=34,max=295;
 for(let i=0;i<4;i++){
  txt(heat,x0-8,y0+i*ch+20,labels[i],'end',{'font-size':10});
  txt(heat,x0+i*cw+25,174,labels[i],'middle',{'font-size':10});
  for(let j=0;j<4;j++){
   const value=d.pairedMatrix[i][j],cell=rect(heat,x0+j*cw,y0+i*ch,52,29,P.green,{opacity:.12+.75*value/max,stroke:'#777','stroke-width':.5});
   txt(heat,x0+j*cw+26,y0+i*ch+19,value,'middle',{'font-size':11,'font-weight':700});
   tooltip(cell,labels[i]+' при лечении / '+labels[j]+' без лечения: '+value+' пар');
  }
 }
 const chart=panel('Ранговая связь OSMI по годам','ρ Спирмена между парными ответами; n — число полных пар в каждом году.');
 const xStart=64,step=88,base=145,scale=205;
 for(let v=0;v<=.6;v+=.2){const y=base-v*scale;line(chart,42,y,520,y,'gridline');txt(chart,34,y+4,v.toFixed(1),'end',{'font-size':10});}
 d.rankByYear.forEach((r,i)=>{
  const x=xStart+i*step,h=r.rho*scale;
  rect(chart,x,base-h,42,h,P.green,{opacity:.8});
  txt(chart,x+21,base-h-7,r.rho.toFixed(3),'middle',{'font-size':11,'font-weight':700});
  txt(chart,x+21,164,r.year,'middle');
  txt(chart,x+21,176,'n='+r.paired,'middle',{'font-size':10});
 });
 txt(chart,285,18,'ρ Спирмена','middle',{'font-size':11});
}
function validationExtra(){
 const d=OVERLOAD_V4.external.student;
 summaryPanel('Общие возрастные группы','Возраст 18–21; собственные интервью и Student показаны раздельно',d.byAge.map(r=>[
  String(r.age)+' лет','Own n='+r.ownN+' · Student n='+r.studentN
 ]));
 const coverage=panel('Покрытие возрастов по источникам','Общие возрастные группы — 18–21 год. Возрасты 23 и 25 представлены только в Own.');
 txt(coverage,95,20,'Возраст','middle',{'font-size':11,'font-weight':700});
 txt(coverage,265,20,'Own · n','middle',{'font-size':11,'font-weight':700});
 txt(coverage,440,20,'Student · n','middle',{'font-size':11,'font-weight':700});
 d.ageCoverage.forEach((r,i)=>{
  const y=30+i*25;
  rect(coverage,35,y,470,21,i%2?'#fff2f8':'#fffae6',{opacity:.7});
  txt(coverage,95,y+15,r.age+' лет','middle');
  txt(coverage,265,y+15,r.ownN,'middle',{'font-weight':700});
  txt(coverage,440,y+15,r.studentN,'middle',{'font-weight':700});
 });
 summaryPanel('Средние значения по возрасту','Шкалы не объединяются: Own — прогноз 0–10; Student — среднее 1–5',d.byAge.map(r=>[
  String(r.age)+' лет',r.predictedLoad.toFixed(2)+' / 10 · '+r.studentMean.toFixed(2)+' / 5'
 ]));
 const ownAgeChart=panel('Прогноз собственной нагрузки по возрасту','Модель A; шкала 0–10. n Own по возрастным группам указан под осью.');
 const ownBase=145,ownScale=12,ageX=[88,198,308,418];
 for(let tick=0;tick<=10;tick+=5){const y=ownBase-tick*ownScale;line(ownAgeChart,48,y,520,y,'gridline');txt(ownAgeChart,40,y+4,tick,'end',{'font-size':10});}
 d.byAge.forEach((r,i)=>{
  const x=ageX[i],h=r.predictedLoad*ownScale;
  rect(ownAgeChart,x,ownBase-h,42,h,P.orange,{opacity:.82});
  txt(ownAgeChart,x+21,ownBase-h-7,r.predictedLoad.toFixed(2),'middle',{'font-size':10,'font-weight':700});
  txt(ownAgeChart,x+21,164,r.age,'middle');
  txt(ownAgeChart,x+21,180,'n='+r.ownN,'middle',{'font-size':10});
 });
 const studentAgeChart=panel('Средняя оценка Student по возрасту','Внешний источник; исходная шкала 1–5. n Student указан под осью.');
 const studentBase=145,studentScale=24;
 for(let tick=0;tick<=5;tick++){const y=studentBase-tick*studentScale;line(studentAgeChart,48,y,520,y,'gridline');txt(studentAgeChart,40,y+4,tick,'end',{'font-size':10});}
 d.byAge.forEach((r,i)=>{
  const x=ageX[i],h=r.studentMean*studentScale;
  rect(studentAgeChart,x,studentBase-h,42,h,P.purple,{opacity:.82});
  txt(studentAgeChart,x+21,studentBase-h-7,r.studentMean.toFixed(2),'middle',{'font-size':10,'font-weight':700});
  txt(studentAgeChart,x+21,164,r.age,'middle');
  txt(studentAgeChart,x+21,180,'n='+r.studentN,'middle',{'font-size':10});
 });
 summaryPanel('Ранговое сопоставление','Разные шкалы и уровни наблюдения; это внешнее сопоставление, не оценка общей ошибки',[
  ['Own · 7 интервью, нижние / средние / верхние',fixed(d.ownRhoByScenario.lower,3)+' / '+fixed(d.ownRhoByScenario.mid,3)+' / '+fixed(d.ownRhoByScenario.upper,3)],
  ['Student · возраст и перегруженность, n=750',fixed(d.studentAgeRho,3)],
  ['Перенос ранжирования · 7 → 750, ρ / τ-b',fixed(d.rho,3)+' / '+fixed(d.tau,3)],
  ['Наклон по сценариям кодирования',fixed(d.externalSlopeRange[0],3)+' … '+fixed(d.externalSlopeRange[1],3)]
 ]);
 summaryPanel('Матрица сопоставимости источников','Наличие признака не означает одинаковую формулировку или шкалу',[
  ['Возраст','Own ✓ · Student ✓ · OSMI ✓'],
  ['Нагрузка','Own 0–10 · Student 1–5 · OSMI —'],
  ['Стресс / состояние','Own качественно · Student 1–5 · OSMI самоотчёт'],
  ['Сон, отдых, рабочий контекст','Own ✓ · Student ✓ · OSMI рабочее влияние']
 ]);
}
about.own=['Собственный датасет','Основной источник: 40 записей интервью; регрессионная подвыборка — 12 записей.'];
about.student=['Внешний источник: Student Stress Monitoring','843 анкеты; используется для сопоставления, не для основных регрессионных моделей.'];
about.osmi=['Внешний источник: OSMI 2017–2021','1 463 отобранные анкеты; парные ответы по вопросам влияния на работу — 903.'];
about.compare=['Валидация и внешнее сопоставление','Сопоставление источников с разными выборками, вопросами и шкалами; не тест абсолютной точности модели.'];
window.studyViews.own=ownV4;
window.studyViews.student=()=>{student();summaryPanel('Паспорт Student Stress Monitoring','Внешний источник; не используется для основных регрессий Own', [['Анкеты',843],['Шкалы нагрузки / стресса / отдыха','1–5'],['Возрастное пересечение','18–21 год · n=750'],['Собственные интервью в этом пересечении',7]]);};
window.studyViews.osmi=()=>{osmi();osmiExtra();summaryPanel('Паспорт OSMI 2017–2021','Внешний источник; колонки tech_role, age и парные вопросы treatment сопоставлены по mapping-файлу за 2017–2021 годы', [['Исходные анкеты',1836],['После отбора по IT-роли',1463],['Доступны возрастные данные',1461],['Полные парные ответы',903]]);};
window.studyViews.compare=()=>{compare();validationExtra();};

// Reset scenario-only state before the shared reset handler re-renders the page.
$('#reset').addEventListener('click',()=>{v4Correlation='pearson';v4Scenario='mid';v4Model='both';v4Sample='both';},true);
// Re-render once the v4 view overrides are registered.
render();
