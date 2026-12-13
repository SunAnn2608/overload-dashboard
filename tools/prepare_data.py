"""Generate the public dashboard's aggregated data from the private analysis output.
Run: python tools/prepare_data.py ../overload_research_v2/output
Do not commit the input CSVs, especially the own interview records.
"""
import csv
import json
import sys
from pathlib import Path
from collections import Counter
from statistics import median

root = Path(sys.argv[1]) if len(sys.argv)>1 else Path('../overload_research_v2/output')
def read(name):
    with (root / f'dashboard_{name}.csv').open(encoding='utf-8-sig', newline='') as f:
        return list(csv.DictReader(f))

own=read('own')
features=[
 ('sleep_disruption','Нарушение сна'),
 ('concentration_decline','Снижение концентрации'),
 ('rest_interrupted','Прерывание отдыха'),
 ('stress_or_tension','Стресс и напряжение'),
 ('recovery_practices_used','Способ восстановления'),
 ('regular_planned_breaks','Запланированные паузы')
]
age_bins=[(18,20),(21,25),(26,30),(31,39),(40,49)]
own_waves=[]
for w in (1,2):
    rows=[r for r in own if int(r['wave'])==w]
    counts={}
    for key,label in features:
        if key=='regular_planned_breaks' and w==1: continue
        c=Counter('yes' if r[key]=='1.0' else 'no' if r[key]=='0.0' else 'unknown' for r in rows)
        counts[key]=[c['yes'],c['no'],c['unknown']]
    ages=[float(r['age_years']) for r in rows]
    loads=[r for r in rows if r['current_load_low'] and r['current_load_high']]
    exact=[float(r['current_load_low']) for r in loads if r['current_load_low']==r['current_load_high']]
    own_waves.append(dict(wave=w,n=len(rows),features=counts,
       ages=[sum(lo<=a<=hi for a in ages) for lo,hi in age_bins],
       meanAge=round(sum(ages)/len(ages),2),medianAge=median(ages),
       loadN=len(loads),exactN=len(exact),exactMean=round(sum(exact)/len(exact),2) if exact else None,
       exactMedian=median(exact) if exact else None))

def grouped(rows, fields, numeric):
    c=Counter(tuple(int(float(r[k])) if k in numeric else r[k] for k in fields) for r in rows)
    return [dict(zip(fields,vals),n=n) for vals,n in sorted(c.items())]
students=read('student')
osmi=read('osmi')
data=dict(own=dict(waves=own_waves,features=features,ageLabels=[f'{a}–{b}' for a,b in age_bins]),
 student=grouped(students,['stress','overload','rest_difficulty','sleep_difficulty','stress_type'],{'stress','overload','rest_difficulty','sleep_difficulty'}),
 osmi=grouped(osmi,['year','mental_health','interference_treated','interference_untreated','benefits'],{'year'}))
assert sum(x['n'] for x in data['student'])==843
assert sum(x['n'] for x in data['osmi'])==1463
assert sum(x['n'] for x in own_waves)==40
assert all(sum(v)==w['n'] for w in own_waves for v in w['features'].values())
out=Path(__file__).resolve().parents[1]/'data.js'
out.write_text('window.RESEARCH_DATA = '+json.dumps(data,ensure_ascii=False,separators=(',',':'))+';\n',encoding='utf-8')
print('Saved:',out)
