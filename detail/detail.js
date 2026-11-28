(() => {
  'use strict';

  const root = new URL('./', document.currentScript.src);
  const url = name => new URL(name, root).href;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = url('detail.css');
  document.head.append(css);

  const names = {monika:'Monika', yuri:'Yuri', sayori:'Sayori', natsuki:'Natsuki'};
  const included = ['yuri','sayori','natsuki'];
  const repeatAt = {monika:1.65,yuri:1.65,sayori:1.80,natsuki:1.75};
  const favorites = new Set();
  let muted = false;
  let couponFill;
  let screen, media, options, previewId, offerId, dialog, previewTimeout, submitted = false;

  function releaseMedia() {
    clearTimeout(previewTimeout);
    if (!media) return;
    const previous = media;
    media = null;
    previous.pause();
    previous.removeAttribute('src');
    previous.load();
  }

  function stop() {
    couponFill?.cancel();
    couponFill = null;
    releaseMedia();
    document.removeEventListener('keydown', keydown);
    screen?.remove();
    screen = dialog = null;
    options = null;
  }

  function el(tag, cls) {
    const element = document.createElement(tag);
    if (cls) element.className = cls;
    return element;
  }

  function button(label,cls,fn,host=screen) {
    const control = el('button',cls);
    control.type = 'button';
    control.setAttribute('aria-label',label);
    control.addEventListener('click',fn);
    host.append(control);
    return control;
  }

  function image(file,cls,alt='') {
    const img = el('img',cls);
    img.src = url(file);
    img.alt = alt;
    img.draggable = false;
    return img;
  }

  function back() {
    if (dialog) return closeGift();
    options?.onBack?.();
  }

  function keydown(event) {
    if (!screen || !screen.isConnected) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      back();
    } else if (!dialog && offerId === 'bundle' && ['ArrowLeft','ArrowRight'].includes(event.key)) {
      event.preventDefault();
      const offset = event.key === 'ArrowRight' ? 1 : -1;
      show(included[(included.indexOf(previewId)+offset+included.length)%included.length]);
    }
  }

  function closeGift() {
    dialog?.remove();
    dialog = null;
    screen.querySelector('.md-gift')?.focus({preventScroll:true});
  }

  function gift() {
    if (dialog) return;
    dialog = el('div','md-dialog-cover');
    const panel = el('section','md-dialog');
    panel.setAttribute('role','dialog');
    panel.setAttribute('aria-modal','true');
    panel.setAttribute('aria-label','Gift');
    const title = el('strong');
    title.textContent = 'GIFT';
    const hint = el('p');
    hint.textContent = 'No eligible friends.';
    panel.append(title,hint);
    const close = button('Back','md-choice',closeGift,panel);
    close.textContent = 'BACK';
    dialog.addEventListener('click',event=>{if(event.target===dialog)closeGift();});
    dialog.append(panel);
    screen.append(dialog);
    close.focus({preventScroll:true});
  }

  function play(v) {
    const attempt = v.play();
    if (!attempt) return;
    attempt.catch(()=>{
      if (media !== v || v.muted) return;
      v.muted = true;
      v.play().catch(()=>{});
    });
  }

  function model() {
    const v = el('video','md-model');
    media = v;
    v.setAttribute('playsinline','');
    v.setAttribute('webkit-playsinline','');
    v.setAttribute('aria-hidden','true');
    v.disablePictureInPicture = true;
    v.muted = muted;
    v.poster = url(previewId+'-entry.webp');
    v.preload = 'auto';
    v.src = url(previewId+'.mp4');
    let fallback;
    function showFallback() {
      if (media !== v || fallback || !v.parentElement) return;
      fallback = image(previewId+'-motion.webp','md-model','');
      v.after(fallback);
    }
    function videoReady() {
      if (media !== v) return;
      clearTimeout(previewTimeout);
      fallback?.remove();
      fallback = null;
    }
    v.addEventListener('error',showFallback);
    v.addEventListener('playing',videoReady);
    v.addEventListener('timeupdate',()=>{if(v.currentTime>0)videoReady();});
    v.addEventListener('ended',()=>{
      if (media !== v) return;
      v.currentTime = repeatAt[previewId];
      play(v);
    });
    screen.append(v);
    previewTimeout = setTimeout(()=>{if(v.readyState<2 || !v.currentTime)showFallback();},2800);
    const area = el('div','md-scrub');
    let gesture;
    area.addEventListener('pointerdown',ev=>{
      if (!Number.isFinite(v.duration) || !v.duration) return;
      gesture = {x:ev.clientX,t:v.currentTime,id:ev.pointerId,moved:false};
      area.setPointerCapture(ev.pointerId);
    });
    area.addEventListener('pointermove',ev=>{
      if (!gesture || gesture.id !== ev.pointerId) return;
      const dx = ev.clientX-gesture.x;
      if (!gesture.moved && Math.abs(dx)<6) return;
      gesture.moved = true;
      v.pause();
      const span = v.duration-repeatAt[previewId]-.08;
      if (span <= 0) return;
      const time = gesture.t-repeatAt[previewId]+dx/area.clientWidth*span;
      v.currentTime = repeatAt[previewId]+((time%span)+span)%span;
    });
    function release(){if(gesture?.moved)play(v);gesture=null;}
    area.addEventListener('pointerup',release);
    area.addEventListener('pointercancel',release);
    screen.append(area);
    play(v);
  }

  function primary() {
    const eligible = offerId === 'monika';
    const label = !eligible ? 'Back to shop' : !options.owned ? 'Use Coupon' : options.equipped ? 'Equipped' : 'Equip';
    if (eligible) {
      if (options.owned) {
        const owned = el('strong','md-owned');
        owned.textContent = 'OWNED';
        screen.append(owned);
      } else {
        screen.append(image('offer-price.png','md-cost','0 V-Bucks, originally 1,200'));
      }
    }
    const cta = button(label,'md-hotspot md-cta',()=>{
      if (!eligible) return back();
      if (submitted) return;
      if (options.owned) { if(!options.equipped) options.onEquip?.(); return; }
      submitted = true;
      cta.disabled = true;
      cta.setAttribute('aria-busy','true');
      // Match the clockwise pink ring around the recorded purchase icon.
      const ring = document.createElementNS('http://www.w3.org/2000/svg','svg');
      ring.setAttribute('viewBox','0 0 40 40');
      ring.setAttribute('preserveAspectRatio','none');
      ring.setAttribute('aria-hidden','true');
      Object.assign(ring.style,{position:'absolute',left:'4.9%',top:'25%',width:'13.3%',height:'49%',pointerEvents:'none'});
      const arc = document.createElementNS(ring.namespaceURI,'circle');
      arc.setAttribute('cx','20');
      arc.setAttribute('cy','20');
      arc.setAttribute('r','16');
      arc.setAttribute('fill','none');
      arc.setAttribute('stroke','#ff007a');
      arc.setAttribute('stroke-width','8');
      arc.setAttribute('transform','rotate(-90 20 20)');
      const length = 2*Math.PI*16;
      arc.style.strokeDasharray = String(length);
      ring.append(arc);
      cta.append(ring);
      couponFill = arc.animate([{strokeDashoffset:String(length)},{strokeDashoffset:'0'}],
        {duration:520,easing:'linear',fill:'forwards'});
      couponFill.onfinish = () => { if (cta.isConnected) options.onBuy?.(); };
    });
    if (eligible && !options.owned) cta.append(image('use-coupon.png','',''));
    else cta.textContent = label.toUpperCase();
    cta.disabled = !!(eligible && options.owned && options.equipped);
  }

  function show(id) {
    releaseMedia();
    previewId = id;
    screen.replaceChildren();
    screen.setAttribute('aria-label',(offerId==='bundle'?'Doki Doki Literature Club! Bundle, ':'')+names[id]);
    const suffix = offerId==='bundle'?'-bundle-hud.webp':'-hud.webp';
    screen.append(image(id+suffix,'md-hud',names[id]+' · Gaming Legends Series outfit'));
    model();
    primary();
    const variants = offerId === 'bundle' ? included : [id];
    for (const [i,item] of variants.entries()) {
      const thumb = button(names[item],'md-hotspot md-thumb'+(variants.length===1?' md-thumb-single':''),()=>{
        if (item !== previewId) show(item);
        else if(media){media.currentTime=0; play(media);}
      });
      if (variants.length>1) thumb.style.left = ((34+i*134)/2266*100)+'%';
      thumb.setAttribute('aria-pressed',String(item===id));
    }
    button('Gift','md-hotspot md-gift',gift);
    const like = button('Like '+names[id],'md-hotspot md-fav',()=>{
      if (favorites.has(id)) favorites.delete(id); else favorites.add(id);
      like.setAttribute('aria-pressed',String(favorites.has(id)));
    });
    like.setAttribute('aria-pressed',String(favorites.has(id)));
    button('Back','md-hotspot md-back',back);
    const audio = button('Mute preview audio','md-hotspot md-audio',()=>{
      if (!media) return;
      muted = !media.muted;
      media.muted = muted;
      if (!muted) play(media);
      audio.setAttribute('aria-pressed',String(muted));
    });
    audio.setAttribute('aria-pressed',String(muted));
  }

  function open(stage,settings) {
    stop();
    options=settings;
    offerId=settings.id;
    if (offerId!=='bundle' && !Object.hasOwn(names,offerId)) throw new Error('Unknown outfit '+offerId);
    submitted=false;
    screen=el('section','md-screen');
    stage.append(screen);
    show(offerId==='bundle'?'yuri':offerId);
    document.addEventListener('keydown',keydown);
  }

  window.MikuDetail = {open,stop,favorites};
})();
