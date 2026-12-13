/* English / Arabic. Text is written in English in the code; Arabic is looked up here. */
(function () {
  const AR = {
    // general
    'Projects Monitoring and Control System': 'نظام المتابعة والتحكم بالمشاريع',
    'Rapid Building General Contracting (Mabani) L.L.C.': 'المباني السريعة للمقاولات العامة',
    'Loading…': 'جارٍ التحميل…', 'Save': 'حفظ', 'Cancel': 'إلغاء', 'Close': 'إغلاق', 'Back': 'رجوع', 'Next stage': 'المرحلة القادمة',
    'Saved': 'تم الحفظ', 'All': 'الكل', 'Yes': 'نعم', 'No': 'لا', 'Copy': 'نسخ', 'Copied': 'تم النسخ', 'Edit': 'تعديل', 'Done': 'تم',
    // sign in
    'Sign in': 'تسجيل الدخول', 'Email': 'البريد الإلكتروني', 'Password': 'كلمة المرور', 'Work email': 'البريد الإلكتروني للعمل',
    'Forgot your password? Contact the administrator.': 'نسيت كلمة المرور؟ تواصل مع مسؤول النظام.',
    'Forgot password': 'نسيت كلمة المرور', 'Password reset email sent': 'تم إرسال رابط إعادة تعيين كلمة المرور',
    'Accounts are created by the administrator.': 'يتم إنشاء الحسابات من قبل مسؤول النظام.',
    'Set your password': 'تعيين كلمة المرور', 'New password': 'كلمة المرور الجديدة', 'Confirm password': 'تأكيد كلمة المرور',
    'At least 8 characters.': '٨ أحرف على الأقل.', 'Passwords do not match.': 'كلمتا المرور غير متطابقتين.',
    'Please choose your own password to continue.': 'يرجى اختيار كلمة مرور خاصة بك للمتابعة.', 'Password changed': 'تم تغيير كلمة المرور',
    'Demo – sign in as': 'نسخة تجريبية – الدخول باسم', 'Review version with P241 data. Nothing is saved to the live system.': 'نسخة للمراجعة ببيانات P241. لا يتم حفظ أي شيء في النظام الفعلي.',
    // nav
    'Home': 'الرئيسية', 'Progress': 'الإنجاز', 'Daily': 'اليومي', 'Photos': 'الصور', 'Account': 'حسابي',
    // home
    'Good morning': 'صباح الخير', 'Good afternoon': 'مساء الخير', 'Good evening': 'مساء الخير',
    'Daily manpower': 'العمالة اليومية', 'Construction progress': 'إنجاز الأعمال الإنشائية', 'Site photos': 'صور الموقع', 'Delivery notes': 'إشعارات التسليم',
    'Due today': 'مطلوب اليوم', '✓ Entered today': '✓ تم الإدخال اليوم', '{n} in progress': '{n} قيد التنفيذ', '{n} late': '{n} متأخر',
    'Upload today’s photos': 'ارفع صور اليوم', 'Submittal log': 'سجل الاعتمادات', 'PO dates': 'تواريخ أوامر الشراء', 'Payments': 'الدفعات',
    'Programme (P6)': 'البرنامج الزمني (P6)', 'Import XER': 'استيراد ملف XER', 'Users & permissions': 'المستخدمون والصلاحيات', 'Give access': 'منح الصلاحيات',
    'Review & approve': 'المراجعة والاعتماد', 'Dashboard & reports': 'لوحة المؤشرات والتقارير', 'Commercial': 'الشؤون التجارية', 'Dashboard': 'لوحة المؤشرات',
    'Your account is ready. The administrator will give you access to a project.': 'حسابك جاهز. سيمنحك مسؤول النظام صلاحية الدخول إلى مشروع.',
    // progress
    'This period': 'هذه الفترة', 'Late': 'متأخر', 'Complete': 'مكتمل', 'In progress': 'قيد التنفيذ', 'Not started': 'لم يبدأ',
    'All areas': 'كل المناطق', 'All levels': 'كل المستويات', 'All disciplines': 'كل التخصصات', 'Search activity name or ID': 'ابحث باسم النشاط أو رقمه',
    '{n} activities · data date {d}': '{n} نشاط · تاريخ البيانات {d}', 'No activities match these filters.': 'لا توجد أنشطة مطابقة.',
    'Plan': 'المخطط', 'Late start': 'تأخر في البدء', 'Late finish': 'تأخر في الإنهاء', 'Submitted – awaiting approval': 'مُرسل – بانتظار الاعتماد',
    'Plan start': 'بداية مخططة', 'Plan finish': 'نهاية مخططة', 'Duration': 'المدة', 'd': 'يوم',
    'A remark is required.': 'الملاحظة مطلوبة.', 'Actual start': 'البداية الفعلية', 'Actual finish': 'النهاية الفعلية',
    'Last value: {p}%. Converted to remaining duration in P6 (Duration % type).': 'القيمة السابقة: {p}%. تُحوّل إلى المدة المتبقية في P6 (نوع نسبة المدة).',
    'Remark / constraint': 'ملاحظة / معوّق', 'e.g. waiting for steel delivery, consultant inspection pending…': 'مثال: بانتظار توريد الحديد، بانتظار فحص الاستشاري…',
    'Submit for approval': 'إرسال للاعتماد', 'Submitted – the administrator will review it': 'تم الإرسال – ستتم المراجعة من قبل المخطط',
    'Enter the actual start date (progress above 0%).': 'أدخل تاريخ البداية الفعلية (الإنجاز أكبر من 0%).',
    'Enter the actual finish date (100%).': 'أدخل تاريخ النهاية الفعلية (100%).', 'Actual start cannot be in the future.': 'لا يمكن أن تكون البداية الفعلية في المستقبل.',
    'Actual finish cannot be in the future.': 'لا يمكن أن تكون النهاية الفعلية في المستقبل.', 'Actual finish is before actual start.': 'النهاية الفعلية قبل البداية الفعلية.',
    'Progress went down from {p}% – add a remark.': 'انخفض الإنجاز من {p}% – أضف ملاحظة.', 'This activity is late – add a remark (reason / constraint).': 'هذا النشاط متأخر – أضف ملاحظة (السبب / المعوّق).',
    'Progress has not moved since the last update – add a remark.': 'لم يتغير الإنجاز منذ آخر تحديث – أضف ملاحظة.',
    // daily
    'Daily manpower & equipment': 'العمالة والمعدات اليومية', 'Manpower': 'العمالة', 'Equipment': 'المعدات', 'Trade': 'المهنة', 'Mabani': 'مباني', 'Sub': 'مقاول باطن',
    'Total': 'الإجمالي', 'Qty': 'العدد', 'Save day': 'حفظ اليوم', 'Saved for {d}': 'تم الحفظ ليوم {d}', 'Friday – non-working day on the site calendar': 'الجمعة – يوم عطلة في تقويم الموقع',
    'Pre-filled from {d} – check and save': 'معبأ مسبقاً من {d} – راجع واحفظ', '{t} workers (Mabani {m} · Sub {s})': '{t} عامل (مباني {m} · باطن {s})',
    // photos
    'Area': 'المنطقة', 'Caption': 'الوصف', 'e.g. Pile caps formwork – Mosque': 'مثال: شدات القواعد – المسجد', 'Take or choose photos': 'التقط أو اختر صوراً',
    'Photos are resized before upload to save data': 'يتم تصغير الصور قبل الرفع لتوفير البيانات', 'Recent': 'الأحدث', '{n} photos': '{n} صورة', 'No photos yet.': 'لا توجد صور بعد.',
    '{n} photo(s) uploaded': 'تم رفع {n} صورة',
    // account
    'My details': 'بياناتي', 'Employee ID': 'الرقم الوظيفي', 'Name': 'الاسم', 'Designation': 'المسمى الوظيفي', 'Department': 'القسم',
    'My projects': 'مشاريعي', 'All projects': 'جميع المشاريع', 'Current': 'الحالي', 'Change password': 'تغيير كلمة المرور', 'Settings': 'الإعدادات',
    'Contact administrator': 'تواصل مع مسؤول النظام', 'Sign out': 'تسجيل الخروج', 'Install on this phone': 'التثبيت على الهاتف',
    'iPhone: open in Safari → Share → Add to Home Screen.': 'آيفون: افتح في Safari ← مشاركة ← إضافة إلى الشاشة الرئيسية.',
    'Android: open in Chrome → ⋮ menu → Install app.': 'أندرويد: افتح في Chrome ← القائمة ⋮ ← تثبيت التطبيق.',
    'Last sign-in': 'آخر دخول', 'Version': 'الإصدار',
    // settings
    'Notifications on this phone': 'الإشعارات على هذا الهاتف', 'Daily reminder time': 'وقت التذكير اليومي', 'Email notifications': 'إشعارات البريد الإلكتروني',
    'Reminders for your entries and cut-off days.': 'تذكيرات بإدخالاتك وأيام إغلاق الفترة.', 'Weekly summary and report issue notices.': 'ملخص أسبوعي وإشعار بإصدار التقارير.',
    'Settings saved': 'تم حفظ الإعدادات',
    // permissions & presets
    'Site progress': 'إنجاز الموقع', 'Upload submittal log': 'رفع سجل الاعتمادات',
    'Enter PO dates': 'إدخال تواريخ أوامر الشراء', 'Enter payments': 'إدخال الدفعات', 'View dashboard & issued reports': 'عرض لوحة المؤشرات والتقارير الصادرة', 'View construction progress': 'عرض إنجاز الأعمال الإنشائية', 'View only': 'عرض فقط',
    'View submittal & procurement status': 'عرض حالة الاعتمادات والمشتريات', 'View commercial figures': 'عرض الأرقام التجارية', 'Manage users': 'إدارة المستخدمين',
    'Administrator': 'مسؤول النظام', 'Project Manager': 'مدير المشروع', 'Document Control': 'مراقبة الوثائق', 'Procurement': 'المشتريات', 'Finance': 'المالية',
    'Management': 'الإدارة العليا', 'Custom': 'مخصص',
    // users admin
    'Add user': 'إضافة مستخدم', 'Edit user': 'تعديل مستخدم', 'Full name (English)': 'الاسم الكامل (إنجليزي)', 'Full name (Arabic)': 'الاسم الكامل (عربي)',
    'Known as': 'الاسم المختصر', 'Mobile': 'الجوال', 'Language': 'اللغة', 'Status': 'الحالة', 'Active': 'نشط', 'Inactive': 'غير نشط',
    'Project access': 'الصلاحيات على المشاريع', 'Project': 'المشروع', 'Preset': 'نموذج الصلاحيات', 'Add another project': 'إضافة مشروع آخر', 'Remove': 'حذف',
    'Create account': 'إنشاء الحساب', 'Save changes': 'حفظ التعديلات', 'Reset password': 'إعادة تعيين كلمة المرور', 'Account created': 'تم إنشاء الحساب',
    'Temporary password': 'كلمة مرور مؤقتة', 'Give this password to {n}. They will be asked to choose their own password at first sign-in.': 'سلّم كلمة المرور هذه إلى {n}. سيُطلب منه اختيار كلمة مرور خاصة به عند أول دخول.',
    'Accounts are created here. Each person receives a temporary password and sets his own at first sign-in.': 'يتم إنشاء الحسابات من هنا. يحصل كل شخص على كلمة مرور مؤقتة ويختار كلمته الخاصة عند أول دخول.',
    '{n} projects': '{n} مشاريع', 'No access yet': 'لا توجد صلاحيات بعد',
    // overview (v1.1)
    'Overview': 'نظرة عامة', 'Reports': 'التقارير', 'Issued reports': 'التقارير الصادرة', 'Project overview': 'نظرة عامة على المشروع',
    'Latest issued update': 'آخر تحديث صادر', 'Weekly and monthly': 'أسبوعية وشهرية',
    'Weekly report {n}': 'التقرير الأسبوعي {n}', 'Monthly report {n}': 'التقرير الشهري {n}', 'data date': 'تاريخ البيانات', 'latest': 'الأحدث',
    'Planned': 'المخطط', 'Actual': 'الفعلي', 'Variance': 'الفرق', 'SPI': 'مؤشر أداء الجدول', 'This period': 'هذه الفترة',
    'Forecast completion': 'الإنجاز المتوقع', 'Contract': 'العقد', 'Delay': 'التأخير', 'Slippage': 'الانحراف الزمني', 'vs contract completion': 'مقارنةً بتاريخ إنجاز العقد',
    '{n} days late': '{n} يوم تأخير', '{n} days ahead': '{n} يوم تقدّم', 'On time': 'في الموعد',
    'Time elapsed': 'الوقت المنقضي', '{a} of {b} days': '{a} من {b} يوم', 'Manpower (avg/day)': 'العمالة (متوسط يومي)',
    'Work packages': 'حزم العمل', 'planned / actual': 'المخطط / الفعلي', 'in progress': 'قيد التنفيذ',
    'Key milestones': 'المراحل الرئيسية', 'Next': 'القادم', 'Achieved': 'منجز', 'Achieved late': 'منجز متأخر', 'On track': 'ضمن الجدول', 'At risk': 'معرّض للتأخير',
    'Commercial': 'الوضع المالي', 'Contract value': 'قيمة العقد', 'Latest IPC': 'آخر شهادة دفع', 'None yet': 'لا يوجد بعد',
    'Certified to date': 'المعتمد حتى تاريخه', 'Paid to date': 'المدفوع حتى تاريخه', 'Approved variations': 'الأوامر التغييرية المعتمدة', 'Pending variations': 'الأوامر التغييرية المعلقة',
    'Certified': 'المعتمد', 'Paid': 'المدفوع', 'Key issues': 'أهم المعوقات', 'Look-ahead': 'الأعمال القادمة',
    'Source: issued progress report (approved P6 update). Drafts are not shown.': 'المصدر: تقرير التقدّم الصادر (تحديث P6 المعتمد). لا تُعرض المسودات.',
    'No issued report yet. The overview appears after the planner issues the first update.': 'لا يوجد تقرير صادر بعد. تظهر النظرة العامة بعد إصدار المخطط لأول تحديث.',
    'No issued report yet.': 'لا يوجد تقرير صادر بعد.',
    'Preliminaries': 'الأعمال التمهيدية', 'Engineering': 'الهندسة', 'Procurement': 'المشتريات', 'Construction - Mosque': 'الإنشاء - المسجد',
    'Construction - Residence': 'الإنشاء - سكن الإمام والمؤذن', 'Construction - External Works': 'الإنشاء - الأعمال الخارجية', 'Handover, Authorities & T&C': 'التسليم والجهات الرسمية والاختبارات',
    'Overview – issued reports': 'النظرة العامة – التقارير الصادرة', 'Choose Progress Dashboard (.xlsm)': 'اختر ملف لوحة التقدّم (.xlsm)',
    'Upload the Progress Dashboard workbook after "Save to log". Every row of its Log sheet becomes an issued report in the app (existing dates are updated).': 'ارفع ملف لوحة التقدّم بعد "الحفظ في السجل". كل صف في ورقة السجل يصبح تقريراً صادراً في التطبيق (يتم تحديث التواريخ الموجودة).',
    'Reading…': 'جارٍ القراءة…', 'Reports found': 'التقارير الموجودة', 'Latest': 'الأحدث', 'Planned / actual': 'المخطط / الفعلي',
    'Publish to Overview': 'نشر في النظرة العامة', '{n} reports published': 'تم نشر {n} تقارير', 'No saved reports found in the Log sheet.': 'لا توجد تقارير محفوظة في ورقة السجل.',
    // v1.2 – project, payments, import
    'Project': 'المشروع', 'All issued reports': 'كل التقارير الصادرة', 'About the project': 'عن المشروع', 'Key dates': 'التواريخ الرئيسية',
    'Commencement': 'تاريخ البدء', 'Completion': 'تاريخ الإنجاز', 'Today: day {a} of {b}': 'اليوم: {a} من {b}', '{n} months': '{n} شهراً', '{n} days': '{n} يوم',
    'Approved EOT': 'التمديد المعتمد', 'Revised completion': 'تاريخ الإنجاز المعدّل', 'Baseline': 'البرنامج الأساسي', 'Contract No.': 'رقم العقد',
    'Form of contract': 'نوع العقد', 'Contract sum': 'قيمة العقد', 'excl. VAT': 'غير شامل الضريبة', 'Advance payment': 'الدفعة المقدمة', 'Retention': 'المحتجزات',
    'Parties': 'الأطراف', 'Employer': 'المالك', 'Consultant (Engineer)': 'الاستشاري (المهندس)', 'Contractor': 'المقاول', 'Consultant contact': 'جهة اتصال الاستشاري',
    'Project team': 'فريق المشروع', 'Site location': 'موقع المشروع', 'Open in Maps': 'فتح في الخرائط', 'Call': 'اتصال', 'Email': 'البريد الإلكتروني',
    'Built-up area': 'المساحة المبنية', 'CFA piles': 'خوازيق CFA', 'RC frame': 'هيكل خرساني', 'Planning': 'التخطيط', 'Document Control': 'ضبط الوثائق', 'Finance': 'المالية',
    'Advance recovered': 'المسترد من الدفعة المقدمة', 'Advance outstanding': 'المتبقي من الدفعة المقدمة', 'Retention held': 'المحتجزات المحجوزة',
    'Payments': 'الدفعات', 'Upload finance file': 'رفع الملف المالي', 'Finance updates': 'التحديثات المالية',
    'Upload the updated Finance Update workbook (Excel). The app reads it – nothing to type.': 'ارفع ملف التحديث المالي (Excel) بعد تحديثه. التطبيق يقرأ الأرقام – لا حاجة للكتابة.',
    'Choose Finance Update (.xlsx)': 'اختر ملف التحديث المالي (.xlsx)', 'Latest finance update': 'آخر تحديث مالي', 'As of': 'حتى تاريخ', 'uploaded': 'رُفع في',
    'Download for dashboard': 'تنزيل للوحة التقدّم', 'Save it in "7- Finance Updates" (next to the Progress Dashboard), then click "5. Get commercial from app" in the dashboard.': 'احفظه في مجلد "7- Finance Updates" بجانب لوحة التقدّم، ثم اضغط "5. Get commercial from app" في اللوحة.',
    'No finance update uploaded yet.': 'لم يتم رفع أي تحديث مالي بعد.', 'Confirm and submit': 'تأكيد وإرسال', 'Finance update submitted': 'تم إرسال التحديث المالي',
    '{n} payments in the register': '{n} دفعات في السجل', 'Enter the "Update as of" date in the Summary sheet (cell B5), save, and upload again.': 'أدخل تاريخ "Update as of" في ورقة Summary (الخلية B5) ثم احفظ وارفع الملف مجدداً.',
    'This file is older than the last update ({d}).': 'هذا الملف أقدم من آخر تحديث ({d}).',
    'Approved variations – number': 'الأوامر التغييرية المعتمدة – العدد', 'Approved variations – value': 'الأوامر التغييرية المعتمدة – القيمة',
    'Pending variations – number': 'الأوامر التغييرية المعلقة – العدد', 'Pending variations – value': 'الأوامر التغييرية المعلقة – القيمة',
    'Advance payment %': 'نسبة الدفعة المقدمة', 'Advance recovered to date': 'المسترد من الدفعة المقدمة حتى تاريخه', 'Retention %': 'نسبة المحتجزات', 'Retention held to date': 'المحتجزات حتى تاريخه',
    'P6 programme': 'برنامج P6', 'P6 update': 'تحديث P6', 'e.g. {f}': 'مثال: {f}', 'The latest P6 update XER, e.g. {f}': 'آخر ملف تحديث XER من P6، مثال: {f}', 'Issued reports – separate from P6': 'التقارير الصادرة – منفصلة عن P6', 'P6 programme (XER)': 'برنامج P6 (XER)', 'P6 update: actual start/finish, remaining duration and status from the latest updated P6 programme. Baseline dates are never changed.': 'تحديث P6: تواريخ البدء والانتهاء الفعلية والمدة المتبقية والحالة من آخر برنامج P6 محدّث. لا تتغير تواريخ البرنامج الأساسي.', 'Baseline programme': 'البرنامج الأساسي',
    'Loaded: {n} activities · data date {d}': 'المحمّل: {n} نشاط · تاريخ البيانات {d}', 'No programme loaded yet – load the baseline first.': 'لم يتم تحميل البرنامج بعد – حمّل البرنامج الأساسي أولاً.',
    'Load the baseline programme first.': 'حمّل البرنامج الأساسي أولاً.', 'Load P6 update': 'تحميل تحديث P6', 'P6 update loaded': 'تم تحميل تحديث P6', '{n} activities updated.': 'تم تحديث {n} نشاط.',
    // v1.3
    'Previous report': 'التقرير السابق', 'Next report': 'التقرير التالي', 'Data date': 'تاريخ البيانات', 'S-curve': 'منحنى S', 'To date': 'حتى الآن', 'Full': 'كامل المشروع',
    'Site photos': 'صور الموقع', 'All photos': 'كل الصور', 'Add report photos': 'إضافة صور التقرير', 'Replace report photos': 'استبدال صور التقرير',
    'Uploading {a} of {b}…': 'جارٍ رفع {a} من {b}…', 'Report photos saved': 'تم حفظ صور التقرير', '{n} photos for {d}': '{n} صور لتاريخ {d}', 'No site photos yet.': 'لا توجد صور للموقع بعد.', 'Issued reports': 'التقارير الصادرة', 'Current': 'الحالي',
    // import
    'Programme (P6 import)': 'البرنامج الزمني (استيراد P6)', 'Choose XER file': 'اختر ملف XER', 'Load into {p}': 'تحميل إلى {p}', 'Programme loaded': 'تم تحميل البرنامج',
  };
  let lang = 'en';
  function t(s, v) { let out = (lang === 'ar' && AR[s]) || s; if (v) for (const k in v) out = out.split('{' + k + '}').join(v[k]); return out; }
  function setLang(l) {
    lang = l === 'ar' ? 'ar' : 'en';
    document.documentElement.lang = lang; document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem('pc-lang', lang); } catch (e) {}
  }
  try { setLang(localStorage.getItem('pc-lang') || 'en'); } catch (e) { setLang('en'); }
  window.I18N = { t, setLang, get lang() { return lang; } };
})();
