'use strict';
/* v4 own-data overview. Only aggregated public outputs are rendered here. */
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
 summaryPanel('Состав исследовательского массива','Число записей интервью по волнам',[
  ['Первая волна',20],['Вторая волна',20],['Всего записей',40],['Количественная выборка нагрузки',12]
 ]);
 const names=d.correlation.pearson.labels;
 const heat=panel('Корреляции собственных данных','Пирсон / Спирмен. Числа показывают знак и величину коэффициента; n = 12 парных наблюдений.');
 const x0=140,y0=20,cell=105;
 const cellColor=v=>v>=0?'#ff8a00':'#8747da';
 for(let i=0;i<3;i++){
  txt(heat,x0-12,y0+i*cell+53,names[i],'end');
  txt(heat,x0+i*cell+48,heat.viewBox.baseVal.height-8,names[i],'middle');
  for(let j=0;j<3;j++){
   const v=d.correlation.pearson.values[i][j],x=x0+j*cell,y=y0+i*cell;
   rect(heat,x,y,96,88,cellColor(v),{opacity:.12+.72*Math.abs(v),stroke:'#555','stroke-width':.6});
   txt(heat,x+48,y+50,fixed(v,3),'middle',{'font-weight':700,'font-size':16});
   tooltip(heat.lastChild,'Пирсон: '+fixed(v,3)+'. Пар: 12');
  }
 }
 const matrixNote=document.createElement('p');matrixNote.className='note';matrixNote.textContent='Для Спирмена: '+d.correlation.spearman.values.map((row,i)=>names[i]+': '+row.map(v=>fixed(v,3)).join(' · ')).join(' | ');$('#charts').lastElementChild.append(matrixNote);
 summaryPanel('Модель A и модель B','Собственные интервью. Коэффициенты из актуального архива, без публикации индивидуальных наблюдений',[
  ['A: нагрузка = 13,854 − 0,322 × возраст','n = 12'],
  ['B: нагрузка = 10,141 − 0,210 × возраст + 1,500 × учёба','n = 12'],
  ['Контроль: среднее обучающей выборки','6,792 балла']
 ]);
 const rows=d.metrics;
 const formatMetric=v=>Number(v).toFixed(3).replace('.',',');
 const svg=panel('Сравнение моделей','MAE и MSE на обучении и при Leave-One-Out. R² показывается с отрицательными значениями.');
 const labels=['Контроль · fit','Контроль · LOO','A · fit','A · LOO','B · fit','B · LOO'];
 const metrics=rows.map((r,i)=>[labels[i], 'MAE '+formatMetric(r.mae)+'; MSE '+formatMetric(r.mse)+'; R² '+formatMetric(r.r2)]);
 metrics.forEach(([label,value],i)=>{const y=9+i*27;txt(svg,10,y+13,label);txt(svg,528,y+13,value,'end',{'font-size':12});line(svg,10,y+20,530,y+20,'gridline')});
 summaryPanel('Диагностика и ограничения','Тесты на выборке n = 12; интерпретировать осторожно',[
  ['A · Koenker–Breusch–Pagan p',formatMetric(d.tests[0].bpP)],
  ['B · Koenker–Breusch–Pagan p',formatMetric(d.tests[1].bpP)],
  ['A · Jarque–Bera p',formatMetric(d.tests[0].jbP)],
  ['B · Jarque–Bera p',formatMetric(d.tests[1].jbP)],
  ['LOO R² модели A',formatMetric(rows[3].r2)],
  ['LOO R² модели B',formatMetric(rows[5].r2)]
 ]);
 summaryPanel('Внешняя проверка и сопоставимость','Внешние источники не заменяют основную модель собственных интервью',[
  ['Student Stress Monitoring',843],
  ['Общая возрастная выборка Student',750],
  ['Собственные интервью в возрастах 18–21',7],
  ['OSMI: отобранные анкеты 2017–2021',1463],
  ['OSMI: парные ответы',903]
 ]);
}
about.own=['Собственный датасет','Основной источник: 40 записей интервью; регрессионная подвыборка — 12 записей.'];
about.student=['Внешний источник: Student Stress Monitoring','843 анкеты; используется для сопоставления, не для основных регрессионных моделей.'];
about.osmi=['Внешний источник: OSMI 2017–2021','1 463 отобранные анкеты; парные ответы по вопросам влияния на работу — 903.'];
about.compare=['Валидация и внешнее сопоставление','Сопоставление источников с разными выборками, вопросами и шкалами; не тест абсолютной точности модели.'];
window.studyViews.own=ownV4;
window.studyViews.student=()=>externalSourcePanel('Student Stress Monitoring','Внешний источник. Шкалы Student не объединяются с собственной шкалой нагрузки 0–10.',843);
window.studyViews.osmi=()=>externalSourcePanel('OSMI 2017–2021','Внешний источник. 1 463 отобранные анкеты; 903 парных ответа.',1463);
function externalSourcePanel(title,note,n){
 stats([['Анкеты',n],['Источник','Внешний'],['Роль','Сопоставление']]);
 $('#selection').textContent=note;
 $('#hint').textContent='Подробные распределения и фильтры этого источника ещё не перенесены в новый слой визуализации.';
 summaryPanel(title,note,[['Количество отобранных анкет',n],['Использование','Внешнее сопоставление']]);
}

// Re-render once the v4 view overrides are registered.
render();
