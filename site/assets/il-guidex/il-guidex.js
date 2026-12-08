/* IL GuideX v1 — vanilla, zero-dependency, lazy-init on first view.
   Features: step-through build (data-step), layer toggles (data-layer + .gx-chip),
   before/after slider (data-ba), resolving counters (data-count), range bindings (data-bind).
   Performance: nothing runs until the guide scrolls into view; media stays preload="none"
   in markup; stage boxes are aspect-ratio reserved in CSS (no layout shift). */
(function(){
  "use strict";
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function animateNum(el, to, dec){
    var from = 0, t0 = null, dur = reduce ? 0 : 700;
    function tick(t){ if(!t0) t0=t; var p = dur? Math.min(1,(t-t0)/dur) : 1;
      el.textContent = (from + (to-from)*(1-Math.pow(1-p,3))).toFixed(dec);
      if(p<1) requestAnimationFrame(tick); }
    requestAnimationFrame(tick);
  }
  function initGuide(root){
    if(root.dataset.gxInit) return; root.dataset.gxInit = "1";
    /* step-through build */
    var steps = Array.prototype.slice.call(root.querySelectorAll("[data-step]"));
    if(steps.length){
      var rail = root.querySelector(".ilgx-rail");
      if(rail){ steps.forEach(function(){ var i=document.createElement("i"); rail.appendChild(i); }); }
      var idx = 0;
      function show(n){
        idx = Math.max(1, Math.min(steps.length, n));
        steps.forEach(function(s,i){ s.classList.toggle("gx-on", i < idx); });
        if(rail) Array.prototype.forEach.call(rail.children, function(r,i){ r.classList.toggle("gx-on", i < idx); });
        var lbl = root.querySelector("[data-gx-step-label]");
        if(lbl) lbl.textContent = "Step " + idx + " of " + steps.length;
        root.querySelectorAll("[data-count]").forEach(function(el){
          var stepOf = parseInt(el.closest("[data-step]") ? el.closest("[data-step]").dataset.step : "1", 10);
          if(stepOf <= idx) animateNum(el, parseFloat(el.dataset.count), parseInt(el.dataset.dec||"0",10));
        });
      }
      var prev = root.querySelector("[data-gx-prev]"), next = root.querySelector("[data-gx-next]");
      if(prev) prev.addEventListener("click", function(){ show(idx-1); });
      if(next) next.addEventListener("click", function(){ show(idx+1); });
      show(1);
      var play = root.querySelector("[data-gx-play]");
      if(play && !reduce){ var timer=null;
        play.addEventListener("click", function(){
          if(timer){ clearInterval(timer); timer=null; play.textContent="▶ Auto-build"; return; }
          play.textContent="⏸ Pause";
          timer=setInterval(function(){ if(idx>=steps.length){ clearInterval(timer); timer=null; play.textContent="▶ Auto-build"; } else show(idx+1); }, 1400);
        });
      }
    }
    /* layer toggle chips */
    root.querySelectorAll(".gx-chip[data-layer-btn]").forEach(function(chip){
      chip.addEventListener("click", function(){
        var name = chip.dataset.layerBtn, on = chip.getAttribute("aria-pressed")!=="true";
        chip.setAttribute("aria-pressed", on ? "true" : "false");
        root.querySelectorAll("[data-layer]").forEach(function(l){
          l.classList.toggle("gx-dim", !(on && l.dataset.layer===name) && !( !on ));
          if(!on) l.classList.remove("gx-dim");
          else l.classList.toggle("gx-dim", l.dataset.layer!==name);
        });
        root.querySelectorAll(".ilgx-layer3d").forEach(function(l){
          l.classList.toggle("gx-hot", on && l.dataset.layer===name);
        });
      });
    });
    /* before/after slider */
    root.querySelectorAll("[data-ba]").forEach(function(wrap){
      var range = wrap.querySelector("input[type=range]"), after = wrap.querySelector(".gx-after");
      if(range && after){ var upd=function(){ after.style.clipPath = "inset(0 0 0 " + range.value + "%)"; };
        range.addEventListener("input", upd); upd(); }
    });
    /* generic range bindings: input[data-bind="fn"] handled by page scripts via event */
  }
  var io = ("IntersectionObserver" in window) ? new IntersectionObserver(function(es){
    es.forEach(function(e){ if(e.isIntersecting){ initGuide(e.target); io.unobserve(e.target); } });
  }, {rootMargin: "200px"}) : null;
  document.querySelectorAll(".ilgx").forEach(function(g){ io ? io.observe(g) : initGuide(g); });
})();
