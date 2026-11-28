(() => {
  'use strict';
  const base = new URL('.',document.currentScript.src);
  const media = file => new URL(file,base).href;
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = media('intro.css');
  document.head.append(css);
  let root, art, video, hud, timer, turn = 0;
  let onShop, options = {};

  function stopPlayback() {
    turn++;
    clearTimeout(timer);
    if (!video) return;
    video.onended = video.onerror = video.onloadeddata = null;
    video.pause();
    if (video.hasAttribute('src')) {
      video.removeAttribute('src');
      video.load();
    }
    video.hidden = true;
  }

  function stop() {
    stopPlayback();
    root?.remove();
    root = art = video = hud = undefined;
    document.removeEventListener('keydown',key);
  }

  function mount(stage, shop, config) {
    stop();
    onShop = shop;
    options = config || {};
    root = document.createElement('section');
    root.className = 'miku-intro';
    root.setAttribute('aria-label','Fortnite');
    art = document.createElement('img');
    art.className = 'mki-picture';
    art.alt = '';
    art.draggable = false;
    video = document.createElement('video');
    video.className = 'mki-picture';
    video.playsInline = true;
    video.setAttribute('webkit-playsinline','');
    video.preload = 'metadata';
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    hud = document.createElement('div');
    hud.className = 'mki-controls';
    root.append(art,video,hud);
    stage.append(root);
    document.addEventListener('keydown',key);
  }

  function scene(name, image) {
    stopPlayback();
    root.dataset.scene = name;
    art.src = media(image+'.webp');
    hud.replaceChildren();
  }

  function play(file, loop, onEnd, fallbackDelay = 0, fallbackImage) {
    const serial = turn;
    const isCurrent = () => serial === turn && root?.isConnected;
    const fallback = () => {
      if (!isCurrent()) return;
      video.hidden = true;
      if (fallbackImage) art.src = media(fallbackImage);
      if (onEnd) {
        clearTimeout(timer);
        timer = setTimeout(() => { if (isCurrent()) onEnd(); },fallbackDelay);
      }
    };
    video.src = media(file+'.mp4?manual=2');
    video.loop = loop;
    video.muted = false;
    video.onloadeddata = () => { if (isCurrent()) video.hidden = false; };
    video.onerror = fallback;
    video.onended = () => { if (isCurrent()) onEnd?.(); };
    video.play().catch(() => {
      if (!isCurrent()) return;
      video.muted = true;
      video.play().catch(fallback);
    });
  }

  function rect(element,x,y,w,h) {
    Object.assign(element.style,{
      left:100*x/1133+'%',top:100*y/744+'%',
      width:100*w/1133+'%',height:100*h/744+'%'
    });
  }

  function hit(label,x,y,w,h,handler) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label',label);
    b.addEventListener('click',handler);
    rect(b,x,y,w,h);
    hud.append(b);
  }

  function leave(callback) {
    return () => { stop(); callback(); };
  }

  function nav(inDiscover) {
    hit('Shop',inDiscover ? 198 : 253,0,57,61,leave(onShop));
    if (options.onLocker) hit('Locker',inDiscover ? 254 : 311,0,56,72,leave(options.onLocker));
  }

  function discover() {
    scene('discover','discover');
    nav(true);
    hit('Play Battle Royale',24,548,111,68,() => arrive());
    hit('Go to lobby',810,645,188,91,() => arrive());
  }

  function arrive() {
    if (options.equipped) return idle();
    scene('arrival','lobby');
    nav(false);
    play('arrival',false,idle,0);
  }

  function showBalance() {
    if (!options.equipped) return;
    const b = document.createElement('img');
    b.className = 'mki-balance';
    b.src = media('balance.webp');
    b.alt = '3,200 V-Bucks';
    rect(b,636,17,54,20);
    hud.append(b);
  }

  function idle() {
    const clip = options.equipped ? 'equipped' : 'idle';
    scene('lobby', options.equipped ? 'equipped' : 'lobby');
    showBalance();
    nav(false);
    hit('Emote',944,675,91,58,wheel);
    hit('Open emotes from character',430,144,230,493,wheel);
    hit('Back to Discover',1037,675,86,58,discover);
    hit('Play Battle Royale',22,615,171,53,discover);
    play(clip,true);
  }

  function wheel() {
    scene('wheel',options.equipped ? 'equipped-wheel' : 'wheel');
    hit('Dance Moves',483,205,166,195,dance);
    hit('Close emotes',1020,660,103,70,idle);
  }

  function dance() {
    scene('dance',options.equipped ? 'equipped' : 'lobby');
    showBalance();
    hit('Stop emote',0,0,1133,744,idle);
    nav(false);
    const clip = options.equipped ? 'equipped-dance' : 'dance';
    play(clip,false,idle,options.equipped ? 7000 : 6650,clip+'-motion.webp');
  }

  function key(event) {
    if (event.key !== 'Escape' || event.defaultPrevented || !root) return;
    const dest = root.dataset.scene;
    if (['wheel','dance','discover'].includes(dest)) {event.preventDefault();idle();}
  }

  function launch() {
    scene('launch','epic');
    timer = setTimeout(() => {
      scene('connecting','connecting');
      play('connecting',false,discover,600);
    },560);
  }

  function start(stage, shop, config) {
    mount(stage,shop,config);
    scene('home','home');
    const search = document.createElement('span');
    search.className = 'mki-search';
    search.textContent = 'App Library';
    rect(search,400,59,333,47);
    hud.append(search);
    const folders = ['Suggestions','Recently Added','Utilities','Social','Games','Entertainment','Creativity','Productivity & Finance','Information & Reading','Other','Hidden'];
    folders.forEach((name,i) => {
      const label = document.createElement('span');
      label.className = 'mki-folder';
      label.textContent = name;
      rect(label,180+(i%4)*195,307+Math.floor(i/4)*205,189,20);
      hud.append(label);
    });
    hit('Open Fortnite',198,353,79,83,launch);
    hit('Open recent Fortnite',474,257,35,38,launch);
  }

  function lobby(stage,shop,config) {
    mount(stage,shop,config);
    idle();
  }

  window.MikuIntro = {start,lobby,stop};
})();
