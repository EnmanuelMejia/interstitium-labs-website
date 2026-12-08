document.addEventListener('DOMContentLoaded', function () {
  var slot = document.querySelector('[data-imm-muse]');
  try {
    if (slot && window.ILNoahAvatar && ILNoahAvatar.mount) {
      var ninst = ILNoahAvatar.mount(slot, {});
      if (ninst && ninst.setStatus) ninst.setStatus('idle');
    } else if (slot && window.ILMuse3D && ILMuse3D.mount) {
      var inst = ILMuse3D.mount(slot, { avatarId: 'dee' });
      if (inst && inst.setStatus) inst.setStatus('idle');
    }
  } catch (eMuse) {}
});
