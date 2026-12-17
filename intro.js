(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || matchMedia('print').matches) return;

  const body = document.body;
  const stage = document.createElement('div');
  stage.className = 'intro';
  stage.setAttribute('aria-hidden', 'true');
  body.append(stage);
  body.classList.add('loading');

  const animations = [];
  function move(element, frames, duration, delay = 0, easing = 'cubic-bezier(.22,1,.36,1)') {
    const animation = element.animate(frames, {duration, delay, easing, fill:'both'});
    animations.push(animation);
    return animation;
  }
  const events = new AbortController();
  const options = {signal: events.signal};
  function finish() {
    clearTimeout(deadline);
    animations.forEach(animation => animation.cancel());
    events.abort();
    stage.remove();
    body.classList.remove('loading','landing');
  }
  const deadline = setTimeout(finish, 4200);
  stage.addEventListener('click', finish, options);
  window.addEventListener('keydown', finish, options);
  window.addEventListener('pagehide', finish, options);
  motion.addEventListener('change', finish, options);

  const frames = ['01','06','09','23','24','10'].map((name, i) => {
    const img = new Image();
    img.alt = '';
    img.hidden = i !== 0;
    img.fetchPriority = i === 0 ? 'high' : 'auto';
    img.src = 'assets/intro/' + name + '.webp';
    stage.append(img);
    return {img, ready: img.decode().then(() => true, () => false)};
  });

  async function play() {
    let previous;
    for (const {img, ready} of frames) {
      if (!await ready || events.signal.aborted) return finish();
      if (previous) previous.hidden = true;
      img.hidden = false;
      img.animate([{transform:'scale(.96)'},{transform:'scale(1)'}],
        {duration:125, easing:'ease-out'});
      previous = img;
      await new Promise(resolve => setTimeout(resolve, 290));
    }
    if (events.signal.aborted) return;
    const cover = document.querySelector('main');
    const laptop = cover?.querySelector('img');
    if (!laptop) return finish();
    await laptop.decode();
    if (events.signal.aborted) return;

    // Measure the final layout before moving the folder. The sticker travels
    // independently so that it can meet the folder at the exact resting point.
    const dest = laptop.getBoundingClientRect();
    const start = previous.getBoundingClientRect();
    const dx = start.left + start.width / 2 - dest.left - dest.width / 2;
    const dy = start.top + start.height / 2 - dest.top - dest.height / 2;
    const scale = start.width / dest.width;
    const sticker = laptop.cloneNode();
    sticker.className = 'landing-sticker';
    Object.assign(sticker.style, {
      left:dest.left+'px', top:dest.top+'px', width:dest.width+'px', height:dest.height+'px'
    });
    const tuck = move(previous, [
      {transform:'scale(1)'}, {transform:'translateY(5px) scale(.94)'}
    ], 105, 0, 'ease-in');
    await tuck.finished;
    if (events.signal.aborted) return;
    previous.hidden = true;
    stage.append(sticker);
    body.classList.add('landing');
    window.addEventListener('resize', finish, options);

    // Keep the frame switch crisp, then settle the laptop onto the tab.
    const landing = move(sticker, [
      {transform:'translate('+dx+'px,'+(dy+5)+'px) scale('+(scale*.94)+')', easing:'cubic-bezier(.24,.74,.28,1)'},
      {transform:'translate(0,-7px) scale(1.012)', offset:.76, easing:'ease-in-out'},
      {transform:'translate(0,0) scale(1)'}
    ], 670, 0, 'linear');
    move(cover, [
      {transform:'translateY(102%)', opacity:1},
      {transform:'translateY(0)', opacity:1}
    ], 555, 35);
    move(document.querySelector('.spine'), [
      {translate:'100% 0',opacity:1}, {translate:'0 0',opacity:1}
    ], 440, 105);
    move(cover.querySelector('h1'), [
      {opacity:0,translate:'0 18px'}, {opacity:1,translate:'0 0'}
    ], 340, 165);
    move(cover.querySelector('nav'), [
      {opacity:0,translate:'0 12px'}, {opacity:1,translate:'0 0'}
    ], 300, 260);
    await landing.finished;
    finish();
  }
  play().catch(finish);
})();
