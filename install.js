'use strict';
(()=>{
  let prompt=null,installed=false;
  let status='You can play in this browser.';
  const note=()=>document.getElementById('installNote');
  async function triggerInstall(){
    if(prompt){
      const p=prompt;prompt=null;render();
      try{await p.prompt();await p.userChoice}catch(e){}
      return;
    }
    if(typeof dialog==='function'){
      dialog('Install Signal 031',
        '<p>Signal 031 is built to live right on your phone\'s home screen and run offline with no internet connection.</p>'+
        '<p><strong>Android (Brave / Chrome):</strong> Tap the browser menu (<strong>&#8942;</strong>) and choose <strong>Install app</strong> or <strong>Add to Home screen</strong>.</p>'+
        '<p><strong>iPhone (Safari):</strong> Tap the <strong>Share</strong> button and choose <strong>Add to Home Screen</strong>.</p>'+
        '<p class="fine">Once added, tap the Signal 031 icon on your home screen anytime to play without revisiting the web.</p>','Got it');
    }
  }
  function render(){
    const homeBtn=document.getElementById('installHome');
    if(homeBtn){
      homeBtn.hidden=installed;
      homeBtn.onclick=triggerInstall;
    }
    if(!note())return;
    note().textContent=status;
    const button=document.getElementById('installNow');
    if(button){
      button.hidden=installed;
      button.onclick=triggerInstall;
    }
  }
  window.showInstallInfo=render;
  window.addEventListener('beforeinstallprompt',event=>{event.preventDefault();prompt=event;render()});
  window.addEventListener('appinstalled',()=>{prompt=null;installed=true;status='Installed on this device.';render()});
  if(window.matchMedia('(display-mode: standalone)').matches||navigator.standalone){installed=true;}
  if('serviceWorker' in navigator && window.isSecureContext && location.protocol!=='file:'){
    status='Preparing offline play…';
    navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>navigator.serviceWorker.ready).then(()=>{
      if(!installed)status='Ready to install and play offline on this device.';render();
    }).catch(()=>{status='Offline storage is unavailable. You can still play online.';render()});
  }
  render();
})();
