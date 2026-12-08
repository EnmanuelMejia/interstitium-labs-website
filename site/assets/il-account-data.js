/* Interstitium Labs — account data rights (2026-10-11).
 * Wires the /account/ "Your data" section: export GETs
 * /api/account/export; deletion posts the confirm-gated
 * /api/account/delete and reports the returned manifest.
 * S-5 (2026-10-22): both endpoints now require a fresh step-up token
 * (purpose "account") on top of the session. This file mints one via
 * POST /api/auth/stepup immediately before each call — export sends
 * it in the x-il-step-up header, delete in the JSON body — mirroring
 * the step-up retry pattern in noah-connectors.js. */
(function () {
  var exportBtn = document.getElementById('il-export-btn');
  var deleteToggle = document.getElementById('il-delete-toggle');
  var deleteForm = document.getElementById('il-delete-form');
  var deleteBtn = document.getElementById('il-delete-btn');
  var emailInput = document.getElementById('il-delete-email');
  var status = document.getElementById('il-data-status');
  if (!exportBtn || !deleteToggle || !status) return;

  function setStatus(t, isErr) {
    status.textContent = t || '';
    status.style.color = isErr ? '#fca5a5' : '';
  }

  /* 2026-11-15 (auth-owner-dashboard, B1b): only a definitive 401 may
     paint this section signed-out. A transient failure (5xx / non-JSON
     edge page / network) retries once; if it still isn't a 401, leave
     the buttons as-is — the API will 401 honestly at click time. The
     old code disabled export/delete on ANY non-OK response, so one
     transient /api/me failure showed a signed-in user "Sign in above". */
  function checkMe(isRetry) {
    fetch('/api/me', { credentials: 'same-origin' })
      .then(function (r) {
        if (r.status === 401) {
          exportBtn.removeAttribute('href');
          exportBtn.style.opacity = '.5';
          exportBtn.setAttribute('aria-disabled', 'true');
          deleteToggle.disabled = true;
          setStatus('Sign in above to export or delete your account data.');
        } else if (!r.ok && !isRetry) {
          setTimeout(function () { checkMe(true); }, 1200);
        }
      })
      .catch(function () {
        if (!isRetry) setTimeout(function () { checkMe(true); }, 1200);
        /* after the retry: leave buttons as-is; the API will 401 honestly */
      });
  }
  checkMe(false);

  /* Mint a single-use step-up token (purpose "account") against the
     live session. Resolves to the token string or null. */
  function mintStepUp() {
    return fetch('/api/auth/stepup', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ purpose: 'account' })
    })
      .then(function (r) { return r.json(); })
      .then(function (j) { return (j && j.ok && j.step_up_token) ? j.step_up_token : null; })
      .catch(function () { return null; });
  }

  /* Export is no longer a plain link navigation: the endpoint needs
     the step-up header, so fetch the JSON and save it as a download. */
  exportBtn.addEventListener('click', function (ev) {
    ev.preventDefault();
    setStatus('Verifying it is you…');
    mintStepUp().then(function (token) {
      if (!token) {
        setStatus('Could not verify your session for export. Sign in again and retry.', true);
        return null;
      }
      return fetch('/api/account/export', {
        credentials: 'same-origin',
        headers: { 'x-il-step-up': token }
      });
    }).then(function (r) {
      if (!r) return;
      if (!r.ok) {
        setStatus('Export failed. Sign in again and retry.', true);
        return;
      }
      return r.blob().then(function (blob) {
        var a = document.createElement('a');
        a.href = URL.createObjectURL(blob);
        a.download = 'interstitium-labs-data-export.json';
        document.body.appendChild(a);
        a.click();
        if (a.parentNode) a.parentNode.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 500);
        setStatus('Export downloaded.');
      });
    }).catch(function () {
      setStatus('Export failed: network error.', true);
    });
  });

  deleteToggle.addEventListener('click', function () {
    var open = deleteForm.style.display !== 'none';
    deleteForm.style.display = open ? 'none' : 'block';
    if (!open && emailInput) emailInput.focus();
  });

  deleteBtn.addEventListener('click', function () {
    var email = (emailInput.value || '').trim();
    if (!email) {
      setStatus('Enter your account email to confirm deletion.', true);
      return;
    }
    deleteBtn.disabled = true;
    setStatus('Verifying it is you…');
    mintStepUp().then(function (token) {
      if (!token) {
        deleteBtn.disabled = false;
        setStatus('Could not verify your session for deletion. Sign in again and retry.', true);
        return null;
      }
      setStatus('Deleting…');
      return fetch('/api/account/delete', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ confirm: 'DELETE', email: email, step_up_token: token })
      });
    })
      .then(function (r) {
        if (!r) return null; /* step-up mint failed; already reported */
        return r.json().then(function (j) { return { ok: r.ok, j: j }; });
      })
      .then(function (res) {
        if (!res) return;
        if (res.ok && res.j && res.j.ok) {
          var d = res.j.deleted || {};
          setStatus(
            'Account deleted. Removed — account: ' + (d.account || 0) +
            ', progress: ' + (d.progress || 0) +
            ', synced stores: ' + (d.sync_stores || 0) +
            ', goals: ' + (d.goals || 0) +
            ', certificates: ' + (d.certificates || 0) +
            ', sessions: ' + (d.sessions || 0) +
            '. Orders anonymized: ' + (res.j.orders_anonymized || 0) +
            '. Taking you home…'
          );
          setTimeout(function () { window.location.href = '/'; }, 4000);
        } else {
          deleteBtn.disabled = false;
          setStatus(
            'Deletion failed: ' + ((res.j && res.j.error) || 'unknown error') +
            ((res.j && res.j.error) === 'step_up_required'
              ? '. Identity re-verification failed — sign in again and retry.'
              : '. The email must match your signed-in account.'),
            true
          );
        }
      })
      .catch(function () {
        deleteBtn.disabled = false;
        setStatus('Deletion failed: network error.', true);
      });
  });
})();
