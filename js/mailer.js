/* MABANI PMCS 2.54.0 – a ready email with its attachment. Computer: an .eml file that opens in Outlook as a new message. Phone: the share sheet (Outlook or Mail) with the file attached. */
(function () {
  const esc = s => String(s ?? '').replace(/[&<>"]/g, c => '&#' + c.charCodeAt(0) + ';'), u64 = s => btoa(unescape(encodeURIComponent(s))).replace(/.{76}/g, '$&\r\n'), enc = s => /^[\x20-\x7e]*$/.test(s) ? s : '=?UTF-8?B?' + btoa(unescape(encodeURIComponent(s))) + '?=', safe = s => String(s).replace(/[^\w .()-]+/g, ' ').replace(/\s+/g, ' ').trim();
  const b64 = async bytes => { const s = await new Promise((r, j) => { const f = new FileReader(); f.onload = () => r(String(f.result).split(',')[1] || ''); f.onerror = j; f.readAsDataURL(new Blob([bytes])); }); return s.replace(/.{76}/g, '$&\r\n'); };
  const html = o => `<html><body style="font-family:${o.font || "Calibri,Arial,sans-serif"};font-size:${o.size || "11pt"}">${esc(o.body).replace(/\n/g, '<br>').replace(/\[\[(.+?)\|(https:.+?)\]\]/g, (m, a, u) => `<a href="${u}">${a}</a>`)}${o.sig ? '<br><img src="cid:pmcs-sig" alt="" style="max-width:624px">' : ''}</body></html>`;
  // o: { to: [], cc: [], subject, body (links as [[text|https://…]]), sig: data URL, file: { name, bytes } }
  async function eml(o) {
    const bd = '----=_PMCS_' + Math.random().toString(36).slice(2), b2 = bd + '_r', g = /^data:image\/(png|jpeg);base64,/.exec(o.sig || ''), h = html({ ...o, sig: !!g }), P = ['Content-Type: text/html; charset="utf-8"', 'Content-Transfer-Encoding: base64', '', u64(h), ''], L = [];
    L.push('To: ' + o.to.join(', ')); if (o.cc && o.cc.length) L.push('Cc: ' + o.cc.join(', ')); L.push('Subject: ' + enc(o.subject), 'X-Unsent: 1', 'MIME-Version: 1.0', `Content-Type: multipart/mixed; boundary="${bd}"`, '', '--' + bd);
    if (g) { const e = g[1] === 'png' ? 'png' : 'jpg'; L.push(`Content-Type: multipart/related; boundary="${b2}"`, '', '--' + b2, ...P, '--' + b2, `Content-Type: image/${g[1]}; name="signature.${e}"`, 'Content-Transfer-Encoding: base64', 'Content-ID: <pmcs-sig>', `Content-Disposition: inline; filename="signature.${e}"`, '', o.sig.slice(g[0].length).replace(/.{76}/g, '$&\r\n'), '', `--${b2}--`, ''); } else L.push(...P);
    if (o.file) { const n = safe(o.file.name); L.push('--' + bd, `Content-Type: application/pdf; name="${n}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${n}"`, '', await b64(o.file.bytes), ''); } L.push(`--${bd}--`, ''); return new Blob([L.join('\r\n')], { type: 'message/rfc822' });
  }
  const phone = () => /Android|iPhone|iPad|iPod/i.test(navigator.userAgent) || (/Mac/.test(navigator.platform) && navigator.maxTouchPoints > 1), plain = s => s.replace(/\[\[(.+?)\|(https:.+?)\]\]/g, '$1: $2');
  const save = (blob, name) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); };
  // returns 'shared', 'file' or 'cancel'
  async function open(o) {
    if (phone() && navigator.canShare && o.file) { const f = new File([o.file.bytes], safe(o.file.name), { type: 'application/pdf' }); if (navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f], title: o.subject, text: plain(o.body) }); return 'shared'; } catch (e) { if (e && e.name === 'AbortError') return 'cancel'; } } }
    save(await eml(o), safe(o.subject).slice(0, 110).trim() + '.eml'); return 'file';
  }
  window.Mailer = { eml, open, phone, safe, save, plain };
})();
