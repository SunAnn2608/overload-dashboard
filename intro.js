const stage = document.querySelector('main');
const slides = [...stage.querySelectorAll('.slide')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0, timer, startX, dragged = false;
function schedule() {
  clearTimeout(timer);
  if (!reduced.matches && !document.hidden && startX == null && !stage.contains(document.activeElement))
    timer = setTimeout(() => change(1), 5500);
}
function change(direction) {
  const previous = slides[current];
  current = 1 - current;
  const next = slides[current];
  previous.inert = true;
  previous.classList.remove('active');
  next.classList.add('active');
  next.inert = false;
  settle(previous,next,direction);
  schedule();
}
let offset = 0;
function position(slide, value) { slide.style.transform = 'translateX('+value+'px)'; }
function settle(previous,next,direction) {
  const width=stage.clientWidth;
  for(const [slide,from,to] of [[previous,offset,-direction*width],[next,offset+direction*width,0]]) {
    slide.getAnimations().forEach(animation=>animation.cancel());
    position(slide,to);
    if(!reduced.matches) slide.animate([{transform:'translateX('+from+'px)'},{transform:'translateX('+to+'px)'}],{duration:300,easing:'ease-out'});
  }
  offset=0;
}
stage.addEventListener('pointerdown', e => {
  if (!e.isPrimary || e.button !== 0 || e.target.closest('.intro')) return;
  startX=e.clientX; dragged=false; clearTimeout(timer);
});
window.addEventListener('pointermove', e=>{
  if(!e.isPrimary || startX==null)return;
  offset=Math.max(-stage.clientWidth,Math.min(stage.clientWidth,e.clientX-startX));
  if(Math.abs(offset)<5 && !dragged)return;
  dragged=true;
  position(slides[current],offset);
  position(slides[1-current],offset+(offset<0?1:-1)*stage.clientWidth);
});
function release(e) {
  if(!e.isPrimary || startX==null)return;
  startX=null;
  if(e.type==='pointerup' && Math.abs(offset)>36)change(offset<0?1:-1);
  else {position(slides[current],0);position(slides[1-current],stage.clientWidth);offset=0}
  schedule();
}
window.addEventListener('pointerup',release);
window.addEventListener('pointercancel',release);
stage.addEventListener('dragstart',e=>e.preventDefault());
stage.addEventListener('click',e=>{if(dragged){e.preventDefault();dragged=false}},true);
window.addEventListener('keydown',e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();change(e.key==='ArrowRight'?1:-1);slides[current].querySelector('a').focus();}});
stage.addEventListener('focusin',()=>clearTimeout(timer));
stage.addEventListener('focusout',()=>setTimeout(schedule));
document.addEventListener('visibilitychange',schedule);
async function intro() {
  if(reduced.matches) return;
  const overlay=document.createElement('div'); overlay.className='intro';overlay.setAttribute('aria-hidden','true');
  const frames=[0,1,2,3].map(i=>{const img=new Image();img.src='assets/intro/screen-'+i+'.jpg';return img});
  overlay.append(frames[0]); stage.append(overlay); let skip=false;
  overlay.onclick=()=>{skip=true;overlay.remove()};
  try {
    for(const frame of frames){
      await frame.decode();
      if(skip || reduced.matches)break;
      overlay.replaceChildren(frame);stage.append(overlay);
      await new Promise(resolve=>setTimeout(resolve,420));
    }
  } finally {overlay.remove()}
}
intro().catch(()=>{}).finally(schedule);



