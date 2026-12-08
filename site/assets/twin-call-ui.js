/* =====================================================================
 * TwinCallUI — the Muse-class voice-call component for Noah & Genesis.
 * Pattern (binding spec 2026-12-07 22:28): full avatar stage at center,
 * avatar visibly alive via window.TwinAvatar states, MINIMAL controls
 * (mute + end call only), collapsible live transcript that never
 * dominates the stage. Same component, two mounts:
 *   TwinCallUI.mount(el, { twin:'noah', mode:'fullscreen'|'panel',
 *                          converse: fn }) -> { open(), close(), voice }
 * The ONE user action that starts a conversation is the open tap
 * ("Call Noah" / the page's 📞 button calls open()). Everything after
 * that is TwinVoice's zero-press continuous flow.
 * Requires: twin-voice.js (window.TwinVoice) loaded; twin-avatar.js
 * (window.TwinAvatar) loaded for the animated stage — without it the
 * stage falls back to the twin's animated avatar <video>, and state is
 * still reflected in the status line. Requires twin-call-ui.css.
 * ===================================================================== */
(function (g) {
  'use strict';
  var STATE_LABEL = { idle: 'Ready', listening: 'Listening…', thinking: 'Thinking…', speaking: 'Speaking…' };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); };

  function mount(host, opts) {
    opts = opts || {};
    var twin = opts.twin === 'genesis' ? 'genesis' : 'noah';
    var name = twin === 'genesis' ? 'Genesis AI' : 'Noah AI';
    var mode = opts.mode === 'panel' ? 'panel' : 'fullscreen';
    var root = document.createElement('div');
    root.className = 'twin-call twin-call--' + mode;
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Voice call with ' + name);
    root.innerHTML =
      '<div class="twin-call__stage">' +
        '<div class="twin-call__avatar" data-role="avatar"></div>' +
        '<p class="twin-call__name">' + esc(name) + '</p>' +
        '<p class="twin-call__state"><span class="dot"></span><span data-role="state">' + STATE_LABEL.idle + '</span></p>' +
      '</div>' +
      '<button type="button" class="twin-call__transcript-toggle" data-role="ttoggle" aria-expanded="false">Transcript</button>' +
      '<div class="twin-call__transcript" data-role="transcript"><div class="twin-call__transcript-inner" data-role="tinner"></div></div>' +
      '<div class="twin-call__controls">' +
        '<button type="button" class="twin-call__btn" data-role="mute" aria-label="Mute microphone" aria-pressed="false" title="Mute">🎙</button>' +
        '<button type="button" class="twin-call__btn twin-call__btn--end" data-role="end" aria-label="End call" title="End call">📞</button>' +
      '</div>';
    host.appendChild(root);

    var avatarHost = root.querySelector('[data-role="avatar"]');
    var stateEl = root.querySelector('[data-role="state"]');
    var tInner = root.querySelector('[data-role="tinner"]');
    var tBox = root.querySelector('[data-role="transcript"]');
    var muteBtn = root.querySelector('[data-role="mute"]');
    var mountedAvatar = false;
    try {
      if (g.TwinAvatar && g.TwinAvatar.mount) { g.TwinAvatar.mount(avatarHost, { twin: twin, persona: twin }); mountedAvatar = true; }
    } catch (e) {}
    if (!mountedAvatar) {
      var v = document.createElement('video');
      v.src = 'https://interstitiumlabs.dev/assets/noah/' + twin + '-avatar-animated.mp4';
      v.poster = 'https://interstitiumlabs.dev/assets/noah/' + twin + '-avatar-3d.webp';
      v.autoplay = true; v.loop = true; v.muted = true; v.playsInline = true;
      v.setAttribute('aria-label', name + ' avatar');
      avatarHost.appendChild(v);
    }

    var interimEl = null;
    function addLine(role, text) {
      var p = document.createElement('p');
      if (role === 'user') p.className = 'u';
      p.textContent = (role === 'user' ? 'You: ' : name.split(' ')[0] + ': ') + text;
      tInner.appendChild(p);
      tBox.scrollTop = tBox.scrollHeight;
      return p;
    }

    var voice = new g.TwinVoice({
      twin: twin,
      lang: opts.lang || 'en-US',
      converse: opts.converse || null,
      converseStream: opts.converseStream || null,
      onState: function (s) {
        stateEl.textContent = STATE_LABEL[s] || s;
        root.className = 'twin-call twin-call--' + mode + ' twin-call--' + s;
      },
      onTranscript: function (text, isFinal) {
        if (!interimEl) interimEl = addLine('user', '');
        interimEl.textContent = 'You: ' + text;
        if (isFinal) interimEl = null;
      },
      onReply: function (text) { addLine('assistant', text); },
      onMetric: function (n, ms, d) { if (opts.onMetric) opts.onMetric(n, ms, d); },
      onError: function (e) { if (opts.onError) opts.onError(e); stateEl.textContent = 'Voice unavailable — you can still type below.'; }
    });

    muteBtn.addEventListener('click', function () {
      var m = !voice.muted;
      voice.setMuted(m);
      muteBtn.classList.toggle('twin-call__btn--muted', m);
      muteBtn.setAttribute('aria-pressed', String(m));
      muteBtn.title = m ? 'Unmute' : 'Mute';
    });
    root.querySelector('[data-role="end"]').addEventListener('click', function () { api.close(); });
    root.querySelector('[data-role="ttoggle"]').addEventListener('click', function () {
      var open = tBox.classList.toggle('open');
      this.setAttribute('aria-expanded', String(open));
    });

    var api = {
      voice: voice, el: root,
      open: function () { root.style.display = ''; return voice.start(); },   // THE one tap
      close: function () { voice.end(); root.style.display = 'none'; if (opts.onClose) opts.onClose(); }
    };
    root.style.display = 'none';
    return api;
  }

  g.TwinCallUI = { mount: mount };
})(window);
