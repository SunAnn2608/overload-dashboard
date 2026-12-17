/* Public, disclosure-reviewed aggregates from Overload Research v4.
   No interview IDs, row-level predictions, transcripts, or individual profiles. */
window.OVERLOAD_V4 = {
  version:"4",
  own:{n:40,waves:[20,20],loadN:12,models:{
    control:{intercept:6.7916666667,age:0,study:0},
    A:{intercept:13.8542926239,age:-0.3222490931,study:0},
    B:{intercept:10.1408317580,age:-0.2098298677,study:1.4995274102}
  },correlation:{
    pearson:{labels:["Возраст","Учёба","Нагрузка"],values:[[1,-0.4820853532,-0.3719513116],[-0.4820853532,1,0.3859180517],[-0.3719513116,0.3859180517,1]],n:[[12,12,12],[12,12,12],[12,12,12]]},
    spearman:{labels:["Возраст","Учёба","Нагрузка"],values:[[1,-0.4963369470,-0.1783925681],[-0.4963369470,1,0.1633719421],[-0.1783925681,0.1633719421,1]],n:[[12,12,12],[12,12,12],[12,12,12]]}
  },metrics:[
    {model:"Контроль",sample:"fit",n:12,mae:1.6111111111,mse:4.3107638889,r2:0},
    {model:"Контроль",sample:"LOO",n:12,mae:1.7575757576,mse:5.1301652893,r2:-0.1900826446},
    {model:"A",sample:"fit",n:12,mae:1.3867392181,mse:3.7143792825,r2:0.1383477782},
    {model:"A",sample:"LOO",n:12,mae:1.7381995806,mse:6.2731773323,r2:-0.4552356598},
    {model:"B",sample:"fit",n:12,mae:1.4058758664,mse:3.4746573724,r2:0.1939578548},
    {model:"B",sample:"LOO",n:12,mae:2.2671013649,mse:10.3001105828,r2:-1.3893933531}
  ],tests:[
    {model:"A",koenkerBP:6.8160436289,bpP:0.0090342491,jb:0.2418308352,jbP:0.8861089057},
    {model:"B",koenkerBP:7.7267381275,bpP:0.0209971395,jb:0.4478677465,jbP:0.7993679922}
  ]},
  influence:[
    {model:"A",n:12,maxLeverage:0.3252720677,maxCook:0.9682901378,highLeverage:0,highCook:2},
    {model:"B",n:12,maxLeverage:0.5425330813,maxCook:1.3449495415,highLeverage:2,highCook:3}
  ],
  sensitivity:[
    {scenario:"lower",label:"Нижние границы",n:12,intercept:12.7581620314,slope:-0.2817412334,rho:-0.1868144401,mae:1.753527654997,mse:6.1585389138,r2:-0.5107829703},
    {scenario:"mid",label:"Середины диапазонов",n:12,intercept:13.8542926239,slope:-0.3222490931,rho:-0.1783925681,mae:1.7381995806,mse:6.2731773323,r2:-0.4552356598},
    {scenario:"upper",label:"Верхние границы",n:12,intercept:14.9504232164,slope:-0.3627569528,rho:-0.2115322736,mae:1.8510732303,mse:6.5368344338,r2:-0.4007502358}
  ],
  codingByWave:{
    "1":[
      {field:"Нарушение сна",eligible:20,yes:15,no:1,missing:4},
      {field:"Снижение концентрации",eligible:20,yes:8,no:0,missing:12},
      {field:"Прерывание отдыха",eligible:20,yes:18,no:1,missing:1},
      {field:"Стресс или напряжение",eligible:20,yes:15,no:0,missing:5},
      {field:"Практики восстановления",eligible:20,yes:20,no:0,missing:0}
    ],
    "2":[
      {field:"Нарушение сна",eligible:20,yes:6,no:1,missing:13},
      {field:"Снижение концентрации",eligible:20,yes:10,no:0,missing:10},
      {field:"Прерывание отдыха",eligible:20,yes:9,no:0,missing:11},
      {field:"Стресс или напряжение",eligible:20,yes:9,no:0,missing:11},
      {field:"Практики восстановления",eligible:20,yes:4,no:0,missing:16},
      {field:"Регулярные плановые паузы",eligible:20,yes:1,no:12,missing:7}
    ]
  },
  contexts:[
    {context:"Учёба указана",wave1:1,wave2:0,n:1},
    {context:"Учёба и работа",wave1:13,wave2:2,n:15},
    {context:"Рабочий контекст",wave1:6,wave2:10,n:16},
    {context:"Статус не уточнён",wave1:0,wave2:8,n:8}
  ],
  coding:[
    {field:"Нарушение сна",eligible:40,yes:21,no:2,missing:17},
    {field:"Снижение концентрации",eligible:40,yes:18,no:0,missing:22},
    {field:"Прерывание отдыха",eligible:40,yes:27,no:1,missing:12},
    {field:"Стресс или напряжение",eligible:40,yes:24,no:0,missing:16},
    {field:"Практики восстановления",eligible:40,yes:24,no:0,missing:16},
    {field:"Регулярные плановые паузы",eligible:20,yes:1,no:12,missing:7}
  ],
  external:{student:{n:843,commonAgeN:750,ownCommonAgeN:7,ages:[18,19,20,21],rho:-0.0410723187,tau:-0.0342978782},osmi:{raw:1836,selected:1463,paired:903,years:[2017,2018,2019,2020,2021],rho:0.3591432470}},
  caveats:["40 — число записей интервью, не число уникальных участников.","Числовая регрессионная выборка содержит 12 записей первой волны.","Модель A: возраст; модель B: возраст и индикатор учёбы.","Student и OSMI — внешние источники; их шкалы не объединяются с собственной шкалой 0–10.","Парные ответы OSMI: 903; это не экспериментальная оценка эффективности лечения."]
};
