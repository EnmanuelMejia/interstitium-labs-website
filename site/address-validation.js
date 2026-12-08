/* RESTORED 2026-10-30 (crypto rail rebuild, sourced coin set): copied back
 * from .work/archive-20261022/ into docs/ so the four-part bundle recipe
 * carries validateAddress again (used as an advisory format record by
 * handleTxSubmit in payment-routes.js). This file is a FORMAT library
 * only — it holds no receiving addresses and enables no coin; the
 * CHAIN_VALIDATORS entries for unsourced chains validate the format of
 * a buyer-reported sender address and nothing else.
 *
 * Address validation — JS twin of payments/address-validation.py (reference).
 * SWIFT Payment Pre-validation analog + ISO 20022 utilities: validate
 * BEFORE execution, reject malformed input at the door.
 *
 * Pragmatic subset (2026-10-11): IBAN (ISO 13616, mod-97 + per-country
 * length), BIC (ISO 9362 format), BTC base58check via crypto.subtle,
 * strict format validation for the other chains in the owner's coin set.
 * Full Keccak-256 port (EIP-55 checksum, XMR) is a residual — EVM/XMR
 * get format-only checks here.
 *
 * Bundle: concatenated into the worker scope (no imports/exports).
 * Keep in sync with payments/address-validation.py.
 */

var IBAN_LENGTHS = { DE: 22, GB: 22, FR: 27, ES: 24, IT: 27, NL: 18, CH: 21, US: 0, DO: 28, PR: 28 };

function validateIban(s) {
  s = String(s || "").replace(/\s+/g, "").toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(s)) return [false, "IBAN format"];
  var cc = s.slice(0, 2);
  if (IBAN_LENGTHS[cc] && s.length !== IBAN_LENGTHS[cc]) return [false, "IBAN length for " + cc + " (want " + IBAN_LENGTHS[cc] + ")"];
  var rearr = s.slice(4) + s.slice(0, 4);
  var digits = "";
  for (var i = 0; i < rearr.length; i++) {
    var c = rearr[i];
    digits += /[A-Z]/.test(c) ? String(c.charCodeAt(0) - 55) : c;
  }
  var rem = 0;
  for (var j = 0; j < digits.length; j += 9) {
    rem = parseInt(String(rem) + digits.slice(j, j + 9), 10) % 97;
  }
  return [rem === 1, "mod-97 checksum"];
}

function validateBic(s) {
  s = String(s || "").trim().toUpperCase();
  return [/^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(s), "BIC format (ISO 9362)"];
}

var B58_ALPHABET = "123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz";

function b58Decode(s) {
  var bytes = [0];
  for (var i = 0; i < s.length; i++) {
    var v = B58_ALPHABET.indexOf(s[i]);
    if (v < 0) return null;
    var carry = v;
    for (var j = 0; j < bytes.length; j++) {
      carry += bytes[j] * 58;
      bytes[j] = carry & 255;
      carry >>= 8;
    }
    while (carry > 0) { bytes.push(carry & 255); carry >>= 8; }
  }
  var zeros = 0;
  while (zeros < s.length && s[zeros] === "1") zeros++;
  var out = [];
  for (var k = 0; k < zeros; k++) out.push(0);
  for (var m = bytes.length - 1; m >= 0; m--) out.push(bytes[m]);
  return new Uint8Array(out);
}

async function sha256d(data) {
  var h1 = await crypto.subtle.digest("SHA-256", data);
  return await crypto.subtle.digest("SHA-256", h1);
}

async function vBtc(addr) {
  /* P2PKH (1...), P2SH (3...): base58check. Bech32 (bc1...) format-only. */
  if (/^bc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{11,71}$/.test(addr)) return [true, "bech32 format"];
  if (!/^[13][1-9A-HJ-NP-Za-km-z]{25,34}$/.test(addr)) return [false, "BTC format"];
  var raw = b58Decode(addr);
  if (!raw || raw.length < 5) return [false, "base58 decode"];
  var body = raw.slice(0, -4), chk = raw.slice(-4);
  var h = new Uint8Array(await sha256d(body));
  for (var i = 0; i < 4; i++) if (h[i] !== chk[i]) return [false, "base58check checksum"];
  return [true, "base58check"];
}

function vFormatOnly(chain, re, label) {
  return function (addr) {
    return [re.test(addr), label || (chain + " format")];
  };
}

/* Format-only validators for the rest of the owner's coin set.
   (Full checksum: XRP/XLM/ADA/ALGO use their own base32/CRC schemes;
   EVM EIP-55 and XMR need Keccak-256 — residual.) */
var CHAIN_VALIDATORS = {
  BTC: function (a) { return vBtc(a); },
  XRP: vFormatOnly("XRP", /^r[1-9A-HJ-NP-Za-km-z]{24,34}$/),
  XLM: vFormatOnly("XLM", /^G[A-Z2-7]{55}$/),
  ETH: vFormatOnly("ETH", /^0x[0-9a-fA-F]{40}$/, "EVM format (EIP-55 checksum: residual)"),
  XDC: vFormatOnly("XDC", /^xdc[0-9a-fA-F]{40}$/),
  ADA: vFormatOnly("ADA", /^(addr1[0-9a-z]{50,120}|DdzFF[A-Za-z0-9]{90,110})$/),
  ALGO: vFormatOnly("ALGO", /^[A-Z2-7]{58}$/),
  HBAR: vFormatOnly("HBAR", /^\d+\.\d+\.\d+$/),
  IOTA: vFormatOnly("IOTA", /^(iota1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{59}|[A-Z9]{81,90})$/),
  XMR: vFormatOnly("XMR", /^[48][1-9A-HJ-NP-Za-km-z]{94}$/, "XMR format (Keccak checksum: residual)"),
  QNT: vFormatOnly("QNT", /^0x[0-9a-fA-F]{40}$/, "EVM format (EIP-55 checksum: residual)"),
};

async function validateAddress(chain, addr) {
  var fn = CHAIN_VALIDATORS[String(chain || "").toUpperCase()];
  if (!fn) return [false, "unknown chain " + chain];
  if (!addr || !String(addr).trim()) return [false, "empty address"];
  try {
    return await fn(String(addr).trim());
  } catch (e) {
    return [false, "validator error: " + (e && e.message)];
  }
}
