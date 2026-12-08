(function(){
  try{
    var card=document.getElementById("il-profile-card");
    if(!card) return;
    var input=document.getElementById("il-profile-display-name");
    var save=document.getElementById("il-profile-save");
    var status=document.getElementById("il-profile-status");
    if(!input||!save) return;
    var shown=false;
    function show(){
      if(shown) return;
      shown=true;
      card.hidden=false;
      if(window.ILAccount&&typeof window.ILAccount.getProgress==="function"){
        window.ILAccount.getProgress().then(function(progress){
          try{
            if(progress&&progress.profile&&typeof progress.profile.display_name==="string"&&progress.profile.display_name){
              input.value=progress.profile.display_name;
            }
          }catch(e){}
        },function(){});
      }
    }
    document.addEventListener("il:signedin",show);
    if(window.ILAccount&&typeof window.ILAccount.me==="function"){
      window.ILAccount.me().then(function(email){ if(email) show(); },function(){});
    }
    save.addEventListener("click",function(){
      if(!window.ILAccount||typeof window.ILAccount.putProgress!=="function") return;
      var value=input.value.trim();
      save.disabled=true;
      if(status) status.textContent="Saving…";
      window.ILAccount.putProgress({profile:{display_name:value,updated_at:new Date().toISOString()}}).then(function(){
        if(status) status.textContent="Saved.";
        save.disabled=false;
      },function(){
        if(status) status.textContent="Could not save. Try again.";
        save.disabled=false;
      });
    });
  }catch(e){}
})();
