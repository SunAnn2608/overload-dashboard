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
  },
  correlationScenarios:{
    lower:{pearson:[[1,-0.482085,-0.334414],[-0.482085,1,0.350711],[-0.334414,0.350711,1]],spearman:[[1,-0.496337,-0.186814],[-0.496337,1,0.132842],[-0.186814,0.132842,1]]},
    mid:{pearson:[[1,-0.482085,-0.371951],[-0.482085,1,0.385918],[-0.371951,0.385918,1]],spearman:[[1,-0.496337,-0.178393],[-0.496337,1,0.163372],[-0.178393,0.163372,1]]},
    upper:{pearson:[[1,-0.482085,-0.402424],[-0.482085,1,0.414039],[-0.402424,0.414039,1]],spearman:[[1,-0.496337,-0.211532],[-0.496337,1,0.269171],[-0.211532,0.269171,1]]}
  },
  pairwiseScenarios:{
    lower:[{variable:"Возраст и нагрузка",n:12,rho:-0.186814},{variable:"Нарушение сна и нагрузка",n:10,rho:0.412479},{variable:"Прерывание отдыха и нагрузка",n:11,rho:-0.310027}],
    mid:[{variable:"Возраст и нагрузка",n:12,rho:-0.178393},{variable:"Нарушение сна и нагрузка",n:10,rho:0.411196},{variable:"Прерывание отдыха и нагрузка",n:11,rho:-0.252890}],
    upper:[{variable:"Возраст и нагрузка",n:12,rho:-0.211532},{variable:"Нарушение сна и нагрузка",n:10,rho:0.419079},{variable:"Прерывание отдыха и нагрузка",n:11,rho:-0.105145}]
  },
  scenarioData:{
    lower:{betas:{control:[6.5833333333],A:[12.7581620314,-0.2817412334],B:[9.4461247637,-0.1814744802,1.3374291115]},controlMean:6.5833333333,metrics:[{model:"Контроль",sample:"fit",n:12,mae:1.555556,mse:4.076389,r2:0},{model:"Контроль",sample:"LOO",n:12,mae:1.696970,mse:4.851240,r2:-0.190083},{model:"A",sample:"fit",n:12,mae:1.393188,mse:3.620516,r2:0.111833},{model:"A",sample:"LOO",n:12,mae:1.753528,mse:6.158539,r2:-0.510783},{model:"B",sample:"fit",n:12,mae:1.401544,mse:3.429820,r2:0.158613},{model:"B",sample:"LOO",n:12,mae:2.281200,mse:10.425278,r2:-1.557479}]},
    mid:{betas:{control:[6.7916666667],A:[13.8542926239,-0.3222490931],B:[10.1408317580,-0.2098298677,1.4995274102]},controlMean:6.7916666667,metrics:[{model:"Контроль",sample:"fit",n:12,mae:1.611111,mse:4.310764,r2:0},{model:"Контроль",sample:"LOO",n:12,mae:1.757576,mse:5.130165,r2:-0.190083},{model:"A",sample:"fit",n:12,mae:1.386739,mse:3.714379,r2:0.138348},{model:"A",sample:"LOO",n:12,mae:1.738200,mse:6.273177,r2:-0.455236},{model:"B",sample:"fit",n:12,mae:1.405876,mse:3.474657,r2:0.193958},{model:"B",sample:"LOO",n:12,mae:2.267101,mse:10.300111,r2:-1.389393}]},
    upper:{betas:{control:[7.0],A:[14.9504232164,-0.3627569528],B:[10.8355387524,-0.2381852552,1.6616257089]},controlMean:7.0,metrics:[{model:"Контроль",sample:"fit",n:12,mae:1.666667,mse:4.666667,r2:0},{model:"Контроль",sample:"LOO",n:12,mae:1.818182,mse:5.553719,r2:-0.190083},{model:"A",sample:"fit",n:12,mae:1.479444,mse:3.910923,r2:0.161945},{model:"A",sample:"LOO",n:12,mae:1.851073,mse:6.536834,r2:-0.400750},{model:"B",sample:"fit",n:12,mae:1.480151,mse:3.616572,r2:0.225020},{model:"B",sample:"LOO",n:12,mae:2.345142,mse:10.328547,r2:-1.213260}]}
  },
  metrics:[
    {model:"Контроль",sample:"fit",n:12,mae:1.6111111111,mse:4.3107638889,r2:0},
    {model:"Контроль",sample:"LOO",n:12,mae:1.7575757576,mse:5.1301652893,r2:-0.1900826446},
    {model:"A",sample:"fit",n:12,mae:1.3867392181,mse:3.7143792825,r2:0.1383477782},
    {model:"A",sample:"LOO",n:12,mae:1.7381995806,mse:6.2731773323,r2:-0.4552356598},
    {model:"B",sample:"fit",n:12,mae:1.4058758664,mse:3.4746573724,r2:0.1939578548},
    {model:"B",sample:"LOO",n:12,mae:2.2671013649,mse:10.3001105828,r2:-1.3893933531}
  ],tests:[
    {model:"A",koenkerBP:6.8160436289,bpP:0.0090342491,jb:0.2418308352,jbP:0.8861089057},
    {model:"B",koenkerBP:7.7267381275,bpP:0.0209971395,jb:0.4478677465,jbP:0.7993679922}
  ],
  pairwise:[
    {variable:"Возраст и нагрузка",n:12,rho:-0.1783925681,minFrequency:1},
    {variable:"Нарушение сна и нагрузка",n:10,rho:0.4111959698,minFrequency:1},
    {variable:"Прерывание отдыха и нагрузка",n:11,rho:-0.2528902694,minFrequency:1}
  ],
  scenarioRange:{combinations:32,intercept:[12.4969770254,15.2116082225],slope:[-0.3784764208,-0.2660217654],rho:[-0.3135114156,-0.1098908471],mae:[1.6387811479,1.9809942847],mse:[6.0053290880,6.8054898108],r2loo:[-0.5188877832,-0.3778894493]},
  regressionLines:{
    ages:[18,19,20,21,22,23,24,25,26],
    A:{fit:[8.0538,7.7316,7.4093,7.0871,6.7648,6.4426,6.1203,5.7981,5.4758],lo:[5.4520,5.5925,5.6705,5.6332,5.4060,4.9523,4.3210,3.5852,2.7929],hi:[10.6557,9.8706,9.1482,8.5410,8.1236,7.9328,7.9197,8.0109,8.1587]},
    B0:{fit:[6.3639,6.1541,5.9442,5.7344,5.5246,5.3147,5.1049,4.8951,4.6853],lo:[0.8151,1.1131,1.3694,1.5698,1.6964,1.7283,1.6457,1.4359,1.0988],hi:[11.9127,11.1950,10.5191,9.8990,9.3528,8.9012,8.5641,8.3543,8.2717]},
    B1:{fit:[7.8634,7.6536,7.4438,7.2339,7.0241,6.8143,6.6044,6.3946,6.1848],lo:[5.1154,5.4282,5.6412,5.6711,5.4328,4.9386,4.2806,3.5347,2.7418],hi:[10.6114,9.8790,9.2463,8.7968,8.6154,8.6899,8.9283,9.2545,9.6278]}
  },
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
  },
  external:{student:{n:843,commonAgeN:750,ownCommonAgeN:7,ages:[18,19,20,21],rho:-0.0410723187,tau:-0.0342978782,studentAgeRho:0.0410723187,
    byAge:[{age:18,ownN:1,predictedLoad:8.0887,studentN:110,studentMean:2.3455},{age:19,ownN:1,predictedLoad:7.5806,studentN:284,studentMean:2.5458},{age:20,ownN:1,predictedLoad:7.0726,studentN:234,studentMean:2.4359},{age:21,ownN:4,predictedLoad:6.5645,studentN:122,studentMean:2.6721}],
    ownRhoByScenario:{lower:-0.7173913043,mid:-0.7974142991,upper:-0.6923494971},
    externalSlopeRange:[-0.6774193548,-0.3387096774]},osmi:{raw:1836,selected:1463,paired:903,years:[2017,2018,2019,2020,2021],rho:0.3591432470,
    pairedMatrix:[[8,7,18,12],[5,44,125,181],[0,7,100,295],[0,3,4,94]],
    rankByYear:[{year:2017,eligible:595,paired:370,excluded:225,rho:0.3238887896},{year:2018,eligible:346,paired:213,excluded:133,rho:0.3905412260},{year:2019,eligible:282,paired:173,excluded:109,rho:0.4229820304},{year:2020,eligible:141,paired:78,excluded:63,rho:0.5016944461},{year:2021,eligible:99,paired:69,excluded:30,rho:0.1854649023}]}},
  caveats:["40 — число записей интервью, не число уникальных участников.","Числовая регрессионная выборка содержит 12 записей первой волны.","Модель A: возраст; модель B: возраст и индикатор учёбы.","Student и OSMI — внешние источники; их шкалы не объединяются с собственной шкалой 0–10.","Парные ответы OSMI: 903; это не экспериментальная оценка эффективности лечения."]
};
