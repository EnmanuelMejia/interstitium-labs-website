/**
 * Interstitium Labs — purchase completion signal (first-party analytics).
 *
 * Loaded only by /enroll/success.html. Every payment return lands on
 * success.html?order=<id> (payment-routes.js: the Stripe return handler
 * and the NOWPayments success_url both redirect there), while the
 * waitlist flow redirects to the bare /enroll/success.html with no query
 * string. The ?order= parameter is therefore the purchase marker: fire
 * purchase_complete only when it is present (the return-URL guard), and
 * only once per order per browser session so a refresh of the success
 * page does not double-count.
 */
(function () {
  "use strict";
  try {
    var order = new URLSearchParams(window.location.search).get("order");
    if (!order) return;
    var key = "il.purchase.fired." + order;
    try {
      if (window.sessionStorage.getItem(key)) return;
    } catch (e) {}
    if (window.ILAnalytics && typeof window.ILAnalytics.track === "function") {
      window.ILAnalytics.track("purchase_complete", { order: order });
      try {
        window.sessionStorage.setItem(key, "1");
      } catch (e) {}
    }
  } catch (e) {}
})();
