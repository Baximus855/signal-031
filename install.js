
'use strict';
(()=>{
  let prompt=null;
  let status='You can play in this browser.';
  const note=()=>document.getElementById('installNote');
  function render(){
    if(!note())return;
    note().textContent=status;
    const button=document.getElementById('installNow');
    button.hidden=!prompt;
    button.onclick=async()=>{
      if(!prompt)return;
      const p=prompt;prompt=null;render();
      try{await p.prompt();await p.userChoice}catch(e){}
    };
  }
  window.showInstallInfo=render;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;render()});
  window.addEventListener('appinstalled',()=>{prompt=null;render()});
  if('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:'){
    status='Preparing offline play…';
    navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(()=>navigator.serviceWorker.ready).then(()=>{
      status='Ready to play offline on this device.';render();
    }).catch(()=>{status='Offline storage is unavailable. You can still play online.';render()});
  }
})();
