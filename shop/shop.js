(() => {
  'use strict';
  const base=new URL('.',document.currentScript.src);
  const media=name=>new URL(name,base).href;
  const names={monika:'Monika',bundle:'Doki Doki Literature Club! Bundle',natsuki:'Natsuki',yuri:'Yuri',sayori:'Sayori'};
  // Card extents are in the same 950 × 624 reference frame as the tap map.
  const rows={
    best:[['bundle',188,117,350,156],['monika',545,128,111,145],['natsuki',663,126,113,147],['yuri',783,138,62,135]],
    club:[['monika',188,130,113,143],['bundle',307,115,350,158],['yuri',188,293,232,142],['sayori',426,285,112,150],['natsuki',544,291,113,144]]
  };
  let root,opts,section,dialog,key;
  const elem=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
  function at(el,x,y,w,h){
    Object.assign(el.style,{left:x/950*100+'%',top:y/624*100+'%',width:w/950*100+'%',height:h/624*100+'%'});return el;
  }
  function button(label,fn,cls){
    const b=elem('button',cls);b.type='button';b.setAttribute('aria-label',label);b.addEventListener('click',fn);return b;
  }
  function picture(file,cls){const img=elem('img',cls);img.src=media(file);img.alt='';img.draggable=false;return img;}
  function closeDialog(){dialog?.remove();dialog=null;}
  function panel(title,build){
    closeDialog();dialog=elem('div','shop-flyout');const box=elem('section');box.setAttribute('role','dialog');box.setAttribute('aria-label',title);
    const head=elem('header');const close=button('Close',closeDialog);close.textContent='Close';head.append(elem('h2','',title),close);box.append(head);build(box);
    dialog.append(box);dialog.addEventListener('click',e=>{if(e.target===dialog)closeDialog();});root.append(dialog);(box.querySelector('input')||close).focus();
  }
  function browse(title,ids,search=false){
    panel(title,box=>{
      const input=elem('input');input.type='search';input.placeholder='Search the shop';input.setAttribute('aria-label',input.placeholder);
      const list=elem('div','shop-results');function draw(){list.replaceChildren();for(const id of ids.filter(id=>names[id].toLowerCase().includes(input.value.toLowerCase()))){const b=button(names[id],()=>opts.onSelect(id));b.textContent=names[id];list.append(b);}if(!list.childElementCount)list.append(elem('p','',search?'No matching items.':'No favorites yet.'));}
      if(search){box.append(input);input.addEventListener('input',draw);}box.append(list);draw();
    });
  }
  function info(title,message){panel(title,box=>box.append(elem('p','',message)));}
  function support(){
    panel('Support a Creator',box=>{
      const form=elem('form'),inp=elem('input');inp.placeholder='Enter a creator code';inp.maxLength=16;inp.value=opts.state.creator;inp.setAttribute('aria-label',inp.placeholder);
      const save=elem('button','','Accept');save.type='submit';form.append(inp,save);form.addEventListener('submit',e=>{e.preventDefault();opts.state.creator=inp.value.replace(/[^a-zA-Z0-9_-]/g,'');draw();});box.append(form);
    });
  }
  function badge(){
    const layer=elem('div','shop-coupon');
    const b=button(opts.state.owned?'View Monika in your locker':'Black Friday Discount for Monika',()=>opts.state.owned?opts.onLocker():opts.onSelect('monika'),'coupon-badge');
    b.append(picture('ribbon.png','coupon-ribbon'),picture('ticket.png','coupon-ticket'),elem('span','coupon-glint'),elem('span','coupon-glint coupon-glint-small'),elem('strong','coupon-badge-title','Black Friday Discount'),elem('span','coupon-badge-caption',opts.state.owned?'Monika · Owned':'Monika · 0 V-Bucks'));layer.append(b);return layer;
  }
  function setSection(value){if(value===section)return;section=value;opts.onShelf(value);draw();}
  function draw(){
    closeDialog();root.replaceChildren(picture(section+'.webp','shop-frame'));
    const hits=elem('div','shop-hits');
    function hit(label,x,y,w,h,fn,cls=''){
      const b=button(label,fn,'shop-hit '+cls);hits.append(at(b,x,y,w,h));return b;
    }
    const priceArt=opts.state.owned?'owned.webp':'zero.webp';
    const patch=picture((section==='best'?'best-':'')+priceArt,'shop-patch');patch.alt=opts.state.owned?'Owned':'0 V-Bucks, originally 1,200';
    at(patch,section==='club'?447*950/2266:1298*950/2266,607*624/1488,178*950/2266,36*624/1488);
    root.append(patch);
    if(section==='best')root.append(at(picture('dim-'+priceArt,'shop-patch'),447*950/2266,1203*624/1488,178*950/2266,36*624/1488));
    for(const [id,x,y,w,h] of rows[section]){
      const label=names[id]+(id==='monika'?(opts.state.owned?', owned':', 0 V-Bucks'):'');
      const card=hit(label,x,y,w,h,()=>opts.onSelect(id),'card');
      card.dataset.item=id;
      if(id==='monika' && !opts.state.owned){
        const tag=elem('span','shop-card-coupon');
        tag.append(elem('span','','Black Friday'),elem('strong','','Coupon'));
        card.append(tag);
        card.setAttribute('aria-description','Black Friday coupon available');
      }
    }
    hit('Search',23,0,44,48,()=>browse('Search',Object.keys(names),true));
    hit('Favorites',69,0,45,48,()=>browse('Favorites',Array.from(MikuDetail.favorites || [])));
    hit('Play',116,0,47,48,opts.onLobby);
    hit('Locker',261,0,47,60,opts.onLocker);
    hit('Shop',212,0,49,51,()=>setSection('best'));
    hit('3,200 V-Bucks',503,0,81,50,()=>info('V-Bucks','3,200 V-Bucks'));
    hit('Browse collections',128,58,43,48,()=>panel('Shop',box=>{
      const list=elem('div','shop-results');for(const [id,title] of [['best',"Today’s Best Sellers"],['club','Doki Doki Literature Club!']]){const b=button(title,()=>{closeDialog();setSection(id);});b.textContent=title;list.append(b);}box.append(list);
    }));
    hit("Today’s Best Sellers",129,110,40,16,()=>setSection('best'));
    hit('Doki Doki Literature Club!',129,127,40,301,()=>setSection('club'));
    if(section==='best')hit('Open Doki Doki Literature Club!',180,311,483,215,()=>setSection('club'));
    hit('Support a Creator',509,568,202,38,support);
    hit('About Shop',719,568,105,38,()=>info('About Shop','Monika is available for 0 V-Bucks with the Black Friday coupon. Select her outfit, then choose Use Coupon.'));
    hit('Chat',829,568,59,38,()=>info('Party Chat','No party members connected.'));
    hit('Voice Chat',896,568,40,38,()=>info('Voice Chat','No party members connected.'));
    root.append(hits,badge());
    if(opts.state.creator)root.append(elem('span','shop-mini','SUPPORT-A-CREATOR: '+opts.state.creator.toUpperCase()));
  }
  function stop(){document.removeEventListener('keydown',key);closeDialog();root?.remove();root=null;}
  function open(stage,input){
    stop();opts=input;section=input.shelf||'best';root=elem('section','shop-scene');root.setAttribute('aria-label','Shop');stage.append(root);draw();
    let start=null,lastWheel=0;
    root.addEventListener('touchstart',e=>{if(!dialog)start=[e.touches[0].clientX,e.touches[0].clientY];},{passive:true});
    root.addEventListener('touchend',e=>{if(!start||dialog)return;const dy=e.changedTouches[0].clientY-start[1],dx=e.changedTouches[0].clientX-start[0];start=null;const delta=Math.abs(dy)>=Math.abs(dx)?dy:dx;if(Math.abs(delta)>38){e.preventDefault();setSection(delta<0?'club':'best');}},{passive:false});
    root.addEventListener('wheel',e=>{if(dialog || Math.abs(e.deltaY)<10 || performance.now()-lastWheel<350)return;lastWheel=performance.now();setSection(e.deltaY>0?'club':'best');},{passive:true});
    key=e=>{if(e.key==='Escape'){if(dialog)closeDialog();else opts.onLobby();}if(!dialog&&['ArrowDown','ArrowUp'].includes(e.key))setSection(e.key==='ArrowDown'?'club':'best');};document.addEventListener('keydown',key);
  }
  window.MonikaShop={open,stop};
})();
