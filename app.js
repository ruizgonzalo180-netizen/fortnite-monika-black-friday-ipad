(() => {
  'use strict';
  const stage = document.getElementById('stage');
  const state = {owned:false,equipped:false,creator:''};
  let screen = '', shelf = 'best', lockerBack = null;
  function leave(next) {
    if (screen === 'intro' || screen === 'lobby') MikuIntro.stop();
    if (screen === 'detail') MikuDetail.stop();
    if (screen === 'reward') MikuReward.stop();
    if (screen === 'locker') MikuLocker.stop();
    if (screen === 'shop') MonikaShop.stop();
    stage.replaceChildren();
    screen = next;
  }
  function lobby() {
    leave('lobby');
    MikuIntro.lobby(stage,shop,{equipped:state.equipped,onLocker:()=>locker(lobby)});
  }
  function shop() {
    leave('shop');
    MonikaShop.open(stage,{state,shelf,onShelf:value=>{shelf=value;},onSelect:detail,onLobby:lobby,onLocker:()=>locker(shop)});
  }
  function locker(back) {
    lockerBack = back;
    leave('locker');
    MikuLocker.open(stage,{owned:state.owned,equipped:state.equipped,onEquip:value=>{
      state.equipped=Boolean(value && state.owned);
    },onBack:()=>lockerBack(),onLobby:lobby,onShop:shop});
  }
  function detail(id) {
    leave('detail');
    MikuDetail.open(stage,{id,owned:id==='monika' && state.owned,equipped:id==='monika' && state.equipped,
      onBack:shop,
      onBuy:()=>{if(id==='monika') redeem();},onEquip:()=>{if(id==='monika' && state.owned){state.equipped=true;lobby();}}
    });
  }
  function redeem() {
    if(screen!=='detail' || state.owned) return;
    state.owned=true;
    leave('reward');
    MikuReward.open(stage,{id:'monika',onEquip:()=>{state.equipped=true;},onDone:()=>state.equipped?lobby():shop()});
  }
  function start() {
    leave('intro');
    MikuIntro.start(stage,shop,{onLocker:()=>locker(lobby)});
  }
  let leftInstalledApp=false;
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) leftInstalledApp=Boolean(navigator.standalone || matchMedia('(display-mode: standalone)').matches || (matchMedia('(display-mode: fullscreen)').matches && !document.fullscreenElement && !document.webkitFullscreenElement));
    else if(leftInstalledApp) location.reload();
  });
  window.addEventListener('pageshow',event=>{if(event.persisted)location.reload();});
  start();
})();
