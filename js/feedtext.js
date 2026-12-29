/* 2.50.3 – wording of the alerts: what happened, to which item, with what result. The same code runs in the app (Activity) and in the server function push-send (phone).
   lines(row, ar) -> [text]; plain text, the caller escapes it. row.items = events written by the database (feed_trg). */
(function (root) {
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = d => { if (!d) return ''; const [y, m, x] = String(d).slice(0, 10).split('-'); return MON[+m - 1] ? `${x}\u2011${MON[+m - 1]}\u2011${y.slice(2)}` : String(d); };
  const L = (a, e, r) => a ? r : e;
  // log name -> [English, Arabic, Arabic is feminine]
  const LOG = { 'Material Submittal Log': ['Material', 'المادة', 1], 'Shop Drawing Log': ['Shop drawing', 'المخطط التنفيذي', 0], 'Document Submittal Log': ['Document', 'المستند', 0], 'Method Statement Log': ['Method statement', 'بيان طريقة العمل', 0], 'PQ Log': ['Pre-qualification (PQ)', 'التأهيل المسبق (PQ)', 0],
    'Samples & Mock-ups Log': ['Sample / mock-up', 'العينة', 1], 'WIR Log': ['Work inspection (WIR)', 'فحص الأعمال (WIR)', 0], 'MIR Log': ['Material inspection (MIR)', 'فحص المواد (MIR)', 0] };
  const ST = { A: ['Approved (A)', 'معتمد (A)'], B: ['Approved as noted (B)', 'معتمد مع ملاحظات (B)'], C: ['Revise and resubmit (C)', 'تعديل وإعادة تقديم (C)'], D: ['Rejected (D)', 'مرفوض (D)'], UR: ['Under review', 'قيد المراجعة'], NS: ['Not submitted', 'لم يُقدَّم'], NR: ['Not required', 'غير مطلوب'] };
  const st = (c, ar) => ST[c] ? ST[c][ar ? 1 : 0] : String(c || '');
  const AST = { 'Not Started': 'لم يبدأ', 'In Progress': 'قيد التنفيذ', 'Submitted': 'تم التقديم', 'Under Review': 'قيد المراجعة', 'Approved': 'معتمد', 'Rejected': 'مرفوض', 'Resubmit': 'إعادة تقديم' };
  const STG = { drawings: ['drawings', 'المخططات'], stage: ['stage inspection', 'الفحص المرحلي'], final: ['final inspection', 'الفحص النهائي'] };
  const CH = { number: 'الرقم', date: 'التاريخ', supplier: 'المورد', items: 'البنود', quantities: 'الكميات', details: 'التفاصيل', file: 'الملف', LPO: 'أمر الشراء' };
  function text(x, ar) {
    const v = s => ar ? `\u2068${s ?? ''}\u2069` : String(s ?? ''), d = s => v(day(s)), i = (c, s) => c ? s : '', J = a => a.filter(Boolean).join(', ');
    const ref = r => { r = String(r || ''); const m = /[A-Z]{2,4}-\d{2,4}$/.exec(r); return m ? m[0] : r; };
    const mats = (l, n) => { l = Array.isArray(l) ? l : []; return l.slice(0, 3).map(v).join(ar ? '؛ ' : '; ') + i(l.length > 3, L(ar, ` +${l.length - 3} more`, ` و${l.length - 3} بنود أخرى`)); };
    const ag = ty => ty === 'supplier' ? L(ar, 'supply agreement', 'اتفاقية التوريد') : L(ar, 'subcontract', 'عقد الباطن'), pt = ty => ty === 'supplier' ? L(ar, 'supplier', 'مورد') : L(ar, 'subcontractor', 'مقاول باطن');
    const M = i(x.m && x.m.length && Array.isArray(x.m), ': ' + mats(x.m)), fr = i(x.from, L(ar, `. Moved from ${v(x.from)}`, `. نُقلت من ${v(x.from)}`)), num = q => String(+(+q).toFixed(2)), qty = i(x.q != null, ` ${v(`${num(x.q)}${x.u ? ' ' + x.u : ''}`)}`);
    const chg = i(x.c && x.c.length, ` (${(x.c || []).map(c => ar ? CH[c] || c : c).join(', ')})`);
    switch (x.a) {
      case 'daily': return L(ar, `Daily entry for ${d(x.d)}: ${x.men} workers, ${x.eq} equipment`, `الإدخال اليومي ليوم ${d(x.d)}: ${x.men} عامل، ${x.eq} معدة`);
      case 'progress': return L(ar, `Progress ${num(x.pct || 0)}%: ${x.m || x.id}`, `الإنجاز ${v(num(x.pct || 0) + '%')}: ${v(x.m || x.id)}`) + i(x.rem, ` – ${v(x.rem)}`);
      case 'returned': return L(ar, `Progress entry returned to ${x.to}: ${x.m || x.id}`, `أُعيد إدخال الإنجاز إلى ${v(x.to)}: ${v(x.m || x.id)}`) + i(x.why, ` – ${v(x.why)}`);
      case 'approved': return L(ar, `P6 update ${x.no} approved (cut-off ${day(x.d)})`, `اعتُمد تحديث P6 ${v(x.no)} (تاريخ القطع ${d(x.d)})`);
      case 'log': { const T = LOG[x.log] || [String(x.log || '').replace(/ Log$/, ''), v(x.log), 0], f = T[2], nm = v(`${x.m}${i(x.rev != null, ` Rev.0${x.rev}`)}${i(x.ref, ` (${ref(x.ref)})`)}`);
        if (x.t === 'appr') return L(ar, `${T[0]} ${x.code === 'A' ? 'approved (A)' : 'approved as noted (B)'}: ${nm}`, `${T[1]}: ${st(x.code, 1)} – ${nm}`) + i(x.lpo, L(ar, '. Ready for LPO', '. جاهز لأمر الشراء'));
        if (x.t === 'ret') return L(ar, `${T[0]} ${x.code === 'D' ? 'rejected (D)' : x.log === 'MIR Log' ? 'rejected (C)' : 'returned, revise and resubmit (C)'}: ${nm}`, `${T[1]}: ${x.log === 'MIR Log' && x.code === 'C' ? 'مرفوض (C)' : st(x.code, 1)} – ${nm}`);
        if (x.t === 'sub') return L(ar, `${T[0]} submitted to the consultant: ${nm}`, `${T[1]}: ${f ? 'قُدّمت' : 'قُدّم'} إلى الاستشاري – ${nm}`);
        if (x.t === 'added') return L(ar, `${T[0]} added to the log: ${nm}`, `${T[1]}: ${f ? 'أُضيفت' : 'أُضيف'} إلى السجل – ${nm}`) + i(x.st && x.st !== 'NS', `, ${st(x.st, ar)}`);
        if (x.t === 'removed') return L(ar, `${T[0]} removed from the log: ${nm}`, `${T[1]}: ${f ? 'حُذفت' : 'حُذف'} من السجل – ${nm}`);
        if (x.t === 'ref') return L(ar, `${T[0]} reference changed: ${nm}, was ${x.ref0}`, `${T[1]}: تغيّر الرقم المرجعي – ${nm}، كان ${v(x.ref0)}`);
        return L(ar, `${T[0]} status changed: ${nm}, `, `${T[1]}: تغيّرت الحالة – ${nm}، `) + `${i(x.from, st(x.from, ar) + ' → ')}${st(x.to || x.code, ar)}`; }
      case 'logpo': return L(ar, `Procurement log, LPO ${day(x.d)}: ${x.m}`, `سجل المشتريات، أمر شراء ${d(x.d)}: ${v(x.m)}`) + i(x.sup, ` – ${v(x.sup)}`);
      case 'logdel': return L(ar, `Procurement log, delivered ${day(x.d)}: ${x.m}`, `سجل المشتريات، تم التسليم ${d(x.d)}: ${v(x.m)}`) + i(x.sup, ` – ${v(x.sup)}`);
      case 'log0': return L(ar, `Submittal log of ${day(x.d)} uploaded${x.first ? '' : ', no change in status'}`, `رُفع سجل التقديمات بتاريخ ${d(x.d)}${x.first ? '' : '، بدون تغيير في الحالات'}`);
      case 'logundo': return L(ar, `Submittal log of ${day(x.d)} removed, back to the previous one`, `أُزيل سجل التقديمات بتاريخ ${d(x.d)} والعودة إلى السابق`);
      case 'lpo': return L(ar, `New LPO ${v(x.no)}${i(x.sup, ', ' + x.sup)}${M}`, `أمر شراء جديد ${v(x.no)}${i(x.sup, '، ' + v(x.sup))}${M}`) + i(x.q, ` (${v(x.q)})`);
      case 'cardplan': return L(ar, `Planned ${pt(x.ty)} added: ${x.sup || ''}${i(M, ' –' + M.slice(1))}`, `أُضيف ${pt(x.ty)} مخطط: ${v(x.sup)}${i(M, ' –' + M.slice(1))}`) + fr;
      case 'cardact': return L(ar, `Active ${pt(x.ty)} added: ${x.sup || ''}${i(M, ' –' + M.slice(1))}`, `أُضيف ${pt(x.ty)} نشط: ${v(x.sup)}${i(M, ' –' + M.slice(1))}`) + fr;
      case 'cardnow': return L(ar, `${x.sup || ''} is now an active ${pt(x.ty)}`, `${v(x.sup)}: ${x.ty === 'supplier' ? 'أصبح موردًا نشطًا' : 'أصبح مقاول باطن نشطًا'}`);
      case 'agr': return L(ar, `Signed ${ag(x.ty)} uploaded: ${x.sup || ''} (${v(x.no)})${i(x.n > 3, `, ${x.n} items`)}${i(x.n <= 3 && M, ' –' + M.slice(1))}`, `${x.ty === 'supplier' ? 'رُفعت اتفاقية التوريد الموقعة' : 'رُفع عقد الباطن الموقع'}: ${v(x.sup)} (${v(x.no)})${i(x.n > 3, `، ${x.n} بنداً`)}${i(x.n <= 3 && M, ' –' + M.slice(1))}`) + fr;
      case 'move': return x.to ? x.from ? L(ar, `${x.m} moved from ${x.from} to ${x.to}`, `${v(x.m)}: نُقل من ${v(x.from)} إلى ${v(x.to)}`) : L(ar, `${x.m} placed under ${x.to}`, `${v(x.m)}: وُضع ضمن ${v(x.to)}`) : L(ar, `${x.m} taken off ${x.from || 'its card'}`, `${v(x.m)}: أُزيل من ${v(x.from)}`);
      case 'edit': return x.ty === 'lpo' ? L(ar, `LPO ${v(x.no)}${i(x.sup, ', ' + x.sup)} corrected${chg}`, `صُحّح أمر الشراء ${v(x.no)}${i(x.sup, '، ' + v(x.sup))}${chg}`) + i(x.no0, L(ar, `. Number was ${x.no0}`, `. كان الرقم ${v(x.no0)}`)) + i(x.d0, L(ar, `. Date was ${day(x.d0)}`, `. كان التاريخ ${d(x.d0)}`)) : L(ar, `Card of ${x.sup || ''} changed${chg}`, `عُدّلت بطاقة ${v(x.sup)}${chg}`) + i(x.sup0, L(ar, `. Name was ${x.sup0}`, `. كان الاسم ${v(x.sup0)}`));
      case 'del': return x.ty === 'lpo' ? L(ar, `LPO ${v(x.no)}${i(x.sup, ', ' + x.sup)} deleted`, `حُذف أمر الشراء ${v(x.no)}${i(x.sup, '، ' + v(x.sup))}`) : L(ar, `Card of ${x.sup || ''} deleted (${x.pl ? 'planned' : ag(x.ty) + ' ' + v(x.no)})`, `حُذفت بطاقة ${v(x.sup)}`);
      case 'itemnew': return L(ar, `New item in the procurement list: ${x.m}${i(x.disc, ` (${x.disc})`)}`, `بند جديد في قائمة المشتريات: ${v(x.m)}`);
      case 'itemdel': return L(ar, `Item deleted from the procurement list: ${x.m}`, `حُذف بند من قائمة المشتريات: ${v(x.m)}`);
      case 'subpo': return L(ar, `Ordered ${day(x.d)}: ${x.m}`, `تم الطلب ${d(x.d)}: ${v(x.m)}`) + i(x.sup, L(ar, `, by ${x.sup}`, `، بواسطة ${v(x.sup)}`));
      case 'subexp': return L(ar, `Delivery expected ${day(x.d)}: ${x.m}`, `التسليم متوقع ${d(x.d)}: ${v(x.m)}`) + i(x.sup, `, ${v(x.sup)}`);
      case 'subdel': return L(ar, `Delivered ${day(x.d)}: ${x.m}`, `تم التسليم ${d(x.d)}: ${v(x.m)}`) + i(x.sup, `, ${v(x.sup)}`);
      case 'dn': return L(ar, `Delivery received ${day(x.d)}: ${x.m || (x.only ? 'record only' : 'item not chosen')}${qty}${i(x.sup, ', ' + x.sup)}`, `تسليم بتاريخ ${d(x.d)}: ${v(x.m || '')}${qty}${i(x.sup, '، ' + v(x.sup))}`) + i(x.no, ` (${v('DN ' + String(x.no).replace(/^\s*DN\s*/i, ''))})`);
      case 'dnedit': return L(ar, `Delivery note ${v(x.no)} corrected${chg}: ${x.m || ''}`, `صُحّح إذن التسليم ${v(x.no)}${chg}: ${v(x.m)}`);
      case 'dndel': return L(ar, `Delivery note ${v(x.no)} deleted: ${x.m || ''}`, `حُذف إذن التسليم ${v(x.no)}: ${v(x.m)}`);
      case 'pay': { const w = { submitted: ['submitted', 'قُدّمت'], certified: ['certified', 'اعتُمدت'], paid: ['received', 'استُلمت'] }[x.s] || [x.s, x.s], a = /^adv/i.test(x.m || ''); return L(ar, `${a ? 'Advance payment' : 'Payment application ' + x.m} ${w[0]} ${day(x.d)}`, `${a ? 'الدفعة المقدمة' : 'المطالبة المالية ' + v(x.m)}: ${w[1]} ${d(x.d)}`); }
      case 'vo': return L(ar, `Variation ${x.no || ''} ${x.new ? 'added' : 'updated'}: ${x.m || ''}${i(x.st, ` – ${x.st}`)}`, `الأمر التغييري ${v(x.no)}: ${v(x.m)}${i(x.st, ` – ${v(x.st)}`)}`);
      case 'finance': return L(ar, `Finance update as of ${day(x.d)}, no new payment or variation`, `التحديث المالي حتى ${d(x.d)}، بدون دفعات أو أوامر تغيير جديدة`);
      case 'hse': return L(ar, `Weekly HSE report ${x.no} issued (cut-off ${day(x.d)})`, `صدر تقرير السلامة الأسبوعي ${v(x.no)} (تاريخ القطع ${d(x.d)})`);
      case 'dsr': return L(ar, `Daily site report ${x.no} issued for ${day(x.d)}`, `صدر التقرير اليومي ${v(x.no)} ليوم ${d(x.d)}`);
      case 'dsrback': return L(ar, `Daily site report ${x.no} (${day(x.d)}) returned by the consultant: ${x.why}`, `أعاد الاستشاري التقرير اليومي ${v(x.no)} (${d(x.d)}): ${v(x.why)}`);
      case 'subdl': return x.who ? L(ar, `${x.who} downloaded: ${x.m} (${ref(x.ref)}${i(x.rev, ` Rev.0${x.rev}`)})`, `${v(x.who)}: تم تنزيل ${v(x.m)} (${v(ref(x.ref) + i(x.rev, ` Rev.0${x.rev}`))})`) : L(ar, `Submittal documents downloaded: ${x.m} (${ref(x.ref)}${i(x.rev, ` Rev.0${x.rev}`)})`, `تم تنزيل مستندات التقديم: ${v(x.m)} (${v(ref(x.ref) + i(x.rev, ` Rev.0${x.rev}`))})`);
      case 'subdue': return L(ar, `Revised submittal is late: ${x.m} (${ref(x.ref)} Rev.0${x.rev}), needed by ${day(x.d)}`, `تأخّر التقديم المعدّل: ${v(x.m)} (${v(ref(x.ref) + ' Rev.0' + x.rev)})، مطلوب في ${d(x.d)}`);
      case 'dsrsigned': return L(ar, `Daily site report ${x.no} signed by the consultant (${day(x.d)})`, `وقّع الاستشاري التقرير اليومي ${v(x.no)} (${d(x.d)})`);
      case 'report': case 'report2': return L(ar, `${x.ty || 'Weekly'} report ${x.no} issued${x.a === 'report2' ? ' again' : ''} (cut-off ${day(x.d)})`, `${x.a === 'report2' ? 'أُعيد إصدار' : 'صدر'} التقرير ${x.ty === 'Monthly' ? 'الشهري' : 'الأسبوعي'} ${v(x.no)} (تاريخ القطع ${d(x.d)})`);
      case 'issue': return L(ar, `Key issue raised: ${x.m}`, `مسألة رئيسية جديدة: ${v(x.m)}`);
      case 'issueok': return L(ar, `Key issue opened for the report: ${x.m}`, `فُتحت مسألة رئيسية للتقرير: ${v(x.m)}`);
      case 'issuex': return L(ar, `Key issue closed: ${x.m}`, `أُغلقت مسألة رئيسية: ${v(x.m)}`);
      case 'aut': { const S = STG[x.s] || [x.s, x.s], w = String(x.st || ''), nm = v(J([x.m]) || x.ref), dt = J([i(x.sub, L(ar, `submitted ${day(x.sub)}`, `التقديم ${d(x.sub)}`)), i(x.app, L(ar, `approved ${day(x.app)}`, `الاعتماد ${d(x.app)}`))]);
        const only = !ar && dt && new RegExp('^' + w + '$', 'i').test(x.app ? 'approved' : 'submitted'); return L(ar, `Authority, ${nm} – ${S[0]}: ${only ? dt : w + i(dt, ` (${dt})`)}`, `الجهات الرسمية، ${nm} – ${S[1]}: ${AST[w] || v(w)}${i(dt, ` (${dt})`)}`) + i(x.au, `. ${v(x.au)}`); }
      case 'autrem': return L(ar, x.st ? `Authority, ${x.m}: remarks: ${x.st}` : `Authority, ${x.m}: remarks removed`, x.st ? `الجهات الرسمية، ${v(x.m)}: ملاحظات: ${v(x.st)}` : `الجهات الرسمية، ${v(x.m)}: حُذفت الملاحظات`);
      case 'autval': return L(ar, `Authority, ${x.m}: valid until ${x.st}`, `الجهات الرسمية، ${v(x.m)}: صالح حتى ${v(x.st)}`);
      case 'autnew': return L(ar, `Authority item added: ${x.m} (${x.ref})`, `أُضيف بند في الجهات الرسمية: ${v(x.m)} (${v(x.ref)})`);
      case 'aut0': return L(ar, 'Authority Matrix saved, no change in dates or status', 'حُفظت مصفوفة الجهات الرسمية بدون تغيير في التواريخ أو الحالات');
      case 'letter': case 'letterdel': case 'letteredit': { const inn = x.dir === 'in', verb = { letter: '', letterdel: L(ar, ' (deleted)', ' (حُذف)'), letteredit: L(ar, ' (corrected)', ' (صُحّح)') }[x.a];
        return L(ar, `Letter ${inn ? 'received' : 'sent'}${x.d ? ' ' + day(x.d) : ''}${verb}: ${x.m || ''} (${v(x.no)})${i(x.party, `, ${inn ? 'from' : 'to'} ${x.party}`)}`, `خطاب ${inn ? 'وارد' : 'صادر'}${x.d ? ' ' + d(x.d) : ''}${verb}: ${v(x.m)} (${v(x.no)})${i(x.party, `، ${inn ? 'من' : 'إلى'} ${v(x.party)}`)}`) + i(x.ans, L(ar, `. Answers ${x.ans}`, `. رد على ${v(x.ans)}`)) + i(x.need, L(ar, `. Reply needed${i(x.due, ' by ' + day(x.due))}`, `. يحتاج إلى رد${i(x.due, ' قبل ' + d(x.due))}`)); }
      case 'delay': return L(ar, `Delay event opened: ${x.m}`, `فُتح حدث تأخير: ${v(x.m)}`);
      case 'delayst': { const w = { open: ['open', 'مفتوح'], notice: ['notice sent', 'أُرسل الإشعار'], claimed: ['claim submitted', 'قُدّمت المطالبة'], closed: ['closed', 'مغلق'] }[x.st] || [x.st, x.st]; return L(ar, `Delay event, ${w[0]}: ${x.m}`, `حدث تأخير، ${w[1]}: ${v(x.m)}`); }
      case 'risk': return L(ar, `New risk: ${x.m}`, `خطر جديد: ${v(x.m)}`);
      case 'riskx': return L(ar, `Risk closed: ${x.m}`, `أُغلق الخطر: ${v(x.m)}`);
      case 'riske': return L(ar, `Risk changed: ${x.m}`, `عُدّل الخطر: ${v(x.m)}`);
      case 'reg': { const n = { authority: ['Authority Matrix', 'مصفوفة الجهات الرسمية'], pcps: ['PC and PS items log', 'سجل بنود PC و PS'], equipment_plan: ['Equipment plan', 'خطة المعدات'], risks: ['Risk register', 'سجل المخاطر'] }[x.ty] || [x.ty, x.ty]; return L(ar, `${n[0]} uploaded`, `رُفع: ${n[1]}`); }
    }
    return String(x.m || x.no || x.a || '');
  }
  function lines(row, ar) {
    const I = row.items || [];
    if (row.kind === 'photos' && I.length) { const n = I.reduce((s, x) => s + (+x.n || 0), 0), w = I.map(x => `${x.area || L(ar, 'no area', 'بدون منطقة')}${I.length > 1 ? ' ' + x.n : ''}`).join(', '); return [L(ar, `${n} site photo${n > 1 ? 's' : ''}: ${w}`, `${n} صور للموقع: \u2068${w}\u2069`)]; }
    return I.map(x => text(x, ar));
  }
  // phone: at most 4 lines
  function body(row, ar) { const l = lines(row, ar), k = l.length > 4 ? 3 : l.length; return l.slice(0, k).map(s => (l.length > 1 ? '• ' : '') + (s.length > 170 ? s.slice(0, 168) + '…' : s)).join('\n') + (l.length > k ? '\n' + L(ar, `+ ${l.length - k} more in the app`, `+ ${l.length - k} أخرى في التطبيق`) : ''); }
  const api = { lines, body, text }; root.FeedText = api; if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
