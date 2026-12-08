/* TwinAvatar — Noah & Genesis AI presence component (estate original design).
 * Contract (WS0 voice controller, binding):
 *   window.TwinAvatar.setState('idle'|'listening'|'thinking'|'speaking')
 *   window.TwinAvatar.setLevel(0..1)   // WebAudio AnalyserNode RMS, rAF rate
 * Speaking is FULLY driven by those two calls: no internal timer ever ends
 * or starts speech. Idle/listening/thinking are self-animated (CSS + rAF).
 * Fidelity tiers: full | reduced | minimal — auto step-down on capability
 * or sustained frame-rate pressure. Visual layers shed first; this file
 * never touches, delays, or inspects the audio path beyond the optional
 * attachAnalyser() helper the caller may choose to use instead of setLevel.
 */
(function (g) {
  'use strict';
  var STATES = ['idle', 'listening', 'thinking', 'speaking'];
  var state = 'idle', level = 0, smoothLevel = 0;
  var weights = { idle: 1, listening: 0, thinking: 0, speaking: 0 };
  var instances = [];
  var fidelity = null, fpsDrops = 0, frames = 0, lastFpsT = 0, lastFrame = 0;

  function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

  function figureSVG(p) {
    var genesis = p === 'genesis';
    return '<svg viewBox="0 0 200 200" role="img" aria-label="' + (genesis?'Genesis':'Noah') + ' AI avatar">'
    + '<g class="ta-breathe">'
    + '<path d="M100 196 C100 158 74 148 52 156 L44 196 Z" fill="#101a28" stroke="var(--ta-accent)" stroke-width="1.4"/>'
    + '<path d="M100 196 C100 158 126 148 148 156 L156 196 Z" fill="#0c141f" stroke="var(--ta-accent)" stroke-width="1.4"/>'
    + '<path d="M88 154 L100 172 L112 154 L100 162 Z" fill="var(--ta-accent2)"/>'
    + '<g class="ta-genesis-hair"><path d="M56 84 C50 40 74 18 100 18 C126 18 150 40 144 84 L150 150 C138 156 132 148 134 128 L132 84 L68 84 L66 128 C68 148 62 156 50 150 Z" fill="var(--ta-hair)"/></g>'
    + '<ellipse cx="100" cy="86" rx="36" ry="42" fill="var(--ta-skin)"/>'
    + '<g class="ta-noah-hair"><path d="M64 78 C62 44 80 28 100 28 C120 28 138 44 136 78 C128 58 118 52 100 52 C82 52 72 58 64 78 Z" fill="var(--ta-hair)"/></g>'
    + '<path d="M60 74 a40 42 0 0 1 80 0" fill="none" stroke="var(--ta-accent)" stroke-width="4"/>'
    + '<rect x="54" y="70" width="10" height="22" rx="5" fill="#0c141f" stroke="var(--ta-accent)"/>'
    + '<rect x="136" y="70" width="10" height="22" rx="5" fill="#0c141f" stroke="var(--ta-accent)"/>'
    + '<g class="ta-eye"><ellipse cx="86" cy="84" rx="5.4" ry="6.4" fill="#fff"/><circle class="ta-pupil" cx="86" cy="85" r="3" fill="#14100c"/></g>'
    + '<g class="ta-eye ta-eye-r"><ellipse cx="114" cy="84" rx="5.4" ry="6.4" fill="#fff"/><circle class="ta-pupil" cx="114" cy="85" r="3" fill="#14100c"/></g>'
    + '<path d="M100 88 L97 102 Q100 104 103 102" fill="none" stroke="rgba(0,0,0,.28)" stroke-width="1.6"/>'
    + '<ellipse class="ta-mouth" cx="100" cy="114" rx="9" ry="7" fill="#5b241c"/>'
    + (genesis ? '<circle cx="100" cy="40" r="3.4" fill="var(--ta-accent)"/>' : '<path d="M78 44 L100 34 L122 44" fill="none" stroke="var(--ta-accent2)" stroke-width="2"/>')
    + '</g></svg>';
  }
  function ringSVG(){
    return '<svg viewBox="0 0 200 200" aria-hidden="true"><g class="ta-halo" fill="none" stroke="var(--ta-accent)">'
    + '<circle cx="100" cy="100" r="92" stroke-width="1" stroke-dasharray="4 9" opacity=".7"/>'
    + '<circle cx="100" cy="100" r="82" stroke-width="1.6" stroke-dasharray="60 240" stroke="var(--ta-accent2)"/>'
    + '<circle cx="100" cy="100" r="97" stroke-width=".6" opacity=".4"/></g></svg>';
  }
  function markup(p){
    return '<div class="ta-stage"><div class="ta-layer ta-bg"></div>'
    + '<div class="ta-layer ta-ring">' + ringSVG() + '</div>'
    + '<div class="ta-layer ta-figure"><div class="ta-face">' + figureSVG(p) + '</div></div>'
    + '<div class="ta-eq" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div></div>'
    + '<div class="ta-status" aria-live="polite"></div>';
  }

  function detectFidelity(){
    if (g.matchMedia && g.matchMedia('(prefers-reduced-motion: reduce)').matches) return 'minimal';
    var mem = g.navigator && g.navigator.deviceMemory, cores = g.navigator && g.navigator.hardwareConcurrency;
    if ((mem && mem < 2) || (cores && cores < 4)) return 'reduced';
    return 'full';
  }
  function applyFidelity(){
    instances.forEach(function(el){ el.setAttribute('data-fidelity', fidelity); });
    document.querySelectorAll('.twin-avatar').forEach(function(el){ el.setAttribute('data-fidelity', fidelity); });
  }
  function setFidelity(f){ if(['full','reduced','minimal'].indexOf(f)>=0){ fidelity=f; applyFidelity(); } }
  function stepDown(){
    if (fidelity==='full'){ setFidelity('reduced'); }
    else if (fidelity==='reduced'){ setFidelity('minimal'); }
    try{ document.dispatchEvent(new CustomEvent('twinavatar:fidelity',{detail:{fidelity:fidelity}})); }catch(e){}
  }

  function render(now){
    var dt = Math.min(0.05, (now - lastFrame)/1000 || 0.016); lastFrame = now;
    // Frame-rate pressure: visual-only step-down, never affects audio sync.
    frames++; if (now - lastFpsT >= 2000){ var fps = frames/((now-lastFpsT)/1000); frames=0; lastFpsT=now;
      if (fps>0 && fps<45 && fidelity!=='minimal'){ if(++fpsDrops>=2){ fpsDrops=0; stepDown(); } } else fpsDrops=0; }
    // Fluid state blends: weights ease toward the active state (no hard swaps).
    var k = 1 - Math.pow(0.0018, dt); // ~250ms blend
    STATES.forEach(function(s){ var t = (s===state)?1:0; weights[s]+= (t-weights[s])*k; });
    smoothLevel += (level - smoothLevel) * (1 - Math.pow(0.0001, dt));
    var sp = weights.speaking, mouth = 0.16 + sp*(0.12 + smoothLevel*1.15) + weights.thinking*0.05;
    var bob = Math.sin(now/1400)*1.6*(fidelity==='full'?1:0.4);
    instances.forEach(function(el){
      el.style.setProperty('--ta-mouth', mouth.toFixed(3));
      el.style.setProperty('--ta-level', (sp*smoothLevel).toFixed(3));
      el.style.setProperty('--ta-bob', bob.toFixed(2)+'px');
      var st = el.querySelector('.ta-status'); if (st) st.textContent = state==='idle'?'':state;
      el.setAttribute('data-speaking-w', sp.toFixed(2));
    });
    if (fidelity==='minimal'){ requestAnimationFrame(render); return; }
    requestAnimationFrame(render);
  }
  function pointer(e){
    if (fidelity!=='full') return;
    var r = instances[0] && instances[0].getBoundingClientRect(); if(!r) return;
    var mx = ((e.clientX-r.left)/Math.max(1,r.width)-0.5)*2, my = ((e.clientY-r.top)/Math.max(1,r.height)-0.5)*2;
    instances.forEach(function(el){ el.style.setProperty('--ta-mx', mx.toFixed(2)); el.style.setProperty('--ta-my', my.toFixed(2)); });
  }
  function mount(el, opts){
    if (!el) return null; opts = opts||{};
    var p = opts.persona || el.getAttribute('data-persona') || 'noah';
    el.classList.add('twin-avatar'); el.setAttribute('data-persona', p);
    el.setAttribute('data-state', state); el.innerHTML = markup(p);
    if (instances.indexOf(el)<0) instances.push(el); applyFidelity(); return el;
  }
  function setState(s){ if (STATES.indexOf(s)<0) s='idle'; state=s;
    instances.forEach(function(el){ el.setAttribute('data-state', s); }); }
  function setLevel(v){ v = Number(v); level = isFinite(v)? Math.max(0, Math.min(1, v)) : 0;
    if (fidelity==='minimal'){ smoothLevel=level; instances.forEach(function(el){ el.style.setProperty('--ta-mouth',(0.16+weights.speaking*(0.12+smoothLevel*1.15)).toFixed(3)); el.style.setProperty('--ta-level', smoothLevel.toFixed(3)); }); } }
  function attachAnalyser(analyser){ // OPTIONAL helper; WS0 may drive setLevel itself instead.
    if (!analyser) return false; var buf = new Uint8Array(analyser.fftSize);
    (function tick(){ if (state==='speaking'){ analyser.getByteTimeDomainData(buf); var sum=0;
      for (var i=0;i<buf.length;i++){ var d=(buf[i]-128)/128; sum+=d*d; } setLevel(Math.min(1, Math.sqrt(sum/buf.length)*3.2)); }
      requestAnimationFrame(tick); })(); return true; }
  function attachAudio(audioEl, ctx){ // OPTIONAL: builds an AnalyserNode tap; never alters playback.
    try{ var ac = ctx || new (g.AudioContext||g.webkitAudioContext)(); var src = ac.createMediaElementSource(audioEl);
      var an = ac.createAnalyser(); an.fftSize = 512; src.connect(an); an.connect(ac.destination); return attachAnalyser(an); }catch(e){ return false; } }
  function init(){
    fidelity = fidelity || detectFidelity();
    document.querySelectorAll('[data-twin-avatar]').forEach(function(el){ mount(el); });
    document.addEventListener('pointermove', pointer, {passive:true});
    lastFpsT = performance.now(); requestAnimationFrame(render);
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded', init); else init();
  g.TwinAvatar = { mount: mount, setState: setState, setLevel: setLevel,
    getState: function(){ return state; }, getLevel: function(){ return smoothLevel; },
    setFidelity: setFidelity, getFidelity: function(){ return fidelity; },
    attachAnalyser: attachAnalyser, attachAudio: attachAudio,
    get instances(){ return instances.slice(); }, VERSION: '1.0.0' };
})(typeof window!=='undefined'?window:this);
