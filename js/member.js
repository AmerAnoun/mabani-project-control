/* MABANI PMCS 2.57.0 – on the consultant's pages: is this browser signed in to PMCS (a MABANI user)? Then his own downloads raise no alert. Gives the access token, or ''. */
window.MBN = async () => {
  try {
    const C = window.PC_CONFIG, ref = new URL(C.url).hostname.split('.')[0], s = JSON.parse(localStorage.getItem(`sb-${ref}-auth-token`) || 'null'); if (!s || !s.access_token) return ''; if (s.expires_at * 1000 > Date.now() + 30000) return s.access_token;
    if (!window.supabase) await new Promise((a, b) => { const e = document.createElement('script'); e.src = 'js/vendor/supabase.js'; e.onload = a; e.onerror = b; document.head.append(e); });
    const c = window.supabase.createClient(C.url, C.key, { auth: { persistSession: true, autoRefreshToken: false, detectSessionInUrl: false } }), r = await Promise.race([c.auth.getSession(), new Promise(z => setTimeout(z, 6000))]); return r?.data?.session?.access_token || '';
  } catch (e) { return ''; }
};
