const stage = document.querySelector('main');
const slides = [...stage.querySelectorAll('.slide')];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let current = 0, timer, startX, dragged = false;
function schedule() {
  clearTimeout(timer);
  if (!reduced.matches && !document.hidden && startX == null && !stage.contains(document.activeElement))
    timer = setTimeout(() => change(1), 5500);
}
function change(direction, manual = false) {
  const previous = slides[current];
  current = 1 - current;
  const next = slides[current];
  previous.inert = true;
  previous.classList.remove('active');
  next.classList.add('active');
  next.inert = false;
  if (manual || reduced.matches) settle(previous,next,direction);
  else {
    stage.querySelectorAll('.slide, .slide *').forEach(el=>el.getAnimations().forEach(a=>a.cancel()));
    previous.style.zIndex='0'; next.style.zIndex='1';
    position(previous,0); position(next,0);
    next.animate([{clipPath:'inset(0 100% 0 0)'},{clipPath:'inset(0 0% 0 0)'}],{duration:540,easing:'cubic-bezier(.22,.7,.2,1)'});
    position(previous,-stage.clientWidth);
    previous.animate([{transform:'none'},{transform:'none'}],{duration:550});
    reveal(next,120);
  }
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
  stage.querySelectorAll('.slide, .slide *').forEach(el=>el.getAnimations().forEach(a=>a.cancel())); startX=e.clientX; dragged=false; clearTimeout(timer);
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
  if(e.type==='pointerup' && Math.abs(offset)>36)change(offset<0?1:-1,true);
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
function reveal(slide,delay=0){
  if(reduced.matches)return;
  const animate=(selector,frames,duration,extra)=>slide.querySelector(selector).animate(frames,{duration,delay:delay+extra,easing:'cubic-bezier(.2,.8,.2,1)',fill:'backwards'});
  animate('.mascot',[{transform:'translateY(25%) scale(.6)',opacity:0},{transform:'translateY(-3%) scale(1.05)',opacity:1,offset:.72},{transform:'none'}],560,0);
  animate('h1 span',[{transform:'translateY(108%)'},{transform:'none'}],520,95);
  animate('a',[{transform:'scale(.65)',opacity:0},{transform:'scale(1.04)',opacity:1,offset:.8},{transform:'none'}],360,230);
}
async function intro(){
  if(reduced.matches)return;
  const overlay=document.createElement('div');overlay.className='intro';overlay.setAttribute('aria-hidden','true');
  const frames=[['06','pink'],['09','orange'],['24','green'],['01','purple']].map(([name,color])=>{
    const img=new Image();img.src='assets/intro/'+name+'.webp';return {img,color};
  });
  let skip=false;
  overlay.onclick=()=>{skip=true;overlay.remove()};
  stage.append(overlay);
  try{
    for(const {img,color} of frames){
      await img.decode();if(skip || reduced.matches)break;
      overlay.style.setProperty('--stripe','var(--'+color+')');overlay.replaceChildren(img);
      img.animate([{transform:'scale(.72)'},{transform:'scale(1.055)',offset:.7},{transform:'scale(1)'}],{duration:280,easing:'ease-out'});
      await new Promise(resolve=>setTimeout(resolve,420));
    }
  }finally{overlay.remove();reveal(slides[current])}
}
intro().catch(()=>{}).finally(schedule);
