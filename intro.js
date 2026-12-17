(() => {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || matchMedia('print').matches) return;

  const body = document.body;
  const stage = document.createElement('div');
  stage.className = 'intro';
  stage.setAttribute('aria-hidden', 'true');
  body.append(stage);
  body.classList.add('loading');

  let reveal;
  const events = new AbortController();
  const options = {signal: events.signal};
  function finish() {
    clearTimeout(deadline);
    reveal?.cancel();
    events.abort();
    stage.remove();
    body.classList.remove('loading');
  }
  const deadline = setTimeout(finish, 3400);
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
    if (!cover || !cover.querySelector('img').naturalWidth) return finish();
    const timing = {duration:280, easing:'ease-out', fill:'both'};
    stage.animate([{opacity:1},{opacity:0}], timing);
    reveal = cover.animate([{opacity:0,transform:'translateY(16px)'},
      {opacity:1,transform:'none'}], timing);
    await reveal.finished;
    finish();
  }
  play().catch(finish);
})();
