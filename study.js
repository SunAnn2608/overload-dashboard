'use strict';
// Minimal research-page bootstrap. The v4 layer supplies all four source views.
ramps[P.pink]=[[0,'#ffecf4'],[48,'#ffadd1'],[100,'#e53c8f']];
const fixed=(n,k=3)=>Number(n).toFixed(k).replace('.',',');
function summaryPanel(title,note,rows){
 const svg=panel(title,note);
 rows.forEach(([label,value],i)=>{
  const y=14+42*i;
  rect(svg,14,y,510,35,i%2?'#fff2f8':'#fffae6');
  txt(svg,25,y+22,label);
  txt(svg,510,y+22,String(value),'end',{'font-weight':700});
 });
}
window.studyViews={};

{
  const duck = document.querySelector('.masthead .character');
  const reset = document.querySelector('#reset');
  const alignDuck = () => {
    if (!duck.naturalHeight || !reset.getClientRects().length) return;
    duck.style.setProperty('--duck-offset', '0px');
    const box = duck.getBoundingClientRect();
    const visibleBottom = box.top + box.height * 812 / 906;
    duck.style.setProperty('--duck-offset', (reset.getBoundingClientRect().bottom - visibleBottom) + 'px');
  };
  const observer = new ResizeObserver(alignDuck);
  [duck, reset, document.querySelector('.dashboard'), document.querySelector('.masthead')].forEach(el => observer.observe(el));
  duck.addEventListener('load', alignDuck);
  window.addEventListener('resize', alignDuck);
  document.fonts.ready.then(alignDuck);
  alignDuck();
}
