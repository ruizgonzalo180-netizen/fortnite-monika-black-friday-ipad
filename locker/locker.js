(() => {
  "use strict";
  const assetRoot = new URL(".", document.currentScript.src);
  const asset = name => new URL(name, assetRoot).href;
  let page, target, callbacks, controller;
  let ownsMonika, wearsMonika, previewMonika, choosing;
  const outfitName = monika => monika ? "Monika" : "Gilded Hunter Hope";

  function stop() {
    controller?.abort();
    controller = null;
    page?.remove();
    page = target = callbacks = null;
  }
  function rect(node,x,y,w,h) {
    Object.assign(node.style,{
      left:x/1425*100+"%",top:y/936*100+"%",
      width:w/1425*100+"%",height:h/936*100+"%"
    });
    return node;
  }
  function action(label,x,y,w,h,fn) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ml-hit";
    button.setAttribute("aria-label",label);
    button.addEventListener("click",fn);
    page.append(rect(button,x,y,w,h));
    return button;
  }
  function leave(callback) {
    stop();
    callback?.();
  }
  function back() {
    if (choosing) main();
    else leave(callbacks.onBack);
  }
  function escape(event) {
    if (event.key === "Escape") {
      event.preventDefault();
      back();
    }
  }
  function scene(name,isPicker) {
    page.replaceChildren();
    page.style.backgroundImage = 'url("' + asset(name+".webp") + '")';
    const clip = document.createElement("img");
    clip.className = "ml-motion";
    clip.alt = "";
    clip.draggable = false;
    clip.src = asset(name+"-motion.webp");
    page.append(isPicker ? rect(clip,116,172,410,556) : rect(clip,934,182,390,566));
  }
  function main() {
    choosing = false;
    previewMonika = wearsMonika;
    scene(wearsMonika ? "main-monika" : "main-hope",false);
    page.setAttribute("aria-label","Locker");
    action("Character",29,94,208,52,pick);
    action("Choose outfit",292,191,88,88,pick);
    action("Preview outfit",940,175,390,576,pick);
    action("Play - return to lobby",172,0,77,78,()=>leave(callbacks.onLobby || callbacks.onBack));
    action("Lobby",29,304,205,50,()=>leave(callbacks.onLobby || callbacks.onBack));
    action("Shop",318,0,71,78,()=>leave(callbacks.onShop));
  }
  function pick() {
    choosing = true;
    scene(previewMonika ? "pick-monika" : "pick-hope",true);
    page.setAttribute("aria-label","Character outfits");

    const inventory = ownsMonika ? [true,false] : [false];
    const thumbButtons = [];
    inventory.forEach((monika,index) => {
      const b = action(outfitName(monika),1030+index*78,207,69,86,()=>{
        if (previewMonika === monika) return;
        previewMonika = monika;
        pick();
      });
      b.classList.add("ml-thumb");
      b.classList.toggle("ml-selected",monika === previewMonika);
      b.classList.toggle("ml-wearing",monika === wearsMonika);
      b.setAttribute("aria-pressed",String(monika === previewMonika));
      b.style.backgroundImage = 'url("' + asset(monika ? "monika-card.webp" : "hope-card.webp") + '")';
      thumbButtons.push(b);
    });
    const count=document.createElement("span");
    count.className="ml-quantity";
    count.textContent="All ("+inventory.length+")";
    page.append(rect(count,875,184,180,19));

    action("Default outfit",872,206,73,88,()=>{previewMonika=false;pick();});
    action("Shuffle outfits",949,206,74,88,()=>{
      previewMonika=ownsMonika && !previewMonika;
      pick();
    });
    const search=document.createElement("input");
    search.className="ml-search";
    search.type="search";
    search.setAttribute("aria-label","Search outfits");
    search.addEventListener("input",()=>{
      const query=search.value.trim().toLowerCase();
      search.classList.toggle("ml-filled",Boolean(query));
      thumbButtons.forEach(b=>{b.hidden=!b.getAttribute("aria-label").toLowerCase().includes(query);});
    });
    page.append(rect(search,869,137,195,38));
    const same = previewMonika === wearsMonika;
    const apply=action(same?"Outfit equipped":"Equip "+outfitName(previewMonika),901,870,91,47,()=>{
      if (!ownsMonika && previewMonika) return;
      const current=page;
      wearsMonika=previewMonika;
      callbacks.onEquip?.(wearsMonika);
      if(page!==current) return;
      pick();
      if(wearsMonika && !matchMedia("(prefers-reduced-motion: reduce)").matches){
        const reveal=document.createElement("img");
        reveal.alt="";
        reveal.className="ml-equip-fx";
        reveal.onload=()=>reveal.classList.add("ml-run-fx");
        reveal.addEventListener("animationend",()=>reveal.remove(),{once:true});
        reveal.src=asset("equip-monika-fx.webp");
        page.append(rect(reveal,116,172,410,556));
      }
    });
    apply.disabled=same;
    apply.style.backgroundImage='url("'+asset(same?"equipped.webp":"equip.webp")+'")';
    action("Back to locker",1288,869,91,49,main);
  }
  function open(stage,options) {
    stop();
    target=stage;
    callbacks=options;
    ownsMonika=Boolean(options.owned);
    wearsMonika=ownsMonika && Boolean(options.equipped);
    page=document.createElement("section");
    page.className="monika-locker";
    target.append(page);
    controller=new AbortController();
    document.addEventListener("keydown",escape,{signal:controller.signal});
    main();
  }
  window.MikuLocker={open,stop};
})();
