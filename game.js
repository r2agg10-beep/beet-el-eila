/* =========================================================================
   بيت العيلة ومزرعة العياط — حبيبه مجدي ويوسف (الإصدار الواقعي الفائق 6.0)
   Ultra-Realistic 60fps 2D Vector Simulation Engine
   ========================================================================= */

'use strict';

/* =========================================================================
   1. FIXED FAMILY & FRIENDS CAST (PERMANENT)
   ========================================================================= */
const FAMILY = {
    heroine: 'حبيبه مجدي',
    heroineShort: 'حبيبه',
    father: 'مجدي شعبان',
    mother: 'ماما حبيبتي (منى)',
    motherShort: 'ماما منى',
    motherInLaw: 'ماما بسمه',
    husband: 'يوسف',
    husbandShort: 'يوسف',
    son: 'عمر',
    daughter: 'سلمى',
    mostafa: 'مصطفى',
    abdelrahman: 'عبد الرحمن',
    brother: 'كريم',
    sister: 'منه',
    nephew1: 'أحمد',
    nephew2: 'أنس',
    friends: [
        { name: 'روضه', hijab: '#f3e8ff', dress: '#7e22ce', khimar: false },
        { name: 'ساره', hijab: '#e0f2fe', dress: '#0284c7', khimar: false },
        { name: 'حنين', hijab: '#fce7f3', dress: '#be185d', khimar: true  },
        { name: 'نور',  hijab: '#ecfdf5', dress: '#059669', khimar: false }
    ]
};

const AUNTS_AND_UNCLES = [
    { name: 'خالتو سعاد',  gender: 'f', hijab: '#7c2d12', outfit: '#c2410c', greeting: 'إزيك يا حبيبه يا قلب خالتك! جاية أسلم عليكي وعلى منى ومجدي وأشرب معاكم فنجان قهوة.' },
    { name: 'عمو حسن',     gender: 'm', outfit: '#475569', greeting: 'أهلاً يا بنت أخويا يا دكتورة المستقبل! عامل إيه يا مجدي وإزاي المزرعة والعيال؟' },
    { name: 'خالتو نادية', gender: 'f', hijab: '#1e3a8a', outfit: '#3b82f6', greeting: 'وحشتيني يا حبيبه! جبتلك شوية فطير وجبنة قديمة ليوسف وللولاد عمر وسلمى.' },
    { name: 'عمو إبراهيم', gender: 'm', outfit: '#78350f', greeting: 'السلام عليكم يا أهل البيت! قولت أعدي أسلم على أخويا مجدي وأطمن على صحته وضغطه.' },
    { name: 'خالتو هدى',   gender: 'f', hijab: '#065f46', outfit: '#10b981', greeting: 'ما شاء الله عليكي يا حبيبه منورة بيت العيلة! فرحانة بنجاحك في جامعة القاهرة أوي.' },
    { name: 'عمو طارق',    gender: 'm', outfit: '#334155', greeting: 'يا أهلاً بالست الدكتورة! يوسف بيقولي إنك أشطر واحدة في المزرعة والجامعة سوا!' }
];

// 12 Daily Unique Math Lessons for أستاذ مجدي شعبان (changes every single day!)
const DAILY_MATH_LESSONS = [
    { title: 'المعادلات التربيعية والتحليل',        eq1: 'س² + 5س + 6 = (س + 2)(س + 3) = 0', eq2: 'المميز Δ = ب² - 4أج',           fig: 'parabola' },
    { title: 'حساب المثلثات والنسب المثلثية',       eq1: 'جا²(هـ) + جتا²(هـ) = 1',            eq2: 'ظا(هـ) = جا(هـ) ÷ جتا(هـ)',      fig: 'triangle' },
    { title: 'نظرية فيثاغورس والهندسة المستوية',    eq1: 'أج² = أب² + بج²',                   eq2: 'مساحة المثلث = ½ × القاعدة × ع', fig: 'triangle' },
    { title: 'التفاضل والمشتقة الأولى',             eq1: 'د(س) = س³  ⬅️  دَ(س) = 3س²',        eq2: 'ميل المماس عند النقطة س₀',       fig: 'parabola' },
    { title: 'التكامل وحساب المساحات',              eq1: '∫ 2س دس = س² + ث',                  eq2: 'المساحة تحت المنحنى من أ إلى ب', fig: 'parabola' },
    { title: 'المتتابعات الحسابية والهندسية',       eq1: 'حₙ = أ + (ن - 1) د',                eq2: 'جـₙ = (ن/2)(2أ + (ن-1)د)',       fig: 'bars'     },
    { title: 'الاحتمالات والإحصاء التطبيقي',        eq1: 'ل(أ ∪ ب) = ل(أ) + ل(ب) - ل(أ∩ب)',   eq2: '0 ≤ ل(أ) ≤ 1 دائماً',            fig: 'venn'     },
    { title: 'الدائرة ومعادلتها في المستوى',        eq1: '(س - د)² + (ص - هـ)² = نق²',        eq2: 'المحيط = 2 ط نق  |  المساحة = ط نق²', fig: 'circle' },
    { title: 'المصفوفات والمحددات',                 eq1: '|أ ب ; ج د| = أ×د - ب×ج',           eq2: 'حل نظام معادلات بطريقة كرامر',    fig: 'matrix'   },
    { title: 'اللوغاريتمات والدوال الأسية',         eq1: 'لو(أ × ب) = لو(أ) + لو(ب)',         eq2: 'لو₁₀(1000) = 3',                 fig: 'parabola' },
    { title: 'الهندسة الفراغية والمجسمات',          eq1: 'حجم الأسطوانة = ط نق² ع',           eq2: 'حجم الكرة = 4/3 ط نق³',          fig: 'circle'   },
    { title: 'الاستقراء الرياضي والبرهان',          eq1: '1 + 2 + ... + ن = ن(ن+1) ÷ 2',      eq2: 'التحقق عند ن=1 ثم الفرض والإثبات', fig: 'bars'    }
];

/* =========================================================================
   2. PROCEDURAL WEB AUDIO ENGINE
   ========================================================================= */
const AudioEngine = {
    ctx: null, muted: false, enabled8D: true, lastAmbientAt: 0, panPhase: 0,
    init() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    },
    tone(freq, type = 'sine', dur = 0.13, vol = 0.06, delay = 0, panVal = null) {
        if (this.muted) return;
        try {
            this.init(); if (!this.ctx) return;
            const start = this.ctx.currentTime + delay;
            const o = this.ctx.createOscillator(), g = this.ctx.createGain();
            o.type = type; o.frequency.setValueAtTime(freq, start);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(vol, start + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
            o.connect(g);
            if (this.enabled8D && typeof this.ctx.createStereoPanner === 'function') {
                const pan = this.ctx.createStereoPanner();
                pan.pan.setValueAtTime(panVal !== null ? panVal : Math.sin(this.panPhase) * 0.72, start);
                g.connect(pan); pan.connect(this.ctx.destination);
            } else {
                g.connect(this.ctx.destination);
            }
            o.start(start); o.stop(start + dur + 0.02);
        } catch (e) {}
    },
    click()     { this.tone(540, 'sine', 0.06, 0.045); },
    tasbih()    { this.tone(660, 'sine', 0.05, 0.035); },
    sparkle()   { this.tone(920, 'sine', 0.08, 0.045, 0, -0.5); this.tone(1280, 'sine', 0.12, 0.045, 0.07, 0.5); },
    love()      { this.tone(587, 'sine', 0.14, 0.055, 0, -0.4); this.tone(740, 'sine', 0.16, 0.055, 0.1, 0); this.tone(880, 'sine', 0.25, 0.055, 0.2, 0.4); },
    coin()      { this.tone(880, 'triangle', 0.09, 0.07, 0, -0.3); this.tone(1320, 'triangle', 0.15, 0.07, 0.065, 0.3); },
    prayer()    { this.tone(440, 'sine', 0.32, 0.055, 0, -0.6); this.tone(554.37, 'sine', 0.35, 0.055, 0.18, 0); this.tone(659.25, 'sine', 0.55, 0.055, 0.38, 0.6); },
    celebrate() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 'triangle', 0.17, 0.065, i * 0.085, (i - 1.5) * 0.45)); },
    msg()       { this.tone(760, 'sine', 0.07, 0.055, 0, -0.4); this.tone(1020, 'sine', 0.1, 0.055, 0.07, 0.4); },
    bark()      { this.tone(190, 'sawtooth', 0.085, 0.055, 0, 0.6); this.tone(145, 'sawtooth', 0.11, 0.055, 0.11, 0.7); },
    trainHorn() { this.tone(240, 'triangle', 0.45, 0.032, 0, -0.8); this.tone(300, 'triangle', 0.5, 0.028, 0.08, 0.8); },
    meow() {
        if (this.muted) return;
        try {
            this.init(); if (!this.ctx) return;
            const now = this.ctx.currentTime, o = this.ctx.createOscillator(), g = this.ctx.createGain();
            o.type = 'triangle'; o.frequency.setValueAtTime(720, now); o.frequency.exponentialRampToValueAtTime(480, now + 0.24);
            g.gain.setValueAtTime(0.05, now); g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            o.connect(g); g.connect(this.ctx.destination); o.start(now); o.stop(now + 0.26);
        } catch (e) {}
    },
    ambientChirp(nowMs, isDaytime, scene) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        this.panPhase = nowMs * 0.0008;
        if (nowMs - this.lastAmbientAt < 6500) return;
        this.lastAmbientAt = nowMs;
        const p = Math.sin(this.panPhase) * 0.85;
        if (scene === 'station') { this.trainHorn(); return; }
        if (isDaytime && ['farm', 'street', 'outing', 'club', 'market'].includes(scene)) {
            const base = 1750 + Math.random() * 480;
            this.tone(base, 'sine', 0.06, 0.015, 0, p);
            this.tone(base * 1.18, 'sine', 0.07, 0.015, 0.09, -p * 0.6);
        }
    }
};

/* =========================================================================
   3. STATIC GAME DATA
   ========================================================================= */
const DAYS_AR = ['السبت', 'الأحد', 'الإثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة'];
const MONTHS_AR = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];

const WEATHERS = [
    { id: 'sunny',  label: '☀️ مشمس ودافئ' },
    { id: 'breezy', label: '🌤️ نسمة هوا جميلة' },
    { id: 'cloudy', label: '⛅ غائم لطيف' },
    { id: 'rain',   label: '🌦️ مطر خفيف وبركة' }
];

const PRAYERS = [
    { id: 'fajr',    name: 'الفجر',  startMin: 255,  endMin: 390 },
    { id: 'dhuhr',   name: 'الظهر',  startMin: 720,  endMin: 900 },
    { id: 'asr',     name: 'العصر',  startMin: 915,  endMin: 1065 },
    { id: 'maghrib', name: 'المغرب', startMin: 1080, endMin: 1170 },
    { id: 'isha',    name: 'العشاء', startMin: 1185, endMin: 1410 }
];

const WARDROBE = [
    { id: 'p1', cat: 'pants',  name: 'كحلي وبيج أنيق',   hijab: '#e8dbc5', undercap: '#b08d57', top: '#1e3a8a', bottom: '#d8c3a5', accent: '#93c5fd', desc: 'تونيك كحلي طويل وبنطلون واسع بيج' },
    { id: 'p2', cat: 'pants',  name: 'زيتي وأوف وايت',   hijab: '#f6f3ea', undercap: '#6b705c', top: '#3f6212', bottom: '#ebe3d5', accent: '#bef264', desc: 'تونيك زيتي هادي وبنطلون أوف وايت' },
    { id: 'p3', cat: 'pants',  name: 'نبيتي ورمادي',     hijab: '#e2e8f0', undercap: '#881337', top: '#881337', bottom: '#475569', accent: '#fda4af', desc: 'تونيك نبيتي أنيق وبنطلون رمادي واسع' },
    { id: 'p4', cat: 'pants',  name: 'كشمير وأبيض',      hijab: '#ffffff', undercap: '#be6a7a', top: '#be6a7a', bottom: '#e2e8f0', accent: '#fbcfe8', desc: 'تونيك كشمير ناعم وبنطلون فضفاض' },
    { id: 'p5', cat: 'pants',  name: 'أسود وكافيه',      hijab: '#d2b08c', undercap: '#292524', top: '#1c1917', bottom: '#9c734e', accent: '#e7d5b8', desc: 'تونيك أسود كلاسيكي وبنطلون كافيه' },

    { id: 'd1', cat: 'dress',  name: 'دريس سماوي وأبيض', hijab: '#ffffff', undercap: '#0284c7', top: '#0284c7', bottom: '#0284c7', accent: '#bae6fd', desc: 'دريس واسع سماوي بطرحة بيضاء ناعمة' },
    { id: 'd2', cat: 'dress',  name: 'دريس موف هادي',    hijab: '#f3e8ff', undercap: '#7e22ce', top: '#7e22ce', bottom: '#7e22ce', accent: '#d8b4fe', desc: 'دريس موف رقيق بكسرات محتشمة' },
    { id: 'd3', cat: 'dress',  name: 'دريس بيج وبني',    hijab: '#78350f', undercap: '#d6b892', top: '#d6b892', bottom: '#d6b892', accent: '#92400e', desc: 'دريس بيج دافئ بطرحة بني شيك' },
    { id: 'd4', cat: 'dress',  name: 'دريس أخضر نعناعي', hijab: '#ecfdf5', undercap: '#059669', top: '#059669', bottom: '#059669', accent: '#a7f3d0', desc: 'دريس نعناعي منعش مناسب للجامعة' },
    { id: 'd5', cat: 'dress',  name: 'دريس وردي غامق',   hijab: '#fce7f3', undercap: '#be185d', top: '#be185d', bottom: '#be185d', accent: '#f9a8d4', desc: 'دريس وردي غامق بطرحة فاتحة' },

    { id: 'k1', cat: 'khimar', name: 'خمار عنابي وبيج',  hijab: '#7f1d1d', undercap: '#450a0a', top: '#d6c3a5', bottom: '#d6c3a5', accent: '#fca5a5', desc: 'خمار فرنسي عنابي طويل فوق عباية بيج' },
    { id: 'k2', cat: 'khimar', name: 'خمار كحلي كامل',   hijab: '#172554', undercap: '#0f172a', top: '#1e3a8a', bottom: '#1e3a8a', accent: '#60a5fa', desc: 'طقم خمار وملحفة كحلي ملكي' },
    { id: 'k3', cat: 'khimar', name: 'خمار زيتي غامق',   hijab: '#1a2e05', undercap: '#14532d', top: '#365314', bottom: '#365314', accent: '#a3e635', desc: 'خمار زيتي ساتر وملحفة واسعة' },
    { id: 'k4', cat: 'khimar', name: 'خمار كافيه وبني',  hijab: '#5c3a21', undercap: '#3b2313', top: '#8c5e3c', bottom: '#8c5e3c', accent: '#e7d5b8', desc: 'خمار كافيه هادئ وملحفة بني' },
    { id: 'k5', cat: 'khimar', name: 'خمار وردي ورمادي', hijab: '#9f1239', undercap: '#4c0519', top: '#64748b', bottom: '#64748b', accent: '#fda4af', desc: 'خمار وردي غامق مع ملحفة رمادية' }
];

// 15 Authentic El-Ayyat Outing Places — EACH with its OWN unique visual scene!
const AYYAT_OUTINGS = [
    { id: 1,  name: 'كورنيش النيل بالعياط',                            cost: 40,  hap: 16, eng: 12, quote: 'يوسف: الهوا على كورنيش النيل بالعياط معاكي يا حبيبه يرد الروح!' },
    { id: 2,  name: 'كافيه على النيل بالعياط',                         cost: 120, hap: 18, eng: 15, quote: 'يوسف: أحلى فنجان قهوة ووردة على النيل مع حبيبه قلبي ودكتورة المستقبل!' },
    { id: 3,  name: 'شارع الجمهورية الرئيسي',                          cost: 60,  hap: 13, eng: 8,  quote: 'حبيبه: شارع الجمهورية منور والناس كلها بتسلم علينا يا يوسف!' },
    { id: 4,  name: 'ميدان العياط',                                    cost: 50,  hap: 12, eng: 8,  quote: 'يوسف: لفة حلوة في ميدان العياط ونجيب شوكولاتة ليكي وحلويات لعمر وسلمى!' },
    { id: 5,  name: 'كوبري العياط العلوي (تمشية وقت الغروب)',          cost: 20,  hap: 19, eng: 10, quote: 'يوسف: منظر الغروب من فوق كوبري العياط العلوي وأنتِ جنبي لا يُقدر بثمن!' },
    { id: 6,  name: 'حديقة العياط العامة',                             cost: 30,  hap: 15, eng: 14, quote: 'حبيبه: الشجر والورد في حديقة العياط العامة بيجددوا طاقتي للمذاكرة!' },
    { id: 7,  name: 'مركز شباب العياط',                                cost: 25,  hap: 13, eng: 12, quote: 'يوسف: جو رياضي لطيف في مركز شباب العياط، المرة الجاية نجيب عمر وسلمى!' },
    { id: 8,  name: 'مطعم مشويات وكبابجي في العياط',                   cost: 240, hap: 20, eng: 28, quote: 'يوسف: النهاردة معزومة على أحلى مشويات وكفتة في العياط، مفيش مطبخ النهاردة!' },
    { id: 9,  name: 'محل عصير قصب وعصائر فريش بشارع السوق',           cost: 45,  hap: 14, eng: 18, quote: 'حبيبه: كوباية عصير قصب ساقع فريش من شارع السوق تعدل المزاج!' },
    { id: 10, name: 'محل حلويات شرقية وآيس كريم بالعياط',              cost: 110, hap: 17, eng: 16, quote: 'يوسف: بسبوسة وآيس كريم وشوكولاتة لحبيبه، وعلبة لماما منى وبابا مجدي وماما بسمه!' },
    { id: 11, name: 'سوق العياط لشراء مستلزمات البيت والهدايا',        cost: 160, hap: 15, eng: 8,  quote: 'حبيبه: جبنا خضار طازة ومستلزمات البيت وهدايا حلوة لمصطفى وعبد الرحمن!' },
    { id: 12, name: 'مكتبة وقرطاسية العياط (أدوات رسم لسلمى وكتب)',    cost: 130, hap: 18, eng: 10, quote: 'يوسف: جبنا ألوان وكراسات رسم لسلمى وكتب مراجعة لعمر وحبيبه (+6% أكاديمي)!', acadBonus: 6 },
    { id: 13, name: 'محمصة ومقلة تسالي ولب بالعياط',                   cost: 65,  hap: 14, eng: 12, quote: 'حبيبه: ريحة اللب السوبر والسوداني السخن من المحمصة للسهرة مع العيلة!' },
    { id: 14, name: 'مطعم كشري وفطير مشلتت بالعياط',                   cost: 140, hap: 17, eng: 25, quote: 'يوسف: طبق كشري بالدقة وفطير مشلتت بالعسل عشان نرجع مبسوطين!' },
    { id: 15, name: 'تمشية وسط الأراضي الزراعية الخضراء بأطراف العياط', cost: 0,   hap: 20, eng: 18, quote: 'حبيبه: وسط الخضرة والنخل بأطراف العياط بحس بالبركة والسكينة معاك يا يوسف!' }
];

const SKINCARE_STEPS = [
    { id: 'cleanser',    name: '1. غسول طبيعي لطيف',  desc: 'تنظيف صحي بدون أي ميك أب' },
    { id: 'rosewater',   name: '2. ماء ورد طبيعي',    desc: 'انتعاش ونضارة طبيعية' },
    { id: 'moisturizer', name: '3. مرطب طبيعي خفيف',  desc: 'ترطيب ناعم قبل النوم' },
    { id: 'mask',        name: '4. ماسك عسل وزبادي',  desc: 'راحة ومزاج حلو لبكرة' }
];

const SEASONS = {
    winter: { id: 'winter', name: '❄️ الشتاء',  months: [11, 0, 1],  wear: 'بالطو شتوي دافئ وشال صوف', prep: 'تجهيز سحلب وحمص الشام وبطاطين الشتاء', rainChance: 0.55 },
    spring: { id: 'spring', name: '🌸 الربيع',  months: [2, 3, 4],   wear: 'لبس ربيعي خفيف وألوان مبهجة', prep: 'تنظيف الربيع وتجهيز الزهور والزرع', rainChance: 0.15 },
    summer: { id: 'summer', name: '☀️ الصيف',   months: [5, 6, 7],   wear: 'لبس صيفي قطني بارد ومريح', prep: 'تشغيل التكييف وبطيخ وعصائر فريش ساقعة', rainChance: 0.03 },
    autumn: { id: 'autumn', name: '🍂 الخريف',  months: [8, 9, 10],  wear: 'كارديجان خريفي وشال خفيف', prep: 'تجهيز لبس المدارس لمصطفى وعبد الرحمن وعمر وسلمى', rainChance: 0.25 }
};

const MIHRAB_TOOLS = [
    { id: 'm1', name: 'أداة محراب لتنظيم الوقت والعبادة',    cost: 0,    daily: 180, desc: 'أول أداة رقمية أطلقها يوسف بنجاح' },
    { id: 'm2', name: 'محراب AI لتلخيص المحاضرات والأبحاث',   cost: 650,  daily: 260, desc: 'تساعد طلاب جامعة القاهرة والباحثين' },
    { id: 'm3', name: 'منصة محراب للمدرسين (لعيون مستر مجدي)', cost: 900,  daily: 340, desc: 'تجهيز امتحانات ومراجعات الرياضيات آلياً' },
    { id: 'm4', name: 'محراب الذكية لإدارة المزارع والري',    cost: 1300, daily: 450, desc: 'أداة ذكاء اصطناعي لمزارع العياط ومصر' }
];

// Compact index of all 114 Surahs for the Mosque Imam recitation display
const SURAH_GROUPS = [
    'الفاتحة,البقرة,آل عمران,النساء,المائدة,الأنعام,الأعراف,الأنفال,التوبة,يونس,هود,يوسف,الرعد,إبراهيم,الحجر,النحل,الإسراء,الكهف,مريم,طه',
    'الأنبياء,الحج,المؤمنون,النور,الفرقان,الشعراء,النمل,القصص,العنكبوت,الروم,لقمان,السجدة,الأحزاب,سبأ,فاطر,يس,الصافات,ص,الزمر,غافر',
    'فصلت,الشورى,الزخرف,الدخان,الجاثية,الأحقاف,محمد,الفتح,الحجرات,ق,الذاريات,الطور,النجم,القمر,الرحمن,الواقعة,الحديد,المجادلة,الحشر,الممتحنة',
    'الصف,الجمعة,المنافقون,التغابن,الطلاق,التحريم,الملك,القلم,الحاقة,المعارج,نوح,الجن,المزمل,المدثر,القيامة,الإنسان,المرسلات,النبأ,النازعات,عبس',
    'التكوير,الانفطار,المطففين,الانشقاق,البروج,الطارق,الأعلى,الغاشية,الفجر,البلد,الشمس,الليل,الضحى,الشرح,التين,العلق,القدر,البينة,الزلزلة,العاديات',
    'القارعة,التكاثر,العصر,الهمزة,الفيل,قريش,الماعون,الكوثر,الكافرون,النصر,المسد,الإخلاص,الفلق,الناس'
];
const ALL_114_SURAHS = SURAH_GROUPS.join(',').split(',');

const EGYPTIAN_DISHES = [
    'كشري مصري', 'محشي ورق عنب', 'محشي كرنب', 'ملوخية بالأرانب', 'فتة باللحمة', 'مسقعة بالبشاميل',
    'مكرونة بالبشاميل', 'بامية باللحمة الضاني', 'حواوشي بلدي', 'فطير مشلتت وعسل', 'بط محشي', 'حمام محشي',
    'كبدة إسكندراني', 'كفتة مشوية', 'طاجن عكاوي', 'رقاق باللحمة', 'صينية بطاطس بالفراخ', 'فاصوليا بيضاء ورز',
    'بسلة بالجزر واللحمة', 'سبانخ باللحمة', 'قلقاس بالسلق', 'كشك ألمظ', 'عدس أصفر', 'بصارة بلدي',
    'فول وطعمية', 'شكشوكة بلدي', 'سمك بلطي ورز صيادية', 'جمبري مشوي', 'كوارع بالفتة', 'ممبار محشي',
    'جلاش باللحمة', 'رز معمر فلاحي', 'طاجن أم علي', 'أرز بلبن بالمكسرات'
];

const FREE_COURSES = [
    { id: 'c1', name: 'الذكاء الاصطناعي التطبيقي',        exp: 18, acad: 10, desc: 'ورشة مجانية من كلية الحاسبات بجامعة القاهرة' },
    { id: 'c2', name: 'مهارات البحث العلمي والنشر',       exp: 20, acad: 14, desc: 'أساسي للتأهل كمعيدة وباحثة دكتوراه' },
    { id: 'c3', name: 'إدارة المشروعات الزراعية الحديثة', exp: 16, acad: 10, desc: 'يرفع إنتاجية مزرعة العياط 15%' },
    { id: 'c4', name: 'التحليل الإحصائي SPSS',            exp: 18, acad: 12, desc: 'تحليل بيانات الأبحاث الأكاديمية' },
    { id: 'c5', name: 'اللغة الإنجليزية الأكاديمية',      exp: 15, acad: 12, desc: 'كتابة رسائل الماجستير والدكتوراه' },
    { id: 'c6', name: 'مهارات العرض والتدريس الجامعي',    exp: 20, acad: 14, desc: 'تأهيل الإلقاء في مدرجات جامعة القاهرة' },
    { id: 'c7', name: 'أساسيات الأمن السيبراني',          exp: 14, acad: 8,  desc: 'شهادة معتمدة مجانية من الجامعة' },
    { id: 'c8', name: 'التخطيط الاستراتيجي وإدارة الوقت', exp: 15, acad: 10, desc: 'للموازنة بين الدكتوراه والمزرعة والبيت' }
];

const CROPS = {
    wheat:  { id: 'wheat',  name: 'قمح العياط',  cost: 40,  sell: 125, growDays: 2, color: '#eab308' },
    clover: { id: 'clover', name: 'برسيم أخضر',  cost: 30,  sell: 95,  growDays: 1, color: '#22c55e' },
    tomato: { id: 'tomato', name: 'طماطم بلدي',  cost: 75,  sell: 230, growDays: 2, color: '#ef4444' },
    corn:   { id: 'corn',   name: 'ذرة صفراء',   cost: 60,  sell: 180, growDays: 2, color: '#facc15' },
    mango:  { id: 'mango',  name: 'شتلات فاكهة', cost: 180, sell: 540, growDays: 3, color: '#f97316' }
};

const FARM_ANIMALS = [
    { id: 'chickens', name: 'عنبر الدواجن والفراخ',   cost: 400,  income: 130, desc: 'بيض بلدي طازج يومياً' },
    { id: 'ducks',    name: 'بركة البط والوز',        cost: 650,  income: 190, desc: 'بط يسبح في بركة المزرعة' },
    { id: 'pigeons',  name: 'برج الحمام العياطي',     cost: 900,  income: 250, desc: 'برج حمام بلدي بدخل ممتاز' },
    { id: 'sheep',    name: 'حظيرة الأغنام',          cost: 1350, income: 350, desc: 'صوف ولحوم وبركة للمزرعة' },
    { id: 'cows',     name: 'حظيرة الأبقار والجاموس', cost: 2100, income: 540, desc: 'أعلى دخل يومي من اللبن البلدي' }
];

const HOUSE_UPGRADES = [
    { id: 'kitchen',     name: 'تطوير المطبخ المصري',        cost: 700,  desc: 'أكل البيت يزود طاقة أكثر (+35 طاقة)' },
    { id: 'aiOffice',    name: 'تجهيز ركن يوسف للذكاء الاصطناعي', cost: 1100, desc: 'شاشات مزدوجة ليوسف (+260 ج.م دخل AI)' },
    { id: 'artStudio',   name: 'مرسم سلمى الرسامة',          cost: 950,  desc: 'لوحات سلمى الفنية تدر دخلاً وسعادة' },
    { id: 'acFurniture', name: 'أثاث وتكييف الصالة',         cost: 1200, desc: 'راحة للضيوف والعيلة (+12 سعادة)' },
    { id: 'fence',       name: 'سور وبوابة حديدية للبيت',    cost: 1400, desc: 'يقلل دخول الكلاب والقطط 75%' },
    { id: 'floor2',      name: 'بناء الدور الثاني',          cost: 2400, desc: 'توسعة بيت العيلة في الشارع' },
    { id: 'floor3',      name: 'بناء الدور الثالث (فيلا)',   cost: 3600, desc: 'أكبر وأجمل بيت عيلة في العياط!' }
];

const PRINT_SHOP_ITEMS = [
    { id: 'notes',    name: 'ملازم ومحاضرات مصورة',    cost: 90,  boost: 10, desc: 'تزيد الفهم والتقدم الأكاديمي +10%' },
    { id: 'summary',  name: 'ملخصات ليلة الامتحان',     cost: 140, boost: 16, desc: 'مراجعة مركزة ترفع درجاتك +16%' },
    { id: 'exambank', name: 'بنك أسئلة الميد والفاينال', cost: 210, boost: 24, desc: 'يضمن التفوق في امتحانات جامعة القاهرة +24%' }
];

const EXAM_QUESTIONS = [
    { q: 'ما هو أهم عنصر لنجاح البحث العلمي وبناء المستقبل الأكاديمي؟', good: 'الاجتهاد والمنهجية العلمية الدقيقة وتنظيم الوقت', bad: 'الاعتماد على الحفظ السريع ليلة الامتحان فقط' },
    { q: 'عند تحليل بيانات تجربة زراعية أو بحثية، ما هي الخطوة الأصح؟', good: 'استخدام التحليل الإحصائي الدقيق ومراجعة المصادر المحكمة', bad: 'تخمين النتائج بدون قياس أو توثيق' },
    { q: 'كيف توفق الباحثة الناجحة بين رسالة الماجستير وحياتها العملية؟', good: 'تقسيم الأهداف لخطوات أسبوعية واضحة والمثابرة اليومية', bad: 'تأجيل كل الفصول للأسبوع الأخير قبل المناقشة' },
    { q: 'في أبحاث الذكاء الاصطناعي والعلوم التطبيقية، ما أهمية جودة البيانات؟', good: 'البيانات النظيفة والممثلة للواقع هي أساس دقة أي نموذج علمي', bad: 'حجم البيانات فقط يكفي حتى لو كانت عشوائية' }
];

const FUNNY_STORIES = [
    'لما تبقى الصبح في مدرج جامعة القاهرة وسط 200 طالب وبليل بتسقي البرسيم في العياط 😂🌾🎓',
    'أخويا كريم بيجي يزورنا الساعة 3 بالظبط أول ما المحشي يطلع من الفرن ياكل ويمشي 😂🍗',
    'كل ما أشوف قطة في الشارع أفتكر إن سرعتي في الجري أسرع من الميكروباص 😂🏃‍♀️',
    'لما يوسف المبرمج يصالحني ببوكيه ورد وشوكولاتة بعد ما نتخانق على وقت القهوة 😂🌹🍫',
    'بابا مجدي شعبان بيشرح معادلات رياضيات في الصالة وأنا بذاكر في الأوضة التانية 😂📐',
    'مصطفى وعبد الرحمن راحوا البقالة ورجعوا نسوا أهم حاجة بس جابولي قهوة 😂🛍️☕'
];

const QURAN_STORIES = [
    '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ﴾ 📖✨',
    '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ — اللهم بارك لنا في بيوتنا وأهلنا 🤲💚',
    'سبحان الله وبحمده، سبحان الله العظيم — أذكار الصباح والمساء حصن المسلم 📿✨',
    '﴿رَبِّ زِدْنِي عِلْمًا﴾ — اللهم وفقنا في دراستنا واجعل علمنا نافعاً 📖🎓',
    'اللهم احفظ والدي مجدي شعبان وأمي منى وزوجي يوسف وبارك في صحتهم 🤲❤️',
    'اللهم صلِّ وسلم وبارك على سيدنا محمد وعلى آله وصحبه أجمعين 🌸📿'
];

const DEFAULT_CHAT_CONTACTS = {
    husband: {
        name: 'يوسف ❤️',
        msgs: [{ from: 'them', text: 'عاملة إيه يا حبيبه قلبي؟ وحشتيني وأنا قاعد على اللابتوب! تحبي أجيبلك ورد وشوكولاتة وأنا راجع؟ 🌹🍫❤️' }],
        replies: [
            { text: 'إنت أحلى سند في الدنيا يا يوسف، كلمة حلوة منك تكفيني ❤️', reply: 'يا روحي يا حبيبه! ضحكتك دي عندي بالدنيا وما فيها ❤️✨' },
            { text: 'أيوه يا يوسف هاتلي ورد بلدي وشوكولاتة عشان أذاكر بمزاج 🌹🍫', reply: 'من عيوني يا ست البنات! أحلى بوكيه ورد وشوكولاتة لأجمل دكتورة 🌹🍫' },
            { text: 'عملتلك الأكلة اللي بتحبها في المطبخ وفنجان قهوة مظبوط 🍲☕', reply: 'تسلم إيدك يا حبيبه! أحلى دكتورة وست بيت في العياط كلها ❤️' },
            { text: 'يلا نخرج النهاردة فسحة على كورنيش النيل بالعياط 🚗', reply: 'حاضر يا قمر! افتحي قائمة الـ 15 مكان واختاري اللي يعجبك ❤️' },
            { text: 'خلي بالك مني بس عشان القطط والكلاب اللي في الشارع 😂', reply: 'طول ما يوسف معاكي مفيش كلب ولا قطة يقربوا منك أبداً! 🛡️❤️' }
        ]
    },
    rawda: {
        name: 'روضه 💕',
        msgs: [{ from: 'them', text: 'يا حبيبه وحشتيني! هتيجي محاضرة بكرة في مدرج جامعة القاهرة؟ 💕' }],
        replies: [
            { text: 'أيوه يا روضه إن شاء الله وهشتري الملازم من المكتبة 📚', reply: 'تمام أنا وساره وحنين ونور هنحجزلك مكان جنبنا في الصف الأول! 🥰' },
            { text: 'جهزت طقم محتشم جديد من الدولاب وهقابلكم عند القبة ✨', reply: 'أكيد هتطلعي قمر كالعادة يا دكتورة حبيبه! 💕' },
            { text: 'يوسف جابلي ورد وشوكولاتة النهاردة ومزاجي عالي أوي 🌹🍫', reply: 'يا بختك يا ستي ربنا يباركلكم ويسعدكم دايماً يا رب! ❤️✨' },
            { text: 'يلا نعمل جروب مذاكرة للميدتيرم سوا في الكلية 📝', reply: 'فكرة ممتازة! هكلم ساره وحنين ونور حالاً 🎓' }
        ]
    },
    sara: {
        name: 'ساره 🌸',
        msgs: [{ from: 'them', text: 'حبيبه! شوفتي الكورسات المجانية اللي نزلتها جامعة القاهرة النهاردة؟ 🎓' }],
        replies: [
            { text: 'أيوه يا ساره سجلت فيها عشان الشهادات والخبرة! ✨', reply: 'شاطرة أوي يا حبيبه! دايماً سابقة الكل ما شاء الله 👏' },
            { text: 'ابعتيلي التفاصيل حالاً يا ساره!', reply: 'افتحي زر الكورسات المجانية فوق وسجلي معانا 👆🎓' },
            { text: 'تعالي يوم الجمعة عندنا في العياط تاكلي فطير من إيد ماما منى 🥧', reply: 'يا ريت والله! ده أحلى يوم وأحلى عيلة ❤️' },
            { text: 'إزاي المذاكرة معاكي قبل الفاينال؟ 📖', reply: 'ماشية تمام الحمد لله بدعواتك يا حبيبه 💕' }
        ]
    },
    haneen: {
        name: 'حنين 🎀',
        msgs: [{ from: 'them', text: 'يا حبيبه عاملة إيه؟ إزاي عمر وسلمى وبابا أستاذ مجدي؟ ❤️' }],
        replies: [
            { text: 'الحمد لله يا حنين! بابا بيشرح درس رياضيات جديد وسلمى بترسم 🎨', reply: 'ربنا يبارك فيهم ويحفظلك بابا مجدي شعبان يا رب! 🤲❤️' },
            { text: 'عملت روتين السكين كير وشربت قهوة مظبوط قبل المذاكرة 🧴☕', reply: 'يا سلام على الدلع والروقان! تستاهلي كل خير يا حبيبتي 💕' },
            { text: 'مستنياكي في المدرج الصبح نقعد سوا مع روضه وساره ونور 🎓', reply: 'حاضر يا قمر هجيبلك معايا شوكولاتة كمان 🍫🥰' },
            { text: 'ادعيلي أخلص المنهج وأجيب امتياز السنة دي 🤲', reply: 'إنتِ قدها يا حبيبه وهتطلعي الأولى على الدفعة إن شاء الله ✨' }
        ]
    },
    nour: {
        name: 'نور ✨',
        msgs: [{ from: 'them', text: 'حبيبه، هنراجع سوا قبل امتحان الميدتيرم في المدرج؟ 📝' }],
        replies: [
            { text: 'أكيد يا نور! معايا الملخصات وبنك الأسئلة وهنراجع سوا 📚', reply: 'أحلى شلة في جامعة القاهرة كلها! ربنا يوفقنا يا رب 🎓✨' },
            { text: 'يوسف ساعدني في تلخيص الجزء الصعب وهبعتهولك 💻', reply: 'تسلم إيدك وإيد البشمهندس يوسف! ❤️' },
            { text: 'إيه رأيك نشتري المحاضرات الجديدة من المكتبة قبل المدرج؟', reply: 'تمام هنتقابل قدام مكتبة المحاضرات الساعة 9 👍' },
            { text: 'شكراً على تشجيعك ليا دايماً يا نور 💕', reply: 'إحنا أخوات يا حبيبه ونجاحك نجاحنا كلنا! 💐' }
        ]
    },
    motherInLaw: {
        name: 'ماما بسمه 💐',
        msgs: [{ from: 'them', text: 'إزيك يا حبيبه يا بنتي الغالية؟ عاملة إيه وإزاي يوسف وعمر وسلمى؟ 💐❤️' }],
        replies: [
            { text: 'الحمد لله يا ماما بسمه، بنسلم عليكي كلنا ووحشتينا أوي ❤️', reply: 'ربنا يسعدكم ويبارك في بيتكم يا حبيبه، دايماً مشرفانا! 🤲💕' },
            { text: 'يوسف بيسلم عليكي وهنجيبلك حلويات وإحنا خارجين النهاردة 🍰', reply: 'يا حبيبتي كفاية سؤالك عليا، ربنا يوفقك وتبقي أكبر دكتورة! 💐' },
            { text: 'يوسف النهاردة فرحني بورد وشوكولاتة وربنا يباركلك في تربيته 🌹', reply: 'ما هو بيحبك يا حبيبه وما يرضاش يزعلك أبداً، ربنا يهنيكم ببعض ❤️' },
            { text: 'مستنيينك تنورينا على الغداء الأسبوع ده يا ماما بسمه 🍲', reply: 'إن شاء الله جايالكم قريب أوي يا غالية! 💐' }
        ]
    },
    father: {
        name: 'بابا مجدي 📐',
        msgs: [{ from: 'them', text: 'إزيك يا حبيبه يا بنتي؟ خلصت الحصة في المدرسة وجاي في الطريق على البيت 📐❤️' }],
        replies: [
            { text: 'ما تنساش ميعاد دواء الضغط والأكل يا بابا! 💊🍽️', reply: 'حاضر يا دكتورة حبيبه، أخدته عشان خاطرك ربنا يبارك فيكي ❤️' },
            { text: 'عملتلك قهوتك المظبوط وماما منى مستنياك على الغداء ☕🍲', reply: 'تسلم إيدكم يا أغلى حاجة في حياتي! 🤲❤️' },
            { text: 'لو ضهرك تعبك من الوقفة في المدرسة ماما منى هتدلكهولك 💆‍♂️', reply: 'ربنا يخليكم ليا يا حبيبه وميحرمنيش من حنيتكم أبداً ❤️' }
        ]
    },
    mostafa: {
        name: 'مصطفى 👦',
        msgs: [{ from: 'them', text: 'يا حبيبه! أنا مصطفى، خلصت المدرسة وعدّيت جنب بقالة العياط، أجيبلك حاجة للبيت وأنا راجع؟ 🛍️😊' }],
        replies: [
            { text: 'تسلم يا مصطفى يا حبيب أختك! هاتلنا لبن وبن للقهوة ☕🛍️', reply: 'فوراً يا أحلى أخت! خمس دقايق وأكون عندك في البيت 🏃‍♂️❤️' },
            { text: 'ذاكرت درس الرياضة بتاع بابا ولا لسه يا مصطفى؟ 📐', reply: 'حليت كل المسائل والواجب كمان وبابا شكرني في الفصل! 💪✨' },
            { text: 'يوسف مستنيك في ركن البرمجة يوريك أداة جديدة في محراب 💻', reply: 'بجد؟! جاي جري أتعلم منه البرمجة! 🚀' }
        ]
    },
    abdelrahman: {
        name: 'عبد الرحمن 🧢',
        msgs: [{ from: 'them', text: 'حبيبه! أنا عبد الرحمن، رسمت مع سلمى وجبت عيش بلدي سخن من الفرن، تحبي أعملك فنجان قهوة؟ ☕🧢' }],
        replies: [
            { text: 'يا روح أختك يا عبد الرحمن! أيوه اعملي قهوة مظبوط ☕❤️', reply: 'أحلى فنجان قهوة بوشّ من إيد عبد الرحمن لدكتورة العيلة! 🥰' },
            { text: 'شاطر يا عبد الرحمن، خلي بالك من مذاكرتك في المدرسة 🎒', reply: 'حاضر يا حبيبه! هطلع الأول السنة دي إن شاء الله 🌟' },
            { text: 'روح العب كورة مع عمر ومصطفى في نادي العياط بعد المذاكرة ⚽', reply: 'يا سلااام! أنا حارس المرمى بتاعهم النهاردة! 🧤⚽' }
        ]
    }
};

/* =========================================================================
   4. GAME STATE & AUTO-SAVE PERSISTENCE
   ========================================================================= */
const SAVE_KEY = 'ayyat_habiba_yusuf_v6';

const DEFAULT_STATE = {
    activeScene: 'street',
    uniSubView: 'campus',
    activeOutingId: 1,
    speed: 1,
    timeMinutes: 360,
    dayIndex: 0,
    dayOfMonth: 1,
    month: 0,
    year: 2026,
    totalDays: 1,
    weatherIdx: 0,
    money: 3200,
    energy: 100,
    happiness: 88,
    baraka: 55,
    academic: 12,
    exp: 10,
    stage: 'student',
    stageStartYear: 2026,
    outfitId: 'p1',
    tasbihCount: 0,
    prayersDone: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    duhaDone: false,
    qiyamDone: false,

    // Father (مجدي شعبان) Daily Math Lesson & Care
    fatherBpMedDone: false,
    fatherMealReminderDone: false,
    fatherBackAche: false,
    fatherMassagedToday: false,
    fatherMode: 'home_math',
    visitedSchoolToday: false,
    mathLessonIdx: 0,

    // Couple (حبيبه ويوسف) Quarrel & Reconciliation
    coupleQuarrel: null, // null or { reason: string, initiator: 'yusuf' | 'habiba' }
    rosesReceivedCount: 0,
    sweetWordsGivenToday: false,

    // Coffee & Skincare
    selectedCoffeeStyle: 'مظبوط',
    coffeeServedToday: false,
    coffeeRequestedToday: false,
    skincareStepsDone: [],
    skincareDoneToday: false,
    skincareBonusNextDay: false,

    // Mosque, Mihrab Company, Separate Brothers (Mustafa & Abdelrahman) & 4 Seasons
    mosqueImam: 'magdy', // 'magdy' | 'yusuf'
    currentSurahIdx: 17, // Starts at سورة الكهف (index 17)
    mosqueWorshippers: 62,
    mihrabOwned: ['m1'],
    mihrabCollectedToday: false,
    visitedMihrabToday: false,
    kidsDroppedAtSchoolToday: false,
    mostafaSchoolToday: false,
    abdelrahmanSchoolToday: false,
    mostafaErrandToday: false,
    abdelrahmanErrandToday: false,
    seasonPrepDone: false,

    // Full Living World Expansion (Multi-Hero + Market + Train Station + Club/Clinic)
    activeHero: 'habiba',
    marketBoughtToday: false,
    clubPlayedToday: false,
    clinicCheckedToday: false,

    // Daily Flags
    outingDoneToday: false,
    cookedDish: null,
    servedMealToday: false,
    tidiedToday: false,
    studiedToday: false,
    workedWithHusbandToday: false,
    commutedToday: false,
    errandDoneToday: false,
    artSoldToday: false,
    animalCollectedToday: false,
    attendedLectureToday: false,
    lectureNotesCount: 0,
    completedCourses: [],
    strayAnimal: null,
    visitors: { brother: false, sister: false, relative: null },
    relativeRotationIdx: 0,
    plots: [
        { crop: 'wheat',  progress: 2, ready: true },
        { crop: 'clover', progress: 1, ready: true },
        { crop: 'corn',   progress: 1, ready: false },
        { crop: null,     progress: 0, ready: false },
        { crop: null,     progress: 0, ready: false },
        { crop: null,     progress: 0, ready: false }
    ],
    selectedCrop: 'wheat',
    animals: { chickens: true, ducks: false, pigeons: false, sheep: false, cows: false },
    house: { kitchen: false, aiOffice: false, artStudio: false, acFurniture: false, fence: false, floor2: false, floor3: false },
    stories: [],
    usedEventIndices: [],
    examQuestionIdx: 0,
    unreadMsgs: 2,
    logs: ['بدأت حكاية عالم العياط الكامل — حبيبه مجدي ويوسف وكل العيلة (الإصدار 11.0)!']
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
let activeActivity = { type: null, timer: 0, maxTimer: 260, label: '' };
let travelState = { active: false, progress: 0 };
let pendingUniOuting = false;
let currentWardrobeTab = 'pants';
let currentChatContact = 'husband';
let chatHistory = JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS));

function saveState() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ state, chatHistory })); } catch (e) {}
}
function loadState() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const s = parsed.state || parsed;
        state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), s);
        state.animals = Object.assign({}, DEFAULT_STATE.animals, s.animals || {});
        state.house = Object.assign({}, DEFAULT_STATE.house, s.house || {});
        state.prayersDone = Object.assign({}, DEFAULT_STATE.prayersDone, s.prayersDone || {});
        state.visitors = Object.assign({}, DEFAULT_STATE.visitors, s.visitors || {});
        if (!Array.isArray(state.skincareStepsDone)) state.skincareStepsDone = [];
        if (parsed.chatHistory) chatHistory = Object.assign(JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS)), parsed.chatHistory);
    } catch (e) {}
}

function addLog(msg) {
    const stamp = `[${DAYS_AR[state.dayIndex]} ${state.dayOfMonth} ${MONTHS_AR[state.month]} ${state.year}]`;
    state.logs.unshift(`${stamp} ${msg}`);
    if (state.logs.length > 80) state.logs.pop();
}
function showToast(msg) {
    const el = document.getElementById('canvas-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden', 'toast-visible');
    void el.offsetWidth;
    el.classList.add('toast-visible');
    clearTimeout(window._toastT);
    window._toastT = setTimeout(() => el.classList.add('hidden'), 3400);
}

function getOutfit() { return WARDROBE.find(o => o.id === state.outfitId) || WARDROBE[0]; }
function getTodayMathLesson() { return DAILY_MATH_LESSONS[state.mathLessonIdx % DAILY_MATH_LESSONS.length]; }
function hasAcademicCoat() { return state.stage === 'ta' || state.stage === 'doctor'; }
function isUniDay() { return state.dayIndex === 1 || state.dayIndex === 4; }
function getCareerRank() {
    if (state.stage === 'student')  return { short: 'طالبة',  full: 'طالبة بجامعة القاهرة' };
    if (state.stage === 'grad2028') return { short: 'خريجة',  full: 'خريجة 2028 (دراسات عليا)' };
    if (state.stage === 'ta')       return { short: 'معيدة',  full: 'معيدة بجامعة القاهرة ومزارعة' };
    return { short: 'دكتورة', full: 'الصبح دكتورة وبليل مزارعة' };
}
function formatClock(mins) {
    const h24 = Math.floor(mins / 60) % 24, m = Math.floor(mins % 60);
    return `${String(h24 % 12 === 0 ? 12 : h24 % 12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${h24 >= 12 ? 'م' : 'ص'}`;
}
function getDayPhaseLabel(mins) {
    if (mins < 330) return 'الفجر';
    if (mins < 450) return 'الشروق';
    if (mins < 885) return 'الظهر';
    if (mins < 1050) return 'العصر';
    if (mins < 1155) return 'المغرب';
    return 'الليل';
}

/* =========================================================================
   5. TIME ENGINE, DAILY MATH LESSON, EXCITING DAILY SCENARIOS & QUARRELS
   ========================================================================= */
function setGameSpeed(spd) {
    state.speed = spd;
    [1, 1.5, 3, 6].forEach(s => { const el = document.getElementById(`speed-${s}`); if (el) el.classList.toggle('active', s === spd); });
    AudioEngine.click(); showToast(`تم ضبط سرعة اليوم على ${spd}x`); saveState();
}
function skipEntireDay() { AudioEngine.click(); startNewDay(true); }

function getCurrentSeason() {
    const m = state.month;
    if (SEASONS.winter.months.includes(m)) return SEASONS.winter;
    if (SEASONS.spring.months.includes(m)) return SEASONS.spring;
    if (SEASONS.summer.months.includes(m)) return SEASONS.summer;
    return SEASONS.autumn;
}
function getCurrentSurah() {
    const idx = ((state.currentSurahIdx || 0) % ALL_114_SURAHS.length + ALL_114_SURAHS.length) % ALL_114_SURAHS.length;
    return ALL_114_SURAHS[idx];
}
function resetCameraZoom() {
    const zb = document.getElementById('zoom-banner');
    if (zb) zb.classList.add('hidden');
}

function startNewDay(wasSkipped = false) {
    if (wasSkipped) {
        let autoInc = 0;
        FARM_ANIMALS.forEach(a => { if (state.animals[a.id]) autoInc += Math.round(a.income * 0.65); });
        if (autoInc > 0) state.money += autoInc;
    }

    const prevSeason = getCurrentSeason().id;
    state.timeMinutes = 285;
    state.totalDays++;
    state.dayIndex = (state.dayIndex + 1) % 7;
    state.dayOfMonth += 10;
    if (state.dayOfMonth > 30) { state.dayOfMonth -= 30; state.month++; if (state.month >= 12) { state.month = 0; state.year++; } }

    const season = getCurrentSeason();
    if (season.id !== prevSeason) {
        state.seasonPrepDone = false;
        showToast(`دخل علينا فصل ${season.name}! جهّزي البيت واللبس المناسب للفصل 🌿`);
    }
    // Realistic Winter Rain & Seasonal Weather!
    if (Math.random() < season.rainChance) {
        state.weatherIdx = 3; // مطر!
    } else {
        state.weatherIdx = Math.floor(Math.random() * 3);
    }

    // Rotate Math Lesson, Mosque Surah & Imam
    state.mathLessonIdx = (state.mathLessonIdx + 1) % DAILY_MATH_LESSONS.length;
    state.currentSurahIdx = (state.currentSurahIdx + 1) % ALL_114_SURAHS.length;
    state.mosqueImam = state.totalDays % 2 === 0 ? 'yusuf' : 'magdy';
    state.mosqueWorshippers = 54 + Math.floor(Math.random() * 24); // 54 - 77 worshippers

    state.prayersDone = { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };
    state.duhaDone = false; state.qiyamDone = false;
    state.fatherBpMedDone = false; state.fatherMealReminderDone = false;
    state.fatherMassagedToday = false; state.fatherBackAche = Math.random() < 0.36;
    state.fatherMode = (state.dayIndex === 6) ? 'farm' : (state.totalDays % 2 === 0 ? 'school' : 'home_math');
    state.visitedSchoolToday = false;
    state.mihrabCollectedToday = false; state.visitedMihrabToday = false;
    state.kidsDroppedAtSchoolToday = false;
    state.mostafaSchoolToday = false; state.abdelrahmanSchoolToday = false;
    state.mostafaErrandToday = false; state.abdelrahmanErrandToday = false;
    state.marketBoughtToday = false; state.clubPlayedToday = false; state.clinicCheckedToday = false;
    state.sweetWordsGivenToday = false;
    state.coffeeServedToday = false; state.coffeeRequestedToday = false;
    state.skincareStepsDone = []; state.skincareDoneToday = false;
    state.outingDoneToday = false;
    state.cookedDish = null; state.servedMealToday = false; state.tidiedToday = false;
    state.studiedToday = false; state.workedWithHusbandToday = false;
    state.commutedToday = false; state.errandDoneToday = false;
    state.artSoldToday = false; state.animalCollectedToday = false; state.attendedLectureToday = false;
    state.visitors = { brother: false, sister: false, relative: null };

    const energyGain = state.skincareBonusNextDay ? 65 : 45;
    if (state.skincareBonusNextDay) { state.happiness = Math.min(100, state.happiness + 6); state.skincareBonusNextDay = false; }
    state.energy = Math.min(100, state.energy + energyGain);
    state.unreadMsgs = Math.min(5, (state.unreadMsgs || 0) + 1);

    state.plots.forEach(p => { if (p.crop && !p.ready) { p.progress++; if (p.progress >= CROPS[p.crop].growDays) p.ready = true; } });

    maybeSpawnStray();
    triggerUniqueDailyEvent();
    checkAcademicMilestones();
    updateUI();
}

/* --- COUPLE QUARREL & RECONCILIATION SYSTEM (حبيبه ويوسف) --- */
function openCoupleModal() {
    const body = document.getElementById('couple-modal-body');
    const desc = document.getElementById('couple-status-desc');
    if (state.coupleQuarrel) {
        desc.textContent = `💔 خناقة لطيفة: ${state.coupleQuarrel.reason}`;
        body.innerHTML = `
            <div class="bg-rose-50 border-2 border-rose-300 rounded-2xl p-3 text-right">
                <div class="font-black text-sm text-rose-900 mb-1">الموقف الحالي بين حبيبه ويوسف:</div>
                <p class="text-xs text-gray-700 leading-relaxed">${state.coupleQuarrel.reason}</p>
            </div>
            <div class="bg-pink-50 border-2 border-pink-200 rounded-2xl p-3">
                <div class="font-black text-xs text-pink-950 mb-2">🌹 1. يوسف يجي يصالح حبيبه بالورد والشوكولاتة:</div>
                <div class="flex flex-col gap-1.5">
                    <button onclick="yusufReconcilesHabiba('ورد بلدي أحمر وشوكولاتة فاخرة')" class="game-btn bg-rose-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">🌹🍫 يجيبلها بوكيه ورد بلدي وشوكولاتة ويقولها "حقك عليا يا حبيبه قلبي"</button>
                    <button onclick="yusufReconcilesHabiba('شوكولاتة وكلام رومانسي وفسحة')" class="game-btn bg-pink-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">🍫🚗 يصالحها بشوكولاتة ويعزمها على فسحة في العياط</button>
                </div>
            </div>
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3">
                <div class="font-black text-xs text-indigo-950 mb-2">💬 2. أو حبيبه تروح تصالح يوسف (يكفيه بس كلمة حلوة منها!):</div>
                <div class="flex flex-col gap-1.5">
                    <button onclick="habibaReconcilesYusuf('ما أقدرش على زعلك أبداً يا يوسف، إنت سندي وكل دنيتي ❤️')" class="game-btn bg-indigo-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">❤️ "ما أقدرش على زعلك أبداً يا يوسف، إنت سندي وكل دنيتي"</button>
                    <button onclick="habibaReconcilesYusuf('عملتلك قهوتك المظبوط وجايه أقولك ربنا يخليك ليا يا حبيبي ☕❤️')" class="game-btn bg-teal-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">☕ "عملتلك قهوتك المظبوط وجايه أقولك ربنا يخليك ليا يا حبيبي"</button>
                    <button onclick="habibaReconcilesYusuf('ابتسم بقى يا أحلى مبرمج في الدنيا، الدنيا ما تحلاش غير بضحكتك ✨')" class="game-btn bg-amber-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">✨ "ابتسم بقى يا أحلى مبرمج في الدنيا، الدنيا ما تحلاش غير بضحكتك"</button>
                </div>
            </div>`;
    } else {
        desc.textContent = `❤️ الأجواء جميلة بين حبيبه ويوسف! (إجمالي باقات الورد والشوكولاتة: ${state.rosesReceivedCount})`;
        body.innerHTML = `
            <div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3">
                <div class="font-black text-xs text-rose-950 mb-2">🌹 مفاجأة من يوسف لحبيبه (ورد وشوكولاتة):</div>
                <button onclick="yusufReconcilesHabiba('بوكيه ورد أحمر وعلبة شوكولاتة')" class="game-btn w-full bg-rose-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">🌹🍫 يوسف يهدي حبيبه ورد وشوكولاتة بدون مناسبة (+12 سعادة)</button>
            </div>
            <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3">
                <div class="font-black text-xs text-indigo-950 mb-2">💬 قولي ليوسف كلمة حلوة (بيفرح أوي بأقل كلمة منك!):</div>
                <div class="flex flex-col gap-1.5">
                    <button onclick="habibaReconcilesYusuf('ربنا يباركلي فيك يا يوسف يا أحلى زوج وأحن سند ❤️')" class="game-btn bg-indigo-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">❤️ "ربنا يباركلي فيك يا يوسف يا أحلى زوج وأحن سند"</button>
                    <button onclick="habibaReconcilesYusuf('فخورة بيك وبشغلك في الذكاء الاصطناعي ومساعدتك ليا دايماً 💻❤️')" class="game-btn bg-purple-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">💻 "فخورة بيك وبشغلك ومساعدتك ليا دايماً"</button>
                    <button onclick="habibaReconcilesYusuf('تعالى نخرج نتمشى في العياط سوا النهاردة 🚗❤️')" class="game-btn bg-emerald-600 text-white py-2 px-3 rounded-xl text-xs font-extrabold">🚗 "تعالى نخرج نتمشى في العياط سوا النهاردة"</button>
                </div>
            </div>`;
    }
    document.getElementById('couple-modal').classList.remove('hidden');
}

function yusufReconcilesHabiba(gift) {
    state.coupleQuarrel = null;
    state.rosesReceivedCount++;
    state.happiness = Math.min(100, state.happiness + 15);
    state.baraka = Math.min(100, state.baraka + 5);
    setActivity('reconcile', 300);
    closeModal('couple-modal');
    switchScene('house');
    AudioEngine.love();
    showToast(`يوسف صالح حبيبه بـ ${gift} وابتسامتها نورت البيت! 🌹🍫❤️`);
    addLog(`يوسف قدّم لحبيبه ${gift} وصالحها بحب.`);
    updateUI();
}

function habibaReconcilesYusuf(sweetWord) {
    state.coupleQuarrel = null;
    state.sweetWordsGivenToday = true;
    state.happiness = Math.min(100, state.happiness + 14);
    state.baraka = Math.min(100, state.baraka + 6);
    setActivity('reconcile', 300);
    closeModal('couple-modal');
    switchScene('house');
    AudioEngine.love();
    showToast(`يوسف فرح أوي بكلمتك الحلوة وقالك: "كلمة واحدة منك يا حبيبه تنسيني الدنيا كلها!" ❤️✨`);
    addLog(`حبيبه صالحت يوسف بكلمة حلوة: "${sweetWord}"`);
    updateUI();
}

function triggerUniqueDailyEvent() {
    // Friday: Older sister منه + husband + 2 kids (أحمد وأنس)
    if (state.dayIndex === 6) {
        state.visitors.sister = true;
        openEventModal(
            'زيارة الجمعة الأسبوعية',
            'أختكِ منه وجوزها وأحمد وأنس منورين البيت!',
            'النهاردة الجمعة، وأختكِ الكبيرة منه جت تزوركم ومعاها جوزها وولادها الاتنين أحمد وأنس بيلعبوا مع عمر وسلمى في الصالة!',
            [
                { text: 'ضيافة فطير مشلتت وعسل وقهوة (-80 ج.م، +12 سعادة، +5 بركة)', action: () => { state.money = Math.max(0, state.money - 80); state.happiness = Math.min(100, state.happiness + 12); state.baraka = Math.min(100, state.baraka + 5); AudioEngine.celebrate(); closeModal('event-modal'); } },
                { text: 'تنظيم مسابقة رسم لسلمى وأحمد وأنس (+10 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 10); closeModal('event-modal'); } },
                { text: 'قعدة شاي بالنعناع وحكايات العيلة (+8 سعادة، +6 طاقة)', action: () => { state.happiness = Math.min(100, state.happiness + 8); state.energy = Math.min(100, state.energy + 6); closeModal('event-modal'); } }
            ]
        );
        return;
    }

    // Twice a week (Monday & Thursday): ONE rotating Aunt or Uncle visits
    if (state.dayIndex === 2 || state.dayIndex === 5) {
        const rel = AUNTS_AND_UNCLES[state.relativeRotationIdx % AUNTS_AND_UNCLES.length];
        state.relativeRotationIdx++;
        state.visitors.relative = rel;
        openEventModal(
            'زيارة عائلية (خالات وأعمام)',
            `${rel.name} في زيارة لبيت العيلة!`,
            `${rel.name}: "${rel.greeting}"`,
            [
                { text: `ضيافة قهوة مظبوط وحلويات شرقية لـ ${rel.name} (-50 ج.م، +12 سعادة، +6 بركة)`, action: () => { state.money = Math.max(0, state.money - 50); state.happiness = Math.min(100, state.happiness + 12); state.baraka = Math.min(100, state.baraka + 6); AudioEngine.celebrate(); addLog(`زيارة ${rel.name} وضيافة كريمة.`); closeModal('event-modal'); } },
                { text: 'قعدة دافئة وكوباية شاي بالنعناع من المزرعة (+8 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 8); closeModal('event-modal'); } },
                { text: 'إهداء خضار طازة من محصول مزرعة العياط (+10 بركة)', action: () => { state.baraka = Math.min(100, state.baraka + 10); AudioEngine.sparkle(); closeModal('event-modal'); } }
            ]
        );
        return;
    }

    const lesson = getTodayMathLesson();
    const pool = [
        // Cute Quarrel #1: Yusuf got busy coding -> reconciles with roses & chocolate OR Habiba gives sweet word
        () => {
            state.coupleQuarrel = { reason: 'يوسف اندمج أوي في كود الذكاء الاصطناعي ونسي يرد على حبيبه ساعة كاملة، فحبيبه زعلت منه شوية!' };
            openEventModal(
                '💔 خناقة لطيفة بين حبيبه ويوسف',
                'حبيبه زعلت شوية من يوسف!',
                'يوسف اندمج أوي في شغل البرمجة على اللابتوب ونسي يشرب القهوة معاكي! دلوقتي بيبصلك بكسوف وعايز يصالحك، وإنتِ كمان ممكن تصالحيه بكلمة حلوة!',
                [
                    { text: '🌹🍫 يوسف يروح يجيبلك بوكيه ورد أحمر وشوكولاتة فاخرة ويصالحك (+15 سعادة)', action: () => { closeModal('event-modal'); yusufReconcilesHabiba('بوكيه ورد بلدي وشوكولاتة فاخرة'); } },
                    { text: '❤️ تروحي إنتِ تصالحيه بكلمة حلوة: "ولا يهمك يا يوسف، تعبك عشاننا بالدنيا" (+14 سعادة، +6 بركة)', action: () => { closeModal('event-modal'); habibaReconcilesYusuf('ولا يهمك يا يوسف، تعبك عشاننا بالدنيا'); } },
                    { text: '🚗 تدلعي عليه وتقوليله: "هسامحك بس تعزمني على فسحة في العياط النهاردة!"', action: () => { state.coupleQuarrel = null; closeModal('event-modal'); openOutingModal(); } }
                ]
            );
        },
        // Cute Quarrel #2: Cute jealousy from Yusuf -> Habiba melts his heart with a sweet word!
        () => {
            state.coupleQuarrel = { reason: 'يوسف غيران شوية عشان الكل في الجامعة والعيلة بيشيد بنجاح حبيبه وشياكتها، فمكشر تكشيرة لطيفة!' };
            openEventModal(
                '❤️ غيرة وخناقة لطيفة',
                'يوسف غيران شوية ومكشر تكشيرة لطيفة!',
                'يوسف بيقولك بغيرة لطيفة: "ماشي يا ست الدكتورة، الجامعة والمزرعة واخدينك مني!" — هو بيحبك جداً ويكفيه بس كلمة حلوة منك!',
                [
                    { text: '💬 "إنت أهم واحد في حياتي يا يوسف ونجاحي كله بفضل دعمك ليا" (+15 سعادة)', action: () => { closeModal('event-modal'); habibaReconcilesYusuf('إنت أهم واحد في حياتي يا يوسف'); } },
                    { text: '☕ "تعالى أعملك قهوتك المظبوط بإيدي وأقعد معاك" (+12 سعادة، +5 بركة)', action: () => { closeModal('event-modal'); habibaReconcilesYusuf('عملتلك قهوتك المظبوط بإيدي'); } },
                    { text: '🌹 يوسف يضحك فجأة ويطلعلك شوكولاتة ووردة كان مخبيهم ورا ضهره! (+16 سعادة)', action: () => { closeModal('event-modal'); yusufReconcilesHabiba('وردة وشوكولاتة مخبية ورا ضهره'); } }
                ]
            );
        },
        // Daily Exciting Math Lesson Story for الأستاذ مجدي شعبان
        () => {
            openEventModal(
                '📐 درس اليوم لأستاذ مجدي شعبان',
                `مراجعة اليوم: ${lesson.title}`,
                `أستاذ مجدي شعبان النهاردة بيشرح لطلابه درس "${lesson.title}" (${lesson.eq1}) بكل حماس، والطلاب منبهرين بطريقة شرحه السهلة!`,
                [
                    { text: 'تقديم قهوة مظبوط لبابا وتذكيره بدواء الضغط (+140 ج.م، +10 سعادة، +6 بركة)', action: () => { state.money += 140; state.fatherBpMedDone = true; state.happiness = Math.min(100, state.happiness + 10); state.baraka = Math.min(100, state.baraka + 6); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'تنظيم أوراق المراجعة للطلاب مع بابا (+8 خبرة، +100 ج.م)', action: () => { state.exp += 8; state.money += 100; AudioEngine.coin(); closeModal('event-modal'); } },
                    { text: 'زيارة بابا في المدرسة والاطمئنان عليه 🏫', action: () => { closeModal('event-modal'); switchScene('school'); } }
                ]
            );
        },
        // Brother Karim's Funny Lunch Raid
        () => {
            state.visitors.brother = true;
            openEventModal(
                'زيارة الأخ الكبير كريم 🍗',
                'كريم جه على ريحة الأكل وبيقول هاكل وأمشي!',
                'أخوكِ كريم دخل بيضحك: "يا حبيبه أنا عديت أسلم بس... بس لو ماما منى عاملة محشي أو ملوخية مش هكسفكم طبعاً!"',
                [
                    { text: 'تجهيز أحلى صينية غداء لكريم (-90 ج.م، +12 سعادة)', action: () => { state.money = Math.max(0, state.money - 90); state.happiness = Math.min(100, state.happiness + 12); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'تهزري معاه وتطلبي منه يشتري شوكولاتة لسلمى وعمر (+8 سعادة، +50 ج.م)', action: () => { state.happiness = Math.min(100, state.happiness + 8); state.money += 50; closeModal('event-modal'); } },
                    { text: 'تعمليله فنجان قهوة زيادة يقعد يحكي معاكم شوية (+10 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 10); closeModal('event-modal'); } }
                ]
            );
        },
        // Relative Wedding
        () => {
            openEventModal(
                'فرح ومناسبة سعيدة 🎉',
                'فرح كبير عند قرايب العيلة في العياط!',
                'العيلة كلها معزومة النهاردة على فرح مبهج، ويوسف بيقولك: "اختاري أشيك طقم محتشم من الدولاب عشان تنوري الفرح يا حبيبه!"',
                [
                    { text: 'حضور الفرح وتقديم النقوط مع يوسف (-200 ج.م، +18 سعادة)', action: () => { state.money = Math.max(0, state.money - 200); state.happiness = Math.min(100, state.happiness + 18); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'افتحي الدولاب تختاري طقم جديد قبل الفرح 👗', action: () => { closeModal('event-modal'); openWardrobeModal(); } },
                    { text: 'نبارك لهم ونرجع للمذاكرة والمزرعة (+6% أكاديمي)', action: () => { state.academic = Math.min(100, state.academic + 6); closeModal('event-modal'); } }
                ]
            );
        },
        // Salma's Art Competition
        () => {
            openEventModal(
                'مفاجأة سلمى الرسامة 🎨',
                'سلمى شاركت بلوحتها في مسابقة الرسم بالمدرسة!',
                'بنتكِ سلمى رسمت لوحة رائعة لنخل العياط وبيت العيلة وفازت بالمركز الأول في مسابقة المدرسة!',
                [
                    { text: 'نروح مكتبة العياط نجيب لها ألوان جديدة (+15 سعادة، +180 ج.م جائزة)', action: () => { state.money += 180; state.happiness = Math.min(100, state.happiness + 15); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'نعلق اللوحة في الصالة ونحتفل بتورتة مع يوسف وعمر (+14 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 14); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'ننشر صورة اللوحة على واتساب لروضه وساره وماما بسمه (+10 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 10); closeModal('event-modal'); } }
                ]
            );
        },
        // Omar's Smart Irrigation Idea
        () => {
            openEventModal(
                'ابتكار عمر في المزرعة 🌱',
                'عمر ويوسف صمموا نظام ري ذكي للمزرعة!',
                'ابنكِ عمر خلص مذاكرته وساعد يوسف في عمل جدول ري ذكي للأراضي الزراعية خلى المحاصيل تنضج بسرعة البرق!',
                [
                    { text: 'إنضاج كل المحاصيل المزروعة فوراً! (+10 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 10); state.plots.forEach(p => { if (p.crop) p.ready = true; }); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'مكافأة عمر بحكاية وقعدة لطيفة (+12 سعادة، +8 خبرة)', action: () => { state.happiness = Math.min(100, state.happiness + 12); state.exp += 8; closeModal('event-modal'); } }
                ]
            );
        },
        // Mama Basma's Surprise Gift
        () => {
            openEventModal(
                'مفاجأة ماما بسمه 💐',
                'حماتكِ ماما بسمه بعتتلك هدية جميلة!',
                'ماما بسمه اتصلت تدعيلك وبعتت مع يوسف علبة حلويات شرقية وشوكولاتة وقالت: "دي لحبيبه عشان تعبها في الجامعة والبيت!"',
                [
                    { text: 'الاتصال بماما بسمه وشكرها بحب (+14 سعادة، +8 بركة، +15 طاقة)', action: () => { state.happiness = Math.min(100, state.happiness + 14); state.baraka = Math.min(100, state.baraka + 8); state.energy = Math.min(100, state.energy + 15); AudioEngine.celebrate(); closeModal('event-modal'); } },
                    { text: 'نكلمها على واتساب حالاً 📱', action: () => { closeModal('event-modal'); currentChatContact = 'motherInLaw'; openPhoneModal(); } }
                ]
            );
        },
        // Outing Invitation from Yusuf
        () => {
            openEventModal(
                'فسحة العياط مع يوسف 🚗',
                'يوسف عازمكِ على خروجة النهاردة!',
                'يوسف: "يا حبيبه، إيه رأيك نسيب كل حاجة ساعة ونخرج نتمشى في العياط؟ اختاري أي مكان من الـ 15 مكان اللي بتحبيهم!"',
                [
                    { text: 'يلا بينا! افتح قائمة 15 مكان في العياط 🚗', action: () => { closeModal('event-modal'); openOutingModal(); } },
                    { text: 'نخليها بعد ما نطمن على بابا مجدي وماما منى (+8 سعادة)', action: () => { state.happiness = Math.min(100, state.happiness + 8); closeModal('event-modal'); } }
                ]
            );
        },
        // University Friends Study Challenge
        () => {
            openEventModal(
                'تحدي المذاكرة — جامعة القاهرة 🎓',
                'روضه وساره وحنين ونور عاملين تحدي مراجعة!',
                'صحابك في جامعة القاهرة بيتحدوكِ تخلصوا فصل كامل النهاردة وتشاركوا في الكورس المجاني الجديد!',
                [
                    { text: 'قبول التحدي والمذاكرة بحماس (+12% أكاديمي، +10 خبرة)', action: () => { state.academic = Math.min(100, state.academic + 12); state.exp += 10; AudioEngine.celebrate(); checkAcademicMilestones(); closeModal('event-modal'); } },
                    { text: 'فتح الكورسات المجانية للتسجيل فوراً 🎓', action: () => { closeModal('event-modal'); openCoursesModal(); } }
                ]
            );
        }
    ];

    if (state.usedEventIndices.length >= pool.length) state.usedEventIndices = [];
    const avail = pool.map((_, i) => i).filter(i => !state.usedEventIndices.includes(i));
    const pick = avail[Math.floor(Math.random() * avail.length)];
    state.usedEventIndices.push(pick);
    pool[pick]();
}

function maybeSpawnStray() {
    const chance = state.house.fence ? 0.08 : 0.28;
    if (!state.strayAnimal && Math.random() < chance) {
        const type = Math.random() < 0.5 ? 'dog' : 'cat';
        state.strayAnimal = { type, x: 0.48, fleeing: false };
        if (type === 'dog') AudioEngine.bark(); else AudioEngine.meow();
    }
}

function checkAcademicMilestones() {
    if (state.stage === 'student' && state.year >= 2028 && state.academic >= 80) {
        state.stage = 'grad2028'; state.stageStartYear = state.year; state.academic = 15; state.happiness = 100;
        AudioEngine.celebrate();
        openEventModal('🎓 التخرج 2028', 'مبروك التخرج يا حبيبه مجدي 2028!',
            'ألف مبروك التخرج من جامعة القاهرة بتفوق وسط فرحة بابا مجدي وماما منى ويوسف وماما بسمه وروضه وساره وحنين ونور! أمامكِ سنة دراسة لتصبحي معيدة.',
            [{ text: 'الحمد لله! نكمل مشوار المعيدة', action: () => closeModal('event-modal') }]);
        addLog(`تخرجت حبيبه مجدي من جامعة القاهرة عام ${state.year}!`);
    } else if (state.stage === 'grad2028' && state.year >= state.stageStartYear + 1 && state.academic >= 85) {
        state.stage = 'ta'; state.stageStartYear = state.year; state.academic = 15; state.money += 1200;
        AudioEngine.celebrate();
        openEventModal('🎓 معيدة بجامعة القاهرة', 'تعيين حبيبه مجدي معيدة بالبالطو الأبيض!',
            'أصبحتِ رسمياً "معيدة" بجامعة القاهرة وارتديتِ البالطو الأبيض الأكاديمي! أمامكِ سنتان للدكتوراه.',
            [{ text: 'يا رب لك الحمد! إلى الدكتوراه', action: () => closeModal('event-modal') }]);
        addLog('تعيين حبيبه مجدي معيدة بجامعة القاهرة وارتداء البالطو الأبيض.');
    } else if (state.stage === 'ta' && state.year >= state.stageStartYear + 2 && state.academic >= 90) {
        state.stage = 'doctor'; state.academic = 100; state.money += 2500; state.happiness = 100;
        AudioEngine.celebrate();
        openEventModal('🏆 الدكتوراه', 'مبروك الدكتوراه يا دكتورة حبيبه مجدي!',
            'حققتِ الحلم الكبير: الصبح دكتورة في مدرجات جامعة القاهرة، وبليل مزارعة أصيلة في العياط!',
            [{ text: 'احتفال كبير مع العيلة!', action: () => closeModal('event-modal') }]);
        addLog('حصلت حبيبه مجدي على الدكتوراه! الصبح دكتورة وبليل مزارعة.');
    }
}

/* =========================================================================
   6. SCENE SWITCHING & UI RENDERING
   ========================================================================= */
function switchScene(scene) {
    state.activeScene = scene;
    resetCameraZoom();
    ['street', 'house', 'mihrab', 'mosque', 'farm', 'market', 'station', 'club', 'school', 'travel', 'uni', 'worship', 'outing'].forEach(sc => {
        const btn = document.getElementById(`scene-btn-${sc}`);
        if (btn) btn.classList.toggle('active', sc === scene);
    });
    AudioEngine.click();
    updateUI();
}
function setUniSubView(sub) { state.uniSubView = sub; AudioEngine.click(); updateUI(); }

function updateUI() {
    const rank = getCareerRank(), outfit = getOutfit(), season = getCurrentSeason();
    const heroNames = {
        habiba: 'حبيبه مجدي',
        yusuf: 'يوسف (مؤسس محراب)',
        magdy: 'أستاذ مجدي شعبان',
        mostafa: 'مصطفى (أخو حبيبه)',
        abdelrahman: 'عبد الرحمن (أخو حبيبه)',
        omar: 'عمر (بطل المزرعة)',
        salma: 'سلمى (الرسامة)'
    };
    const heroBadges = { habiba: rank.short, yusuf: 'مبرمج', magdy: 'مدرس', mostafa: 'طالب', abdelrahman: 'طالب', omar: 'فلاح', salma: 'رسامة' };
    const curHero = state.activeHero || 'habiba';
    document.getElementById('hud-rank-badge').textContent = heroBadges[curHero] || rank.short;
    document.getElementById('hud-heroine-title').textContent = curHero === 'habiba' ? rank.full : `تلعب الآن بشخصية: ${heroNames[curHero]}`;
    ['habiba', 'yusuf', 'magdy', 'mostafa', 'abdelrahman', 'omar', 'salma'].forEach(h => {
        const hb = document.getElementById(`hero-btn-${h}`);
        if (hb) hb.classList.toggle('active', h === curHero);
    });
    const qBtnEl = document.getElementById('btn-quality');
    if (qBtnEl) {
        qBtnEl.textContent = qualityMode2D === 'high' ? '🎨 HD' : '📱 خفيف';
    }
    const s8dBtn = document.getElementById('btn-8d');
    if (s8dBtn) s8dBtn.textContent = AudioEngine.enabled8D ? '🎧 8D' : '🔊 عادي';
    const sBadge = document.getElementById('hud-season-badge');
    if (sBadge) sBadge.textContent = season.name;
    document.getElementById('hud-weather-badge').textContent = WEATHERS[state.weatherIdx].label;
    document.getElementById('hud-phase-badge').textContent = getDayPhaseLabel(state.timeMinutes);
    document.getElementById('hud-date').textContent = `${DAYS_AR[state.dayIndex]}، ${state.dayOfMonth} ${MONTHS_AR[state.month]} ${state.year}`;
    document.getElementById('hud-clock').textContent = formatClock(state.timeMinutes);

    document.getElementById('hud-money').textContent = state.money.toLocaleString('ar-EG');
    document.getElementById('hud-energy').textContent = Math.round(state.energy);
    document.getElementById('hud-happiness').textContent = Math.round(state.happiness);
    document.getElementById('hud-baraka').textContent = Math.round(state.baraka);
    document.getElementById('hud-academic').textContent = Math.round(state.academic);
    document.getElementById('hud-exp').textContent = Math.round(state.exp);

    const badge = document.getElementById('phone-badge');
    if (badge) {
        if (state.unreadMsgs > 0) { badge.textContent = state.unreadMsgs; badge.classList.remove('hidden'); }
        else badge.classList.add('hidden');
    }

    const qBtn = document.getElementById('btn-quarrel-alert');
    if (qBtn) qBtn.classList.toggle('hidden', !state.coupleQuarrel);

    const bpBtn = document.getElementById('btn-father-bp');
    if (bpBtn) {
        bpBtn.disabled = state.fatherBpMedDone;
        bpBtn.textContent = state.fatherBpMedDone ? '✅ أخذ دواء الضغط' : '💊 تذكير دواء ضغط بابا';
        bpBtn.classList.toggle('animate-urgent', !state.fatherBpMedDone && state.timeMinutes >= 480);
    }
    const mealBtn = document.getElementById('btn-father-meal');
    if (mealBtn) {
        mealBtn.disabled = state.fatherMealReminderDone;
        mealBtn.textContent = state.fatherMealReminderDone ? '✅ أكل بابا بانتظام' : '🍽️ تذكير أكل بابا مجدي';
        mealBtn.classList.toggle('animate-urgent', !state.fatherMealReminderDone && state.timeMinutes >= 780);
    }
    const backBtn = document.getElementById('btn-father-back');
    if (backBtn) backBtn.classList.toggle('hidden', !(state.fatherBackAche && !state.fatherMassagedToday));

    const catNames = { pants: 'حجاب وبنطلون فضفاض', dress: 'دريس واسع وطرحة', khimar: 'خمار طويل وملحفة' };
    document.getElementById('canvas-outfit-label').textContent = `👗 ${outfit.name} (${season.wear})${hasAcademicCoat() ? ' + البالطو الأبيض' : ''}`;

    const activeOuting = AYYAT_OUTINGS.find(o => o.id === state.activeOutingId) || AYYAT_OUTINGS[0];
    const lesson = getTodayMathLesson();
    const imamName = state.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';
    const sceneLabels = {
        street:  'الشارع وبيت العيلة ومكتب محراب — مركز العياط',
        house:   'داخل بيت العيلة — مجدي شعبان، ماما منى، يوسف، عمر وسلمى',
        mihrab:  'شركة ومكتب «محراب» للأدوات الرقمية — يوسف',
        mosque:  `مسجد العياط الكبير (${state.mosqueWorshippers || 62} مصلّياً) — الإمام ${imamName} يقرأ سورة ${getCurrentSurah()}`,
        farm:    'المزرعة الكبيرة — حقول وحيوانات وطيور العياط',
        market:  'سوق العياط الكبير — خضار، عطارة، فرن بلدي، وأقمشة محتشمة',
        station: 'محطة قطار العياط — خط الجيزة والقاهرة والصعيد',
        club:    'نادي وعيادة العياط — رياضة للأولاد وفحص صحي للعائلة',
        school:  `مدرسة مستر مجدي — درس اليوم: ${lesson.title}`,
        travel:  'طريق السفر — من العياط إلى جامعة القاهرة',
        uni:     state.uniSubView === 'hall' ? 'مدرج جامعة القاهرة الكبير (200 طالب) — مع روضه وساره وحنين ونور' : 'حرم جامعة القاهرة بالقبة ومكتبة شراء المحاضرات',
        worship: 'ركن العبادة الخاص بحبيبه — الضحى، قيام الليل، والسبحة',
        outing:  `فسحة العياط مع يوسف: ${activeOuting.name}`
    };
    document.getElementById('canvas-scene-label').textContent = sceneLabels[state.activeScene] || '';

    const pBar = document.getElementById('prayers-bar');
    pBar.innerHTML = PRAYERS.map(p => {
        const done = state.prayersDone[p.id];
        const isNow = state.timeMinutes >= p.startMin && state.timeMinutes <= p.endMin;
        const cls = done ? 'bg-emerald-600 text-white border-emerald-400'
            : (isNow ? 'bg-amber-400 text-amber-950 border-yellow-200 animate-urgent' : 'bg-white/10 text-amber-100 border-white/15');
        return `<button onclick="performObligatoryPrayer('${p.id}')" ${done ? 'disabled' : ''} class="px-2 py-1 rounded-lg text-[11px] font-extrabold border ${cls}">${done ? '✅' : '🕌'} ${p.name}</button>`;
    }).join('');

    const btnCommute = document.getElementById('btn-commute');
    if (isUniDay() && state.timeMinutes < 960 && !state.commutedToday) {
        btnCommute.classList.remove('hidden');
        btnCommute.textContent = hasAcademicCoat() ? '🚗 محاضراتي بجامعة القاهرة' : '🚌 سفر لجامعة القاهرة';
    } else btnCommute.classList.add('hidden');

    const btnStray = document.getElementById('btn-shoo-stray');
    if (state.strayAnimal && !state.strayAnimal.fleeing) {
        btnStray.classList.remove('hidden');
        btnStray.textContent = `😱 الحقوني! ${state.strayAnimal.type === 'dog' ? 'كلب' : 'قطة'} في الشارع!`;
    } else btnStray.classList.add('hidden');

    const banner = document.getElementById('status-banner-text');
    if (state.strayAnimal && !state.strayAnimal.fleeing) {
        banner.innerHTML = `<span class="text-rose-700">😱 فيه ${state.strayAnimal.type === 'dog' ? 'كلب' : 'قطة'} في الشارع! نادي يوسف أو بابا مجدي لإبعاده فوراً!</span>`;
    } else if (state.coupleQuarrel) {
        banner.innerHTML = `<span class="text-rose-700">💔 خناقة لطيفة مع يوسف! افتحي "🌹 حبيبه ويوسف" عشان يصالحك بورد وشوكولاتة أو تصالحيه بكلمة حلوة!</span>`;
    } else if (state.fatherBackAche && !state.fatherMassagedToday) {
        banner.innerHTML = `<span class="text-rose-700">💆‍♂️ ضهر بابا مجدي شعبان تاعبه شوية النهاردة! خلي ماما منى تدلّك ضهره بحنية.</span>`;
    } else if (!state.fatherBpMedDone && state.timeMinutes >= 480) {
        banner.innerHTML = `<span class="text-teal-800">💊 تذكير مهم: فكّري بابا مجدي شعبان بميعاد دواء الضغط الآن!</span>`;
    } else if (!state.skincareDoneToday && state.timeMinutes >= 1140) {
        banner.innerHTML = `<span class="text-fuchsia-800">🧴 وقت المساء! اعملي روتين السكين كير قبل النوم عشان تصحي بنشاط بكرة!</span>`;
    } else {
        banner.textContent = `🏡 يوم جديد في العياط (${WEATHERS[state.weatherIdx].label}) — درس أ. مجدي اليوم: ${lesson.title}`;
    }

    renderScenePanel();
    saveState();
}

function renderScenePanel() {
    const panel = document.getElementById('scene-panel-content');
    const title = document.getElementById('panel-title');
    const lesson = getTodayMathLesson();
    const season = getCurrentSeason();

    if (state.activeScene === 'street') {
        title.textContent = `🏘️ الشارع والعياط (${season.name}) — مصطفى، عبد الرحمن، مكتب محراب، والمسجد`;
        panel.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2">
                <div class="bg-amber-50 border-2 border-amber-300 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-amber-950">👦 مصطفى (أخو حبيبه)</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">شاطر في الرياضة وبيتعلم برمجة من يوسف ويجيب طلبات البقالة!</div></div>
                    <div class="flex gap-1">
                        <button onclick="dropBrotherAtSchool('mostafa')" ${state.mostafaSchoolToday ? 'disabled' : ''} class="game-btn flex-1 bg-teal-600 text-white py-1.5 rounded-xl text-[10.5px] font-extrabold">${state.mostafaSchoolToday ? '✅ في المدرسة' : '🏫 مدرسته'}</button>
                        <button onclick="sendSiblingsErrand('mostafa')" ${state.mostafaErrandToday ? 'disabled' : ''} class="game-btn flex-1 bg-amber-600 text-white py-1.5 rounded-xl text-[10.5px] font-extrabold">${state.mostafaErrandToday ? '✅ جاب الطلبات' : '🛍️ البقالة'}</button>
                    </div>
                </div>
                <div class="bg-sky-50 border-2 border-sky-300 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-sky-950">🧢 عبد الرحمن (أخو حبيبه)</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">حارس مرمى النادي وبيجيب العيش البلدي السخن وطلبات البيت!</div></div>
                    <div class="flex gap-1">
                        <button onclick="dropBrotherAtSchool('abdelrahman')" ${state.abdelrahmanSchoolToday ? 'disabled' : ''} class="game-btn flex-1 bg-cyan-700 text-white py-1.5 rounded-xl text-[10.5px] font-extrabold">${state.abdelrahmanSchoolToday ? '✅ في المدرسة' : '🏫 مدرسته'}</button>
                        <button onclick="sendSiblingsErrand('abdelrahman')" ${state.abdelrahmanErrandToday ? 'disabled' : ''} class="game-btn flex-1 bg-sky-600 text-white py-1.5 rounded-xl text-[10.5px] font-extrabold">${state.abdelrahmanErrandToday ? '✅ جاب العيش' : '🍞 الفرن والطلبات'}</button>
                    </div>
                </div>
                <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-indigo-950">💻 مكتب «محراب» جنب البيت</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">عدّي على يوسف في شركته للأدوات الرقمية وخديله قهوة!</div></div>
                    <button onclick="switchScene('mihrab')" class="game-btn bg-indigo-600 text-white py-1.5 rounded-xl text-xs font-extrabold">ادخلي مكتب محراب 💻</button>
                </div>
                <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-emerald-950">🕌 المسجد الكبير بالعياط</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">ابعتي كل اللي في البيت يصلوا جماعة وسط +60 مصلّي!</div></div>
                    <button onclick="sendFamilyToMosque()" class="game-btn bg-emerald-700 text-white py-1.5 rounded-xl text-xs font-extrabold">إرسال العيلة للمسجد 🕌</button>
                </div>
                <div class="bg-teal-50 border-2 border-teal-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-teal-950">${season.name} — استعدادات الفصل</div>
                    <div class="text-[11px] text-gray-600 mt-0.5">${season.prep}</div></div>
                    <button onclick="doSeasonPrep()" ${state.seasonPrepDone ? 'disabled' : ''} class="game-btn bg-teal-600 text-white py-1.5 rounded-xl text-xs font-extrabold">${state.seasonPrepDone ? '✅ البيت جاهز للفصل' : 'تنفيذ استعدادات الفصل ✨'}</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'mihrab') {
        title.textContent = '💻 شركة ومكتب «محراب» للأدوات الرقمية — يوسف (بجوار البيت الكبير)';
        const owned = state.mihrabOwned || ['m1'];
        const toolsHtml = MIHRAB_TOOLS.map(tl => {
            const has = owned.includes(tl.id);
            return `<div class="bg-indigo-50/75 border ${has ? 'border-emerald-400' : 'border-indigo-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div><div class="font-extrabold text-xs text-indigo-950">${tl.name}</div><div class="text-[11px] text-gray-600">${tl.desc} (${tl.daily} ج.م/يوم)</div></div>
                ${has ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ متاح للبيع</span>` : `<button onclick="launchMihrabTool('${tl.id}')" class="game-btn bg-indigo-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">إطلاق (${tl.cost} ج.م)</button>`}
            </div>`;
        }).join('');
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 bg-slate-900 text-white rounded-2xl p-3">
                <div><div class="font-black text-sm text-sky-300">شركة محراب — أدوات يوسف الرقمية والذكاء الاصطناعي</div>
                <div class="text-xs text-slate-300 mt-0.5">حبيبه عدّت على يوسف في المكتب تباركله وتجيبله فنجان قهوة مظبوط!</div></div>
                <div class="flex flex-wrap gap-1.5">
                    <button onclick="visitYusufAtMihrab()" ${state.visitedMihrabToday ? 'disabled' : ''} class="game-btn bg-amber-500 text-stone-950 px-3 py-1.5 rounded-xl text-xs font-black">${state.visitedMihrabToday ? '✅ عدّيتِ عليه اليوم' : '☕ قدمي ليوسف قهوة في المكتب'}</button>
                    <button onclick="collectMihrabSales()" ${state.mihrabCollectedToday ? 'disabled' : ''} class="game-btn bg-emerald-500 text-stone-950 px-3 py-1.5 rounded-xl text-xs font-black">${state.mihrabCollectedToday ? '✅ تم تحصيل المبيعات' : '💰 تحصيل مبيعات أدوات محراب'}</button>
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2">${toolsHtml}</div>`;
    } else if (state.activeScene === 'mosque') {
        const imamName = state.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';
        const surahIdx = ((state.currentSurahIdx || 0) % ALL_114_SURAHS.length + ALL_114_SURAHS.length) % ALL_114_SURAHS.length;
        const surahName = ALL_114_SURAHS[surahIdx];
        title.textContent = `🕌 مسجد العياط الكبير (${state.mosqueWorshippers || 62} مصلّياً) — الإمام: ${imamName} يقرأ سورة ${surahName} (${surahIdx + 1}/114)`;
        const surahOptions = ALL_114_SURAHS.map((s, i) => `<option value="${i}" ${i === surahIdx ? 'selected' : ''}>${i + 1}. سورة ${s}</option>`).join('');
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 bg-emerald-50 border-2 border-emerald-300 rounded-2xl p-3">
                <div>
                    <div class="font-black text-sm text-emerald-950">البيت كله في المسجد وسط ${state.mosqueWorshippers || 62} مصلّي!</div>
                    <div class="text-xs text-emerald-800 mt-0.5">الإمام الآن: <b>${imamName}</b> — يقرأ <b>سورة ${surahName}</b> (رقم ${surahIdx + 1} من 114 سورة)</div>
                </div>
                <div class="flex flex-wrap items-center gap-1.5">
                    <select onchange="selectMosqueSurah(this.value)" class="border-2 border-emerald-400 rounded-xl px-2.5 py-1.5 text-xs font-extrabold bg-white text-emerald-950">${surahOptions}</select>
                    <button onclick="switchMosqueImam()" class="game-btn bg-teal-700 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">🔄 تبديل الإمام (مجدي / يوسف)</button>
                    <button onclick="sendFamilyToMosque()" class="game-btn bg-emerald-600 text-white px-3.5 py-1.5 rounded-xl text-xs font-extrabold">🕌 إقامة صلاة الجماعة الآن</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'house') {
        title.textContent = '🏠 داخل بيت العيلة — الحياة اليومية، حبيبه ويوسف، القهوة، السكين كير، وتطوير الشقة';
        const upgradesHtml = HOUSE_UPGRADES.map(u => {
            const owned = state.house[u.id];
            return `<div class="bg-amber-50/75 border ${owned ? 'border-emerald-400' : 'border-amber-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div><div class="font-extrabold text-xs text-amber-950">${u.name}</div><div class="text-[11px] text-gray-600">${u.desc}</div></div>
                ${owned ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ مكتمل</span>` : `<button onclick="buyHouseUpgrade('${u.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">${u.cost} ج.م</button>`}
            </div>`;
        }).join('');
        panel.innerHTML = `
            <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-9 gap-1.5 mb-3">
                <button onclick="openCoupleModal()" class="game-btn bg-rose-600 text-white p-2 rounded-xl text-xs font-extrabold">🌹 مع يوسف<br><span class="font-normal opacity-90">ورد/كلمة حلوة</span></button>
                <button onclick="openCoffeeModal()" class="game-btn bg-amber-800 text-white p-2 rounded-xl text-xs font-extrabold">☕ القهوة<br><span class="font-normal opacity-90">اعملي أو اطلبي</span></button>
                <button onclick="openSkincareModal()" class="game-btn bg-fuchsia-600 text-white p-2 rounded-xl text-xs font-extrabold">🧴 سكين كير<br><span class="font-normal opacity-90">روتين المساء</span></button>
                <button onclick="openKitchenModal()" class="game-btn bg-orange-600 text-white p-2 rounded-xl text-xs font-extrabold">🍲 المطبخ<br><span class="font-normal opacity-90">34 أكلة مصرية</span></button>
                <button onclick="tidyHouseWithMom()" ${state.tidiedToday ? 'disabled' : ''} class="game-btn bg-amber-600 text-white p-2 rounded-xl text-xs font-extrabold">🧹 ترويق الشقة<br><span class="font-normal opacity-90">مع ماما منى</span></button>
                <button onclick="studyAtDesk()" ${state.studiedToday ? 'disabled' : ''} class="game-btn bg-sky-600 text-white p-2 rounded-xl text-xs font-extrabold">📖 مذاكرة<br><span class="font-normal opacity-90">+10% أكاديمي</span></button>
                <button onclick="workWithHusband()" ${state.workedWithHusbandToday ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white p-2 rounded-xl text-xs font-extrabold">💻 شغل يوسف<br><span class="font-normal opacity-90">ذكاء اصطناعي</span></button>
                <button onclick="sellDaughterArt()" ${(!state.house.artStudio || state.artSoldToday) ? 'disabled' : ''} class="game-btn bg-pink-600 text-white p-2 rounded-xl text-xs font-extrabold">🎨 لوحة سلمى<br><span class="font-normal opacity-90">${state.house.artStudio ? '+220 ج.م' : 'ابني المرسم'}</span></button>
                <button onclick="inviteMennaFamily()" class="game-btn bg-purple-700 text-white p-2 rounded-xl text-xs font-extrabold">👨‍👩‍👦‍👦 زيارة منه<br><span class="font-normal opacity-90">${state.visitors.sister ? 'أحمد وأنس هنا!' : 'اعزمي أحمد وأنس'}</span></button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">${upgradesHtml}</div>`;
    } else if (state.activeScene === 'school') {
        title.textContent = `🏫 مدرسة الأستاذ مجدي شعبان — درس اليوم: ${lesson.title}`;
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 bg-teal-50 border-2 border-teal-200 rounded-2xl p-3">
                <div>
                    <div class="font-black text-sm text-teal-950">موضوع الحصة اليوم: ${lesson.title}</div>
                    <div class="text-xs text-gray-700 mt-0.5">المعادلة على السبورة: <b>${lesson.eq1}</b> — ${lesson.eq2}</div>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button onclick="visitFatherAtSchool()" ${state.visitedSchoolToday ? 'disabled' : ''} class="game-btn bg-teal-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">${state.visitedSchoolToday ? '✅ سلمتِ على بابا اليوم' : '☕ قدمي لبابا قهوة وسندوتش (+12 سعادة، +8 بركة)'}</button>
                    <button onclick="remindFatherBpMed()" ${state.fatherBpMedDone ? 'disabled' : ''} class="game-btn bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">${state.fatherBpMedDone ? '✅ أخذ دواء الضغط' : '💊 فكّريه بدواء الضغط'}</button>
                    <button onclick="switchScene('house')" class="game-btn bg-amber-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">🏠 العودة لبيت العيلة</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'farm') {
        title.textContent = '🌾 المزرعة الكبيرة — حبيبه، مجدي شعبان، يوسف، وعمر';
        const cropBtns = Object.values(CROPS).map(c => `
            <button onclick="selectCrop('${c.id}')" class="game-btn px-2.5 py-1 rounded-xl text-xs font-bold border-2 ${state.selectedCrop === c.id ? 'bg-amber-600 text-white border-amber-800' : 'bg-amber-50 text-amber-950 border-amber-200'}">${c.name} (${c.cost} ⬅️ ${c.sell})</button>`).join('');
        const animalCards = FARM_ANIMALS.map(a => {
            const owned = state.animals[a.id];
            return `<div class="bg-amber-50/80 border ${owned ? 'border-emerald-400' : 'border-amber-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div><div class="font-extrabold text-xs text-amber-950">${a.name}</div><div class="text-[11px] text-gray-600">${a.desc} (${a.income} ج.م/يوم)</div></div>
                ${owned ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ متوفر</span>` : `<button onclick="buyAnimal('${a.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">${a.cost} ج.م</button>`}
            </div>`;
        }).join('');
        panel.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-2 mb-2.5"><div class="flex flex-wrap gap-1.5">${cropBtns}</div><div class="flex gap-1.5"><button onclick="harvestAllReady()" class="game-btn bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">🌾 حصاد الجاهز</button><button onclick="collectAnimalProducts()" ${state.animalCollectedToday ? 'disabled' : ''} class="game-btn bg-orange-500 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">🥚 جمع إنتاج الحيوانات</button></div></div><div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">${animalCards}</div>`;
    } else if (state.activeScene === 'travel') {
        title.textContent = '🚌 طريق السفر — من مركز العياط إلى جامعة القاهرة';
        panel.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-3 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3"><div><div class="font-black text-sm text-indigo-950">رحلة الطريق الزراعي نحو الجيزة وجامعة القاهرة</div><div class="text-xs text-gray-700 mt-0.5">${travelState.active ? 'الميكروباص في الطريق الآن... روضه وساره وحنين ونور مستنيينك في المدرج!' : 'ابدئي رحلة السفر أو ارجعي للعياط.'}</div></div><div class="flex gap-2"><button onclick="startCommute()" ${travelState.active ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🚌 السفر لجامعة القاهرة</button><button onclick="switchScene('street')" class="game-btn bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🏘️ العودة للعياط</button></div></div>`;
    } else if (state.activeScene === 'uni') {
        title.textContent = state.uniSubView === 'hall' ? '🎓 مدرج جامعة القاهرة الكبير (200 طالب) — حبيبه مع روضه وساره وحنين ونور' : '🏛️ جامعة القاهرة بالقبة — مكتبة شراء المحاضرات والكورسات المجانية';
        const toggleBar = `<div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-amber-200"><div class="flex gap-1.5"><button onclick="setUniSubView('campus')" class="game-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${state.uniSubView === 'campus' ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-950'}">🏛️ الحرم ومكتبة المحاضرات</button><button onclick="setUniSubView('hall')" class="game-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${state.uniSubView === 'hall' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-950'}">🎓 مدرج المحاضرات (200 طالب)</button></div><div class="flex items-center gap-2 text-xs font-bold text-indigo-950"><span>الملازم: <b>${state.lectureNotesCount}</b></span><span>•</span><span>الشهادات: <b>${state.completedCourses.length}/${FREE_COURSES.length}</b></span><button onclick="openCoursesModal()" class="game-btn bg-purple-600 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">📜 الكورسات المجانية</button></div></div>`;
        if (state.uniSubView === 'campus') {
            panel.innerHTML = `${toggleBar}<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${PRINT_SHOP_ITEMS.map(item => `<div class="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center justify-between gap-2"><div><div class="font-extrabold text-xs text-amber-950">📚 ${item.name}</div><div class="text-[11px] text-gray-600">${item.desc}</div></div><button onclick="buyLectureItem('${item.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-extrabold shrink-0">${item.cost} ج.م</button></div>`).join('')}</div>`;
        } else {
            panel.innerHTML = `${toggleBar}<div class="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3"><div><div class="font-black text-sm text-indigo-950">${state.stage === 'doctor' ? 'د. حبيبه مجدي تلقي المحاضرة أمام 200 طالب!' : 'حبيبه تجلس وسط 200 طالب مع صحابها المحجبات: روضه، ساره، حنين، ونور'}</div><div class="text-xs text-gray-700 mt-0.5">المرحلة: ${getCareerRank().full} — التقدم الأكاديمي: ${state.academic}%</div></div><div class="flex flex-wrap gap-1.5"><button onclick="attendLecture()" ${state.attendedLectureToday ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">${state.stage === 'doctor' ? '🎓 إلقاء المحاضرة (+650 ج.م)' : '✍️ حضور وتدوين المحاضرة'}</button><button onclick="triggerExamEvent()" class="game-btn bg-purple-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">📝 دخول امتحان (ميد/فاينال)</button></div></div>`;
        }
    } else if (state.activeScene === 'worship') {
        title.textContent = '📿 ركن العبادة الخاص بحبيبه مجدي — الضحى، قيام الليل، والسبحة الإلكترونية';
        panel.innerHTML = `<div class="grid grid-cols-1 md:grid-cols-3 gap-2.5"><div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex flex-col justify-between gap-2"><div><div class="font-black text-sm text-amber-950">☀️ صلاة الضحى</div><div class="text-xs text-gray-600">صلاة الأوابين (+12 بركة، +6 سعادة).</div></div><button onclick="doWorship('duha')" ${state.duhaDone ? 'disabled' : ''} class="game-btn bg-amber-500 text-white py-2 rounded-xl text-xs font-black">${state.duhaDone ? '✅ تمت صلاة الضحى اليوم' : 'أداء صلاة الضحى الآن'}</button></div><div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 flex flex-col justify-between gap-2"><div><div class="font-black text-sm text-indigo-950">🌙 قيام الليل</div><div class="text-xs text-gray-600">سكينة ودعاء (+18 بركة، +8 سعادة).</div></div><button onclick="doWorship('qiyam')" ${state.qiyamDone ? 'disabled' : ''} class="game-btn bg-indigo-800 text-white py-2 rounded-xl text-xs font-black">${state.qiyamDone ? '✅ تم قيام الليل اليوم' : 'أداء قيام الليل الآن'}</button></div><div class="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 flex flex-col justify-between gap-2"><div class="flex items-center justify-between"><div class="font-black text-sm text-teal-950">📿 السبحة الإلكترونية</div><div class="text-lg font-black text-teal-800 bg-white px-3 py-0.5 rounded-xl border border-teal-200" id="inline-tasbih-count">${state.tasbihCount}</div></div><div class="grid grid-cols-2 gap-1.5"><button onclick="doTasbih('سبحان الله وبحمده')" class="game-btn bg-teal-600 text-white py-1.5 rounded-xl text-xs font-black">سبحان الله (+1)</button><button onclick="doTasbih('أستغفر الله العظيم')" class="game-btn bg-emerald-600 text-white py-1.5 rounded-xl text-xs font-black">أستغفر الله (+1)</button></div></div></div>`;
    } else if (state.activeScene === 'outing') {
        const place = AYYAT_OUTINGS.find(o => o.id === state.activeOutingId) || AYYAT_OUTINGS[0];
        title.textContent = `🚗 فسحة حبيبه مجدي ويوسف — ${place.name}`;
        panel.innerHTML = `<div class="flex flex-wrap items-center justify-between gap-3 bg-rose-50 border-2 border-rose-200 rounded-2xl p-3"><div><div class="font-black text-sm text-rose-950">${place.name}</div><div class="text-xs text-gray-700 mt-0.5">${place.quote}</div></div><div class="flex gap-2"><button onclick="openOutingModal()" class="game-btn bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🚗 اختيار مكان آخر (15 مكان)</button><button onclick="switchScene('house')" class="game-btn bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🏠 العودة لبيت العيلة</button></div></div>`;
    } else if (state.activeScene === 'market') {
        title.textContent = '🏪 سوق العياط الكبير — خضار، عطارة، فرن بلدي، وأقمشة محتشمة';
        panel.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-emerald-950">🥕 خضار وتوابل وعيش بلدي</div><div class="text-[11px] text-gray-600">تجهيز طلبات البيت الطازة من الحاج محمود والأسطى رضا (-85 ج.م، +12 سعادة، +8 طاقة)</div></div>
                    <button onclick="buyMarketGroceries()" ${state.marketBoughtToday ? 'disabled' : ''} class="game-btn bg-emerald-600 text-white py-1.5 rounded-xl text-xs font-extrabold">${state.marketBoughtToday ? '✅ تم الشراء اليوم' : 'شراء طلبات السوق'}</button>
                </div>
                <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-amber-950">🌾 بيع محصول المزرعة (بونص +25%)</div><div class="text-[11px] text-gray-600">بِيعي المحاصيل الجاهزة للتجار بسعر أعلى في سوق العياط الكبير!</div></div>
                    <button onclick="sellHarvestBonus()" class="game-btn bg-amber-600 text-white py-1.5 rounded-xl text-xs font-extrabold">بيع الجاهز بسعر السوق 💰</button>
                </div>
                <div class="bg-purple-50 border-2 border-purple-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-purple-950">🧕 ركن الأقمشة والطرح</div><div class="text-[11px] text-gray-600">افتحي الدولاب لاختيار طقم محتشم جديد من 15 طقم!</div></div>
                    <button onclick="openWardrobeModal()" class="game-btn bg-purple-600 text-white py-1.5 rounded-xl text-xs font-extrabold">فتح الدولاب (15 طقماً) 👗</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'station') {
        title.textContent = '🚆 محطة قطار العياط — رحلات الجيزة والقاهرة والصعيد';
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border-2 border-sky-200 rounded-2xl p-3">
                <div><div class="font-black text-sm text-sky-950">القطار السريع جاهز على الرصيف!</div><div class="text-xs text-gray-700 mt-0.5">اسمعي صوت القطار بنظام 8D Spatial وسافري بسرعة لجامعة القاهرة أو جولة في الجيزة!</div></div>
                <div class="flex flex-wrap gap-2">
                    <button onclick="rideExpressTrain('uni')" class="game-btn bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">🚆 سفر سريع لجامعة القاهرة (-25 ج.م)</button>
                    <button onclick="rideExpressTrain('giza')" class="game-btn bg-amber-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">🕌 نزهة سريعة بالجيزة (-45 ج.م)</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'club') {
        title.textContent = '⚽ نادي وعيادة العياط — رياضة للأولاد واطمئنان صحي للعائلة';
        panel.innerHTML = `
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-emerald-950">⚽ ماتش كورة للعائلة</div><div class="text-[11px] text-gray-600">عمر ومصطفى وعبد الرحمن بيلعبوا في الملعب (+16 سعادة، +10 طاقة)</div></div>
                    <button onclick="visitClubFootball()" ${state.clubPlayedToday ? 'disabled' : ''} class="game-btn bg-emerald-600 text-white py-1.5 rounded-xl text-xs font-extrabold">${state.clubPlayedToday ? '✅ لعبنا النهاردة' : 'يلا نلعب! ⚽'}</button>
                </div>
                <div class="bg-teal-50 border-2 border-teal-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-teal-950">🏥 عيادة العياط الصحية</div><div class="text-[11px] text-gray-600">فحص وضغط لبابا مجدي شعبان عند د. هاني (-60 ج.م، +12 بركة)</div></div>
                    <button onclick="visitClinicCheckup()" ${state.clinicCheckedToday ? 'disabled' : ''} class="game-btn bg-teal-600 text-white py-1.5 rounded-xl text-xs font-extrabold">${state.clinicCheckedToday ? '✅ تم الفحص اليوم' : 'فحص صحي الآن 🩺'}</button>
                </div>
                <div class="bg-pink-50 border-2 border-pink-200 rounded-2xl p-2.5 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-xs text-pink-950">🎨 رسم سلمى في النادي</div><div class="text-[11px] text-gray-600">سلمى بترسم الملعب والشجر في الهوا الطلق!</div></div>
                    <button onclick="switchScene('house')" class="game-btn bg-pink-600 text-white py-1.5 rounded-xl text-xs font-extrabold">العودة لبيت العيلة 🏠</button>
                </div>
            </div>`;
    }
}

/* =========================================================================
   7. GAMEPLAY ACTIONS
   ========================================================================= */
function setActivity(type, duration = 260, label = '') { activeActivity = { type, timer: duration, maxTimer: duration, label }; }

// Multi-Hero Switcher & Mobile Quality / 8D Spatial Audio Toggles
function switchHero(heroId) {
    state.activeHero = heroId;
    const msg = {
        habiba:      'أنتِ الآن تلعبين بشخصية حبيبه مجدي — الطبيعة الهادية والجامعة والمزرعة! 🌿',
        yusuf:       'أنت الآن تلعب بشخصية يوسف — شركة محراب للذكاء الاصطناعي والعائلة! 💻',
        magdy:       'أنت الآن تلعب بشخصية أستاذ مجدي شعبان — مدرس الرياضيات والمزرعة والمسجد! 📐',
        mostafa:     'أنت الآن تلعب بشخصية مصطفى — أخو حبيبه الشاطر في الرياضيات والبرمجة! 👦',
        abdelrahman: 'أنت الآن تلعب بشخصية عبد الرحمن — أخو حبيبه وحارس مرمى نادي العياط! 🧢',
        omar:        'أنت الآن تلعب بشخصية عمر — بطل المزرعة والمذاكرة ونادي العياط! 🌱',
        salma:       'أنتِ الآن تلعبين بشخصية سلمى — الرسامة المبدعة الصغيرة! 🎨'
    };
    AudioEngine.click();
    showToast(msg[heroId] || msg.habiba);
    updateUI();
}
function toggle8DAudio() {
    AudioEngine.enabled8D = !AudioEngine.enabled8D;
    if (AudioEngine.enabled8D) AudioEngine.celebrate(); else AudioEngine.click();
    showToast(AudioEngine.enabled8D ? 'تم تشغيل الصوت المكاني 8D (يفضل بسماعات الأذن) 🎧' : 'تم التحويل للصوت العادي 🔊');
    updateUI();
}
function toggleGraphicsQuality() {
    qualityMode2D = qualityMode2D === 'balanced' ? 'high' : 'balanced';
    resizeCanvas();
    AudioEngine.click();
    showToast(qualityMode2D === 'balanced' ? '📱 وضع خفيف وسلس للموبايل (60fps!)' : '🎨 وضع رسومات HD عالية الحدة');
    updateUI();
}

// New Open World District Actions (Market, Station, Club & Clinic)
function buyMarketGroceries() {
    if (state.marketBoughtToday) return;
    if (state.money < 85) return showToast('الرصيد غير كافٍ لشراء طلبات السوق (85 ج.م)');
    state.money -= 85; state.marketBoughtToday = true;
    state.happiness = Math.min(100, state.happiness + 12); state.energy = Math.min(100, state.energy + 8); state.baraka = Math.min(100, state.baraka + 5);
    AudioEngine.coin(); showToast('اشترينا خضار وتوابل وعيش بلدي سخن من سوق العياط! 🥕🍞');
    addLog('تسوق طلبات البيت من سوق العياط الكبير.'); updateUI();
}
function sellHarvestBonus() {
    let gained = 0;
    state.plots.forEach(p => { if (p.crop && p.ready) { gained += Math.round(CROPS[p.crop].sell * 1.25); p.crop = null; p.ready = false; p.progress = 0; } });
    if (gained <= 0) return showToast('لا يوجد محصول جاهز للحصاد والبيع حالياً — ازرع في المزرعة أولاً! 🌾');
    state.money += gained; state.exp += 6; AudioEngine.celebrate();
    showToast(`بعتِ المحصول بسعر السوق (+25% بونص): +${gained} ج.م! 💰`);
    addLog(`بيع محصول المزرعة ببونص سوق العياط (+${gained} ج.م).`); updateUI();
}
function rideExpressTrain(dest) {
    const cost = dest === 'uni' ? 25 : 45;
    if (state.money < cost) return showToast(`الرصيد غير كافٍ لتذكرة القطار (${cost} ج.م)`);
    state.money -= cost; AudioEngine.trainHorn();
    if (dest === 'uni') {
        state.commutedToday = true; state.happiness = Math.min(100, state.happiness + 6);
        showToast('وصلنا بالقطار السريع لجامعة القاهرة بكل راحة! 🚆🏛️');
        addLog('سفر بالقطار السريع من محطة العياط لجامعة القاهرة.');
        switchScene('uni');
    } else {
        state.happiness = Math.min(100, state.happiness + 14); state.exp += 5;
        showToast('جولة سريعة جميلة بالقطار للجيزة ورجعنا مبسوطين! 🚆✨');
        addLog('رحلة سريعة بالقطار إلى الجيزة من محطة العياط.');
        updateUI();
    }
}
function visitClubFootball() {
    if (state.clubPlayedToday) return;
    state.clubPlayedToday = true; state.happiness = Math.min(100, state.happiness + 16); state.energy = Math.min(100, state.energy + 10);
    AudioEngine.celebrate(); showToast('أحلى ماتش كورة في نادي العياط مع عمر ومصطفى وعبد الرحمن! ⚽❤️');
    addLog('يوم رياضي عائلي في نادي العياط.'); updateUI();
}
function visitClinicCheckup() {
    if (state.clinicCheckedToday) return;
    if (state.money < 60) return showToast('الرصيد غير كافٍ للكشف الصحي (60 ج.م)');
    state.money -= 60; state.clinicCheckedToday = true;
    state.fatherBpMedDone = true; state.fatherBackAche = false;
    state.baraka = Math.min(100, state.baraka + 12); state.happiness = Math.min(100, state.happiness + 10);
    AudioEngine.sparkle(); showToast('د. هاني طمّنّا على صحة بابا مجدي شعبان وضغطه ممتاز الحمد لله! 🩺❤️');
    addLog('فحص صحي مطمئن للوالد مجدي شعبان بعيادة العياط.'); updateUI();
}

// Mosque Actions (60+ Worshippers, Magdy & Yusuf as Imam, All 114 Surahs)
function sendFamilyToMosque() {
    state.baraka = Math.min(100, state.baraka + 14);
    state.happiness = Math.min(100, state.happiness + 8);
    setActivity('mosque_pray', 320);
    switchScene('mosque');
    AudioEngine.prayer();
    const imam = state.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';
    showToast(`البيت كله راح المسجد! الإمام ${imam} بيقرأ سورة ${getCurrentSurah()} وسط ${state.mosqueWorshippers || 62} مصلّي 🕌✨`);
    addLog(`صلاة جماعة لكل أهل البيت في مسجد العياط بإمامة ${imam} (سورة ${getCurrentSurah()}).`);
    updateUI();
}
function switchMosqueImam() {
    state.mosqueImam = state.mosqueImam === 'yusuf' ? 'magdy' : 'yusuf';
    AudioEngine.click();
    showToast(`الإمام دلوقتي: ${state.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان'} 🕌`);
    updateUI();
}
function selectMosqueSurah(idx) {
    state.currentSurahIdx = parseInt(idx, 10) || 0;
    AudioEngine.prayer();
    const imam = state.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';
    showToast(`${imam} بيقرأ الآن سورة ${getCurrentSurah()} 📖✨`);
    updateUI();
}

// Yusuf's "Mihrab" Digital Tools Company Actions
function visitYusufAtMihrab() {
    if (state.visitedMihrabToday) return;
    state.visitedMihrabToday = true;
    state.happiness = Math.min(100, state.happiness + 12);
    state.baraka = Math.min(100, state.baraka + 5);
    AudioEngine.love();
    showToast('يوسف فرح أوي لما عدّيتِ عليه في مكتب محراب بالقهوة وقالك: "إنتِ وش السعد على الشركة!" ☕❤️');
    addLog('زيارة حبيبه ليوسف في مكتب شركة محراب للأدوات الرقمية.');
    updateUI();
}
function collectMihrabSales() {
    if (state.mihrabCollectedToday) return;
    const owned = state.mihrabOwned || ['m1'];
    let tot = 0;
    MIHRAB_TOOLS.forEach(t => { if (owned.includes(t.id)) tot += t.daily; });
    state.money += tot;
    state.exp += 6;
    state.mihrabCollectedToday = true;
    AudioEngine.coin();
    showToast(`أرباح مبيعات أدوات شركة «محراب» الرقمية النهاردة: +${tot} ج.م 💻💰`);
    addLog(`تحصيل أرباح شركة محراب للأدوات الرقمية (+${tot} ج.م).`);
    updateUI();
}
function launchMihrabTool(id) {
    const tl = MIHRAB_TOOLS.find(x => x.id === id);
    if (!tl) return;
    if (!Array.isArray(state.mihrabOwned)) state.mihrabOwned = ['m1'];
    if (state.mihrabOwned.includes(id)) return;
    if (state.money < tl.cost) return showToast('الرصيد لسه مش كفاية لإطلاق الأداة دي في محراب!');
    state.money -= tl.cost;
    state.mihrabOwned.push(id);
    state.exp += 12;
    state.happiness = Math.min(100, state.happiness + 10);
    AudioEngine.celebrate();
    showToast(`مبروك ليوسف! أطلق "${tl.name}" في شركة محراب! 🚀💻`);
    addLog(`إطلاق أداة رقمية جديدة في شركة محراب: ${tl.name}.`);
    updateUI();
}

// Individual Brother School Drop-off (مصطفى منفصل وعبد الرحمن منفصل)
function dropBrotherAtSchool(who) {
    const isAbdel = who === 'abdelrahman' || who === FAMILY.abdelrahman;
    if (isAbdel) {
        if (state.abdelrahmanSchoolToday) return;
        state.abdelrahmanSchoolToday = true;
        state.happiness = Math.min(100, state.happiness + 6);
        state.baraka = Math.min(100, state.baraka + 4);
        AudioEngine.celebrate();
        showToast('يوسف وبابا مجدي وصّلوا عبد الرحمن مدرسته الصبح بدري وهو لابس الكاب ومبسوط! 🧢🏫');
        addLog('توصيل عبد الرحمن لمدرسته الصبح.');
    } else {
        if (state.mostafaSchoolToday) return;
        state.mostafaSchoolToday = true;
        state.happiness = Math.min(100, state.happiness + 6);
        state.baraka = Math.min(100, state.baraka + 4);
        AudioEngine.celebrate();
        showToast('يوسف وبابا مجدي وصّلوا مصطفى مدرسته الصبح بدري وراجع معادلات الرياضة! 👦🏫');
        addLog('توصيل مصطفى لمدرسته الصبح.');
    }
    state.kidsDroppedAtSchoolToday = !!(state.mostafaSchoolToday && state.abdelrahmanSchoolToday);
    updateUI();
}
function dropKidsAtSchool() {
    dropBrotherAtSchool('mostafa');
    dropBrotherAtSchool('abdelrahman');
}

// 4 Seasons Preparation
function doSeasonPrep() {
    if (state.seasonPrepDone) return;
    const s = getCurrentSeason();
    state.seasonPrepDone = true;
    state.happiness = Math.min(100, state.happiness + 12);
    state.energy = Math.min(100, state.energy + 15);
    AudioEngine.celebrate();
    showToast(`جهّزتِ البيت لفصل ${s.name}: ${s.prep}! ✨`);
    addLog(`تجهيزات فصل ${s.name} في بيت العيلة.`);
    updateUI();
}

function remindFatherBpMed() {
    if (state.fatherBpMedDone) return;
    state.fatherBpMedDone = true; state.happiness = Math.min(100, state.happiness + 8); state.baraka = Math.min(100, state.baraka + 8);
    AudioEngine.celebrate(); showToast('ربنا يبارك فيكِ يا حبيبه! بابا مجدي أخذ دواء الضغط في ميعاده 💊❤️');
    addLog('تذكير الوالد مجدي شعبان بميعاد دواء الضغط.'); updateUI();
}
function remindFatherMeal() {
    if (state.fatherMealReminderDone) return;
    state.fatherMealReminderDone = true; state.happiness = Math.min(100, state.happiness + 7); state.baraka = Math.min(100, state.baraka + 6);
    AudioEngine.click(); showToast('تمام يا حبيبه! بابا مجدي أكل وجبته الصحية في ميعادها 🍽️❤️');
    addLog('الاهتمام بميعاد أكل الوالد مجدي شعبان.'); updateUI();
}
function massageFatherBack() {
    if (state.fatherMassagedToday) return;
    state.fatherMassagedToday = true; state.fatherBackAche = false;
    state.happiness = Math.min(100, state.happiness + 10); state.baraka = Math.min(100, state.baraka + 8);
    setActivity('massage', 280); switchScene('house'); AudioEngine.celebrate();
    showToast('ماما حبيبتي (منى) دلّكت ضهر بابا مجدي بحنية وبقى زي الفل! 💆‍♂️❤️');
    addLog('ماما منى دلّكت ضهر مجدي شعبان حتى ارتاح.'); updateUI();
}
function visitFatherAtSchool() {
    if (state.visitedSchoolToday) return;
    state.visitedSchoolToday = true; state.happiness = Math.min(100, state.happiness + 12); state.baraka = Math.min(100, state.baraka + 8);
    AudioEngine.celebrate(); showToast(`أستاذ مجدي فرح أوي بزيارتك في المدرسة أثناء درس "${getTodayMathLesson().title}"! 🏫❤️`);
    addLog(`زيارة بابا مجدي في المدرسة أثناء درس ${getTodayMathLesson().title}.`); updateUI();
}

function openCoffeeModal() { selectCoffeeStyle(state.selectedCoffeeStyle || 'مظبوط', true); document.getElementById('coffee-modal').classList.remove('hidden'); }
function selectCoffeeStyle(style, silent = false) {
    state.selectedCoffeeStyle = style;
    ['سادة', 'مظبوط', 'زيادة'].forEach(s => {
        const b = document.getElementById(`cstyle-${s}`);
        if (b) b.className = s === style ? 'game-btn bg-amber-800 text-white py-1.5 rounded-xl text-xs font-extrabold' : 'game-btn bg-amber-100 text-amber-950 py-1.5 rounded-xl text-xs font-extrabold';
    });
    if (!silent) AudioEngine.click();
}
function serveCoffeeTo(person) {
    state.coffeeServedToday = true; state.happiness = Math.min(100, state.happiness + 8); state.baraka = Math.min(100, state.baraka + 5);
    setActivity('coffee', 260); closeModal('coffee-modal'); switchScene('house'); AudioEngine.celebrate();
    showToast(`عملتِ أحلى قهوة ${state.selectedCoffeeStyle} بوشّ وقدمتيها لـ ${person}! ☕❤️`);
    addLog(`عمل وتقديم قهوة ${state.selectedCoffeeStyle} لـ ${person}.`); updateUI();
}
function requestCoffeeFrom(maker) {
    state.coffeeRequestedToday = true; state.energy = Math.min(100, state.energy + 18); state.happiness = Math.min(100, state.happiness + 8);
    setActivity('coffee', 260); closeModal('coffee-modal'); switchScene('house'); AudioEngine.sparkle();
    showToast(`${maker} عملكِ فنجان قهوة ${state.selectedCoffeeStyle} وجابهولكِ لحد عندك! ☕💕`);
    addLog(`${maker} أحضر فنجان قهوة ${state.selectedCoffeeStyle} لحبيبه.`); updateUI();
}

function openSkincareModal() { renderSkincareSteps(); document.getElementById('skincare-modal').classList.remove('hidden'); }
function renderSkincareSteps() {
    document.getElementById('skincare-steps-grid').innerHTML = SKINCARE_STEPS.map(st => {
        const done = state.skincareStepsDone.includes(st.id);
        return `<button onclick="doSkincareStep('${st.id}')" ${done ? 'disabled' : ''} class="game-btn p-2.5 rounded-2xl border-2 text-right ${done ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-950'}">
            <div class="font-black text-xs">${done ? '✅' : '✨'} ${st.name}</div><div class="text-[10px] opacity-80 mt-0.5">${st.desc}</div></button>`;
    }).join('');
    const fin = document.getElementById('btn-finish-skincare'); if (fin) fin.disabled = state.skincareDoneToday;
}
function doSkincareStep(id) {
    if (!state.skincareStepsDone.includes(id)) { state.skincareStepsDone.push(id); AudioEngine.sparkle(); }
    if (state.skincareStepsDone.length === SKINCARE_STEPS.length) completeFullSkincare();
    else { renderSkincareSteps(); saveState(); }
}
function completeFullSkincare() {
    if (state.skincareDoneToday) return;
    state.skincareDoneToday = true; state.skincareBonusNextDay = true;
    state.skincareStepsDone = SKINCARE_STEPS.map(s => s.id);
    state.energy = Math.min(100, state.energy + 25); state.happiness = Math.min(100, state.happiness + 14);
    setActivity('skincare', 300); closeModal('skincare-modal'); switchScene('house'); AudioEngine.celebrate();
    showToast('روتين السكين كير اكتمل! بشرة نضرة ومزاج رائع وطاقة إضافية لبكرة ✨🧴');
    addLog('تنفيذ روتين السكين كير الليلي (غسول، سيروم، مرطب، ماسك).'); updateUI();
}

function openOutingModal() {
    document.getElementById('outing-grid').innerHTML = AYYAT_OUTINGS.map(p => `
        <button onclick="goOnOuting(${p.id})" class="game-btn text-right p-2.5 rounded-2xl border-2 bg-rose-50/70 hover:bg-rose-100 border-rose-200 flex flex-col justify-between gap-1.5">
            <div class="font-black text-xs text-rose-950">${p.id}. ${p.name}</div>
            <div class="flex items-center justify-between text-[10px] font-bold text-gray-600">
                <span>${p.cost === 0 ? 'مجاني 🌿' : p.cost + ' ج.م'}</span>
                <span class="text-rose-700">+${p.hap} سعادة | +${p.eng} طاقة</span>
            </div>
        </button>`).join('');
    document.getElementById('outing-modal').classList.remove('hidden');
}
function goOnOuting(id) {
    const place = AYYAT_OUTINGS.find(o => o.id === id); if (!place) return;
    if (state.money < place.cost) return showToast('الرصيد لا يكفي لهذه الفسحة الآن!');
    state.money -= place.cost; state.happiness = Math.min(100, state.happiness + place.hap); state.energy = Math.min(100, state.energy + place.eng);
    if (place.acadBonus) state.academic = Math.min(100, state.academic + place.acadBonus);
    state.activeOutingId = id; state.outingDoneToday = true;
    closeModal('outing-modal'); switchScene('outing'); AudioEngine.celebrate();
    showToast(place.quote); addLog(`فسحة جميلة مع يوسف في: ${place.name}.`); updateUI();
}

function performObligatoryPrayer(id) {
    if (state.prayersDone[id]) return;
    const p = PRAYERS.find(x => x.id === id);
    state.prayersDone[id] = true; state.baraka = Math.min(100, state.baraka + 8); state.happiness = Math.min(100, state.happiness + 4); state.energy = Math.min(100, state.energy + 6);
    setActivity('praying_cong', 300); switchScene('house'); AudioEngine.prayer();
    showToast(`تقبل الله! صليتم ${p.name} جماعة بإمامة مجدي شعبان 🕌`);
    addLog(`أداء صلاة ${p.name} جماعة بإمامة مجدي شعبان.`); updateUI();
}
function doWorship(type) {
    if (type === 'duha' && !state.duhaDone) { state.duhaDone = true; state.baraka = Math.min(100, state.baraka + 12); state.happiness = Math.min(100, state.happiness + 6); showToast('تقبل الله صلاة الضحى في ركن العبادة! ☀️✨'); addLog('أداء صلاة الضحى.'); }
    else if (type === 'qiyam' && !state.qiyamDone) { state.qiyamDone = true; state.baraka = Math.min(100, state.baraka + 18); state.happiness = Math.min(100, state.happiness + 8); showToast('تقبل الله قيام الليل والدعاء! 🌙✨'); addLog('أداء قيام الليل.'); }
    else return;
    setActivity('worship', 300); AudioEngine.prayer(); switchScene('worship'); updateUI();
}
function doTasbih(phrase) {
    state.tasbihCount++; const el = document.getElementById('inline-tasbih-count'); if (el) el.textContent = state.tasbihCount; AudioEngine.tasbih();
    if (state.tasbihCount % 33 === 0) { state.baraka = Math.min(100, state.baraka + 5); showToast(`ما شاء الله! ${state.tasbihCount} تسبيحة (${phrase}) 📿`); updateUI(); } else saveState();
}

function openWardrobeModal(forOuting = false) {
    pendingUniOuting = forOuting;
    document.getElementById('wardrobe-outing-bar').classList.toggle('hidden', !forOuting);
    document.getElementById('wardrobe-subtitle').textContent = forOuting ? 'اختاري الطقم المحتشم الذي ستخرجين به الآن إلى جامعة القاهرة:' : 'اختاري الطقم المحتشم — يتغير مظهر حبيبه فوراً في كل المشاهد!';
    switchWardrobeTab(getOutfit().cat || currentWardrobeTab);
    document.getElementById('wardrobe-modal').classList.remove('hidden');
    renderWardrobePreview();
}
function switchWardrobeTab(cat) {
    currentWardrobeTab = cat;
    ['pants', 'dress', 'khimar'].forEach(c => {
        const b = document.getElementById(`wtab-${c}`);
        if (b) b.className = c === cat ? 'game-btn flex-1 bg-pink-600 text-white py-2 rounded-xl text-[11px] sm:text-xs font-extrabold' : 'game-btn flex-1 bg-pink-100 text-pink-950 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold';
    });
    document.getElementById('wardrobe-grid').innerHTML = WARDROBE.filter(o => o.cat === cat).map(o => {
        const active = state.outfitId === o.id;
        return `<button onclick="selectOutfit('${o.id}')" class="outfit-card game-btn text-right p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 ${active ? 'bg-pink-50 border-pink-600' : 'bg-white border-amber-200'}">
            <div><div class="font-black text-xs text-amber-950">${o.name}</div><div class="text-[10px] text-gray-500 mt-0.5">${active ? '✅ ترتدينه الآن' : o.desc}</div></div>
            <div class="flex gap-1 shrink-0"><span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.hijab}"></span><span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.top}"></span><span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.bottom}"></span></div>
        </button>`;
    }).join('');
}
function renderWardrobePreview() {
    const pCanvas = document.getElementById('wardrobePreviewCanvas'); if (!pCanvas) return;
    const pCtx = pCanvas.getContext('2d'), w = pCanvas.width, h = pCanvas.height;
    pCtx.clearRect(0, 0, w, h);
    const bg = pCtx.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, '#fff7ed'); bg.addColorStop(1, '#fce7f3');
    pCtx.fillStyle = bg; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(180,83,9,0.12)'; pCtx.beginPath(); pCtx.ellipse(w / 2, h - 26, 52, 13, 0, 0, Math.PI * 2); pCtx.fill();
    drawHuman(pCtx, w / 2, h - 28, 2.35, { isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'idle' });
    document.getElementById('wardrobe-preview-name').textContent = getOutfit().name;
    document.getElementById('wardrobe-preview-coat').textContent = hasAcademicCoat() ? 'مع البالطو الأبيض الأكاديمي' : 'محتشم وأنيق في كل المشاهد';
}
function selectOutfit(id) { state.outfitId = id; AudioEngine.click(); switchWardrobeTab(currentWardrobeTab); renderWardrobePreview(); showToast(`تألقتِ بطقم "${getOutfit().name}" المحتشم! 👗`); updateUI(); }
function prepareOutingForUni() { openWardrobeModal(true); }
function confirmOutingAfterWardrobe() { closeModal('wardrobe-modal'); pendingUniOuting = false; startCommute(); }

function openKitchenModal() {
    const banner = document.getElementById('cooked-dish-banner');
    if (state.cookedDish) { banner.classList.remove('hidden'); document.getElementById('cooked-dish-text').textContent = `🍲 جاهز للتقديم: ${state.cookedDish}`; }
    else banner.classList.add('hidden');
    document.getElementById('kitchen-grid').innerHTML = EGYPTIAN_DISHES.map(dish => `<button onclick="cookDish('${dish}')" class="game-btn bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl p-2 text-xs font-extrabold text-amber-950 text-center">🍲 ${dish}</button>`).join('');
    document.getElementById('kitchen-modal').classList.remove('hidden');
}
function cookDish(dish) { state.cookedDish = dish; state.energy = Math.min(100, state.energy + (state.house.kitchen ? 35 : 22)); setActivity('cooking', 240); AudioEngine.click(); showToast(`طبختِ ${dish} مع ماما منى في المطبخ! 🍲`); openKitchenModal(); updateUI(); }
function serveMealToFamily() {
    if (!state.cookedDish) return;
    const dish = state.cookedDish; state.servedMealToday = true; state.fatherMealReminderDone = true;
    state.happiness = Math.min(100, state.happiness + 12); state.baraka = Math.min(100, state.baraka + 6);
    setActivity('eating', 280); closeModal('kitchen-modal'); switchScene('house'); AudioEngine.celebrate();
    showToast(`قدمتِ ${dish} ليوسف وبابا مجدي شعبان على السفرة: تسلم إيدك يا حبيبه! ❤️🍽️`);
    addLog(`طبخ وتقديم ${dish} ليوسف وبابا مجدي.`); updateUI();
}
function tidyHouseWithMom() { if (state.tidiedToday) return; state.tidiedToday = true; state.energy = Math.max(5, state.energy - 8); state.happiness = Math.min(100, state.happiness + 10); state.baraka = Math.min(100, state.baraka + 5); setActivity('tidying', 260); AudioEngine.click(); showToast('روقتي الشقة مع ماما حبيبتي (منى) وبقت بتلمع! 🧹✨'); addLog('ترويق الشقة مع ماما منى.'); updateUI(); }
function studyAtDesk() { if (state.studiedToday) return; state.studiedToday = true; state.energy = Math.max(5, state.energy - 10); state.academic = Math.min(100, state.academic + 10); setActivity('studying', 260); AudioEngine.click(); showToast('ذاكرتي بتركيز في غرفة المذاكرة (+10% أكاديمي) 📖'); checkAcademicMilestones(); updateUI(); }
function workWithHusband() { if (state.workedWithHusbandToday) return; state.workedWithHusbandToday = true; const inc = state.house.aiOffice ? 590 : 330; state.money += inc; state.exp += 8; state.happiness = Math.min(100, state.happiness + 8); setActivity('working_husband', 260); AudioEngine.coin(); showToast(`اشتغلتِ ومعاكِ يوسف بيساعدكِ (+${inc} ج.م، +8 خبرة) 💻❤️`); addLog(`عمل مشترك مع يوسف في الذكاء الاصطناعي (+${inc} ج.م).`); updateUI(); }

function openPhoneModal() { state.unreadMsgs = 0; switchPhoneTab('chats'); document.getElementById('phone-modal').classList.remove('hidden'); updateUI(); }
function switchPhoneTab(tab) {
    document.getElementById('phone-chats-view').classList.toggle('hidden', tab !== 'chats');
    document.getElementById('phone-stories-view').classList.toggle('hidden', tab !== 'stories');
    document.getElementById('ptab-chats').className = tab === 'chats' ? 'flex-1 py-2 border-b-4 border-white' : 'flex-1 py-2 opacity-75';
    document.getElementById('ptab-stories').className = tab === 'stories' ? 'flex-1 py-2 border-b-4 border-white' : 'flex-1 py-2 opacity-75';
    if (tab === 'chats') renderChats(); else renderStories();
}
function renderChats() {
    document.getElementById('chat-contacts-bar').innerHTML = Object.keys(chatHistory).map(k => `<button onclick="selectContact('${k}')" class="shrink-0 px-2.5 py-1 rounded-full text-xs font-extrabold ${currentChatContact === k ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-950 border border-emerald-200'}">${chatHistory[k].name}</button>`).join('');
    const c = chatHistory[currentChatContact];
    const box = document.getElementById('chat-messages-box');
    box.innerHTML = c.msgs.map(m => `<div class="flex ${m.from === 'me' ? 'justify-start' : 'justify-end'}"><div class="max-w-[84%] px-3 py-1.5 rounded-2xl text-xs font-semibold shadow-sm ${m.from === 'me' ? 'bg-emerald-200 text-stone-900 rounded-tr-none' : 'bg-white text-stone-900 rounded-tl-none'}">${m.text}</div></div>`).join('');
    box.scrollTop = box.scrollHeight;
    document.getElementById('chat-reply-options').innerHTML = c.replies.map((r, i) => `<button onclick="sendChatReply(${i})" class="game-btn bg-emerald-600 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-bold">${r.text}</button>`).join('');
}
function selectContact(k) { currentChatContact = k; AudioEngine.click(); renderChats(); }
function sendChatReply(idx) {
    const c = chatHistory[currentChatContact], r = c.replies[idx];
    c.msgs.push({ from: 'me', text: r.text }); if (c.msgs.length > 35) c.msgs.shift();
    AudioEngine.msg(); renderChats(); saveState();
    setTimeout(() => { c.msgs.push({ from: 'them', text: r.reply }); state.happiness = Math.min(100, state.happiness + 3); AudioEngine.msg(); renderChats(); updateUI(); }, 550);
}
function postStory(type) {
    const text = type === 'funny' ? FUNNY_STORIES[Math.floor(Math.random() * FUNNY_STORIES.length)] : QURAN_STORIES[Math.floor(Math.random() * QURAN_STORIES.length)];
    const reactions = type === 'funny'
        ? ['روضه 😂: متت من الضحك يا حبيبه!', 'ساره وحنين ❤️😂: حرفياً إحنا كل يوم!', 'يوسف 😂❤️: دمك شربات يا أحلى دكتورة!']
        : ['روضه ونور 🤲: اللهم آمين يا رب العالمين', 'ماما بسمه 💐: ربنا يبارك فيكِ يا حبيبه يا بنتي', 'يوسف ❤️: في ميزان حسناتك يا حبيبتي'];
    state.stories.unshift({ type, text, views: 28 + Math.floor(Math.random() * 25), reactions, time: formatClock(state.timeMinutes) });
    if (state.stories.length > 10) state.stories.pop();
    if (type === 'quran') state.baraka = Math.min(100, state.baraka + 5);
    state.happiness = Math.min(100, state.happiness + 5); AudioEngine.celebrate(); renderStories(); updateUI();
}
function renderStories() {
    const feed = document.getElementById('stories-feed');
    if (!state.stories.length) { feed.innerHTML = '<div class="text-center text-xs text-gray-500 py-6">لم تنشري أي إستوري بعد — اختاري إستوري تضحك أو قرآن بالأعلى!</div>'; return; }
    feed.innerHTML = state.stories.map(st => `<div class="rounded-2xl p-3 text-white shadow-md ${st.type === 'funny' ? 'bg-gradient-to-br from-amber-500 to-rose-600' : 'bg-gradient-to-br from-teal-700 to-emerald-900'}"><div class="text-xs font-black leading-relaxed mb-2">${st.text}</div><div class="text-[10px] opacity-90 flex justify-between border-t border-white/20 pt-1.5 mb-1.5"><span>👁️ ${st.views} مشاهدة</span><span>${st.time}</span></div><div class="space-y-1">${st.reactions.map(r => `<div class="bg-black/25 rounded-lg px-2 py-1 text-[11px] font-bold">${r}</div>`).join('')}</div></div>`).join('');
}

function openCoursesModal() {
    document.getElementById('courses-grid').innerHTML = FREE_COURSES.map(c => {
        const done = state.completedCourses.includes(c.id);
        return `<div class="p-3 rounded-2xl border-2 ${done ? 'bg-emerald-50 border-emerald-400' : 'bg-purple-50/70 border-purple-200'} flex flex-col justify-between gap-2"><div><div class="font-black text-xs text-purple-950">🎓 ${c.name}</div><div class="text-[11px] text-gray-600 mt-0.5">${c.desc}</div><div class="text-[11px] font-bold text-purple-800 mt-1">+${c.exp} خبرة | +${c.acad}% أكاديمي (مجاني)</div></div>${done ? '<span class="text-xs font-black text-emerald-700">✅ تم الحصول على الشهادة</span>' : `<button onclick="takeFreeCourse('${c.id}')" class="game-btn bg-purple-600 text-white py-1.5 rounded-xl text-xs font-extrabold">التسجيل والحصول على الشهادة</button>`}</div>`;
    }).join('');
    document.getElementById('courses-modal').classList.remove('hidden');
}
function takeFreeCourse(id) {
    if (state.completedCourses.includes(id)) return;
    const c = FREE_COURSES.find(x => x.id === id);
    if (state.energy < 10) return showToast('تحتاجين 10 طاقة لإنهاء الكورس!');
    state.energy -= 10; state.completedCourses.push(id); state.exp += c.exp; state.academic = Math.min(100, state.academic + c.acad);
    AudioEngine.celebrate(); showToast(`مبروك! حصلتِ على شهادة "${c.name}" المجانية! 📜🎓`);
    addLog(`إتمام كورس مجاني من جامعة القاهرة: ${c.name}.`); openCoursesModal(); checkAcademicMilestones(); updateUI();
}
function selectCrop(id) { state.selectedCrop = id; AudioEngine.click(); renderScenePanel(); }
function interactPlot(idx) {
    const p = state.plots[idx]; if (!p) return;
    if (!p.crop) { const c = CROPS[state.selectedCrop]; if (state.money < c.cost) return showToast('الرصيد لا يكفي لشراء البذور!'); state.money -= c.cost; state.energy = Math.max(0, state.energy - 6); p.crop = c.id; p.progress = 0; p.ready = false; AudioEngine.click(); showToast(`تمت زراعة ${c.name} 🌱`); updateUI(); }
    else if (p.ready) { const c = CROPS[p.crop], earned = Math.round(c.sell * (state.completedCourses.includes('c3') ? 1.25 : 1.1)); state.money += earned; p.crop = null; p.progress = 0; p.ready = false; AudioEngine.coin(); showToast(`حصاد مبارك! +${earned} ج.م 🌾`); updateUI(); }
    else showToast(`المحصول ينمو (${p.progress}/${CROPS[p.crop].growDays} يوم).`);
}
function harvestAllReady() {
    let tot = 0, cnt = 0, mult = state.completedCourses.includes('c3') ? 1.25 : 1.15;
    state.plots.forEach(p => { if (p.crop && p.ready) { tot += Math.round(CROPS[p.crop].sell * mult); cnt++; p.crop = null; p.progress = 0; p.ready = false; } });
    if (cnt) { state.money += tot; AudioEngine.coin(); showToast(`حصاد ${cnt} أراضي بمبلغ ${tot} ج.م! 🌾`); updateUI(); } else showToast('لا توجد محاصيل جاهزة للحصاد حالياً.');
}
function buyAnimal(id) { const a = FARM_ANIMALS.find(x => x.id === id); if (!a || state.animals[id] || state.money < a.cost) return showToast('الرصيد لا يكفي!'); state.money -= a.cost; state.animals[id] = true; AudioEngine.celebrate(); showToast(`تم إضافة ${a.name} للمزرعة 🎉`); updateUI(); }
function collectAnimalProducts() { if (state.animalCollectedToday) return; let tot = 0; FARM_ANIMALS.forEach(a => { if (state.animals[a.id]) tot += a.income; }); state.money += tot; state.animalCollectedToday = true; AudioEngine.coin(); showToast(`بيع إنتاج الحيوانات والطيور (+${tot} ج.م)`); updateUI(); }
function buyHouseUpgrade(id) { const u = HOUSE_UPGRADES.find(x => x.id === id); if (!u || state.house[id] || state.money < u.cost) return showToast('الرصيد لا يكفي!'); state.money -= u.cost; state.house[id] = true; state.happiness = Math.min(100, state.happiness + 10); AudioEngine.celebrate(); showToast(`تم إنجاز "${u.name}" في بيت العيلة! 🏠`); updateUI(); }
function sendSiblingsErrand(who) {
    const isAbdel = who === 'abdelrahman' || who === FAMILY.abdelrahman;
    if (isAbdel) {
        if (state.abdelrahmanErrandToday) return;
        state.abdelrahmanErrandToday = true;
        state.energy = Math.min(100, state.energy + 8);
        state.happiness = Math.min(100, state.happiness + 5);
        AudioEngine.click();
        showToast('عبد الرحمن راح الفرن البلدي جري وجابلكِ عيش سخن وطلبات البيت! 🧢🍞');
        addLog('عبد الرحمن جاب العيش البلدي السخن وطلبات البيت.');
    } else {
        if (state.mostafaErrandToday) return;
        state.mostafaErrandToday = true;
        state.energy = Math.min(100, state.energy + 8);
        state.happiness = Math.min(100, state.happiness + 5);
        AudioEngine.click();
        showToast('مصطفى راح بقالة العياط وجابلكِ اللبن والبن وكل طلبات المطبخ! 👦🛍️');
        addLog('مصطفى جاب طلبات البقالة لبيت العيلة.');
    }
    state.errandDoneToday = !!(state.mostafaErrandToday && state.abdelrahmanErrandToday);
    updateUI();
}
function inviteMennaFamily() {
    state.visitors.sister = true;
    state.happiness = Math.min(100, state.happiness + 8);
    AudioEngine.celebrate();
    showToast('أختكِ منه وجوزها وولادها أحمد وأنس وصلوا بيت العيلة ومنورين الصالة! 👨‍👩‍👦‍👦❤️');
    addLog('زيارة أختكِ منه وجوزها وابنيها أحمد وأنس في بيت العيلة.');
    updateUI();
}
function sellDaughterArt() { if (!state.house.artStudio || state.artSoldToday) return; state.artSoldToday = true; state.money += 220; state.happiness = Math.min(100, state.happiness + 8); AudioEngine.coin(); showToast('سلمى باعت لوحة فنية رائعة (+220 ج.م) 🎨'); updateUI(); }
function buyLectureItem(id) { const item = PRINT_SHOP_ITEMS.find(x => x.id === id); if (!item || state.money < item.cost) return showToast('الرصيد لا يكفي!'); state.money -= item.cost; state.lectureNotesCount++; state.academic = Math.min(100, state.academic + item.boost); AudioEngine.coin(); showToast(`اشتريتِ ${item.name} (+${item.boost}% أكاديمي) 📚`); checkAcademicMilestones(); updateUI(); }
function attendLecture() {
    if (state.attendedLectureToday) return;
    if (state.energy < 12) return showToast('تحتاجين 12 طاقة لحضور المحاضرة!');
    state.attendedLectureToday = true; state.commutedToday = true; state.energy -= 12;
    if (state.stage === 'doctor') { state.money += 650; AudioEngine.coin(); showToast('د. حبيبه مجدي ألقت المحاضرة أمام 200 طالب (+650 ج.م) 🎓'); }
    else { const gain = state.stage === 'ta' ? 16 : 14; state.academic = Math.min(100, state.academic + gain); if (state.stage === 'ta') state.money += 350; AudioEngine.click(); showToast(`حضرتِ المحاضرة مع روضه وساره وحنين ونور (+${gain}% أكاديمي) 🎓`); }
    checkAcademicMilestones(); updateUI();
}
function triggerExamEvent() {
    const examType = state.academic >= 55 ? 'امتحان الفاينال' : 'امتحان الميدتيرم';
    const qObj = EXAM_QUESTIONS[state.examQuestionIdx % EXAM_QUESTIONS.length]; state.examQuestionIdx++;
    openEventModal('امتحان جامعة القاهرة', `${examType} في المدرج`, qObj.q, [
        { text: qObj.good, action: () => { state.academic = Math.min(100, state.academic + 20); AudioEngine.celebrate(); showToast(`نجحتِ في ${examType} بتفوق! (+20%)`); closeModal('event-modal'); checkAcademicMilestones(); } },
        { text: qObj.bad,  action: () => { state.academic = Math.min(100, state.academic + 8); showToast('نجحتِ! اشتري ملازم أكتر المرة الجاية (+8%)'); closeModal('event-modal'); } }
    ]);
}
function startCommute() { if (travelState.active) return; state.commutedToday = true; travelState = { active: true, progress: 0 }; switchScene('travel'); showToast('انطلقت الرحلة من العياط إلى جامعة القاهرة... 🚌'); }
function shooStrayAnimal() {
    if (!state.strayAnimal || state.strayAnimal.fleeing) return;
    const a = state.strayAnimal.type === 'dog' ? 'الكلب' : 'القطة';
    state.strayAnimal.fleeing = true; setActivity('rescue', 110); AudioEngine.click();
    showToast(`يوسف وبابا مجدي خرجوا بسرعة وأبعدوا ${a} وطمنوكِ يا حبيبه! ❤️`);
    setTimeout(() => { state.strayAnimal = null; state.happiness = Math.min(100, state.happiness + 4); updateUI(); }, 1100);
    updateUI();
}

function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); updateUI(); }
function openEventModal(badge, title, desc, choices) {
    document.getElementById('event-badge').textContent = badge;
    document.getElementById('event-title').textContent = title;
    document.getElementById('event-desc').textContent = desc;
    const box = document.getElementById('event-choices'); box.innerHTML = '';
    choices.forEach(c => { const b = document.createElement('button'); b.className = 'game-btn w-full bg-amber-600 text-white py-2.5 px-4 rounded-xl font-extrabold text-sm'; b.textContent = c.text; b.onclick = c.action; box.appendChild(b); });
    document.getElementById('event-modal').classList.remove('hidden');
}
function toggleLogDrawer() {
    const m = document.getElementById('logs-modal'); m.classList.toggle('hidden');
    if (!m.classList.contains('hidden')) document.getElementById('logs-list').innerHTML = state.logs.map(l => `<div class="text-xs bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-semibold text-amber-950">${l}</div>`).join('');
}
function openResetModal() { document.getElementById('reset-modal').classList.remove('hidden'); }
function confirmReset() { localStorage.removeItem(SAVE_KEY); state = JSON.parse(JSON.stringify(DEFAULT_STATE)); chatHistory = JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS)); activeActivity = { type: null, timer: 0, maxTimer: 260, label: '' }; travelState = { active: false, progress: 0 }; closeModal('reset-modal'); switchScene('street'); }
function toggleSound() { AudioEngine.muted = !AudioEngine.muted; document.getElementById('btn-sound').textContent = AudioEngine.muted ? '🔇' : '🔊'; if (!AudioEngine.muted) AudioEngine.click(); }

/* =========================================================================
   8. ULTRA-REALISTIC 60FPS VECTOR CANVAS ENGINE (BEAUTIFUL CHARACTERS)
   ========================================================================= */
const canvas = document.getElementById('gameCanvas');
let ctx = null;
let cw = 900, ch = 440, dpr = 1, frame = 0, lastClockTick = 0;
let clickableChars = [];
let qualityMode2D = (window.innerWidth <= 820) ? 'balanced' : 'high';
const spatialCam = { x: 0, targetX: 0, y: 0, targetY: 0 };
function pxShift(depth = 1) { return (spatialCam.x + Math.sin(frame * 0.012) * 0.22) * depth * 14; }
const EMO_AR_2D = {
    happy: 'مبسوطة ومبتسمة 😊', joy: 'طايرة من الفرحة 😄', love: 'مودة وحب ❤️',
    angry: 'متعصب شوية 😠', sad: 'حزينة شوية 😔', annoyed: 'متضايقة شوية 😒',
    bored: 'زهقان وملل 🥱', scared: 'مرعوبة 😱', focused: 'تركيز عالي 🧐'
};

function resizeCanvas() {
    if (!ctx) return;
    const r = canvas.parentElement.getBoundingClientRect();
    const maxDpr = qualityMode2D === 'balanced' ? 1.0 : 1.5;
    dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    cw = Math.max(320, r.width); ch = Math.max(280, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    if (r.width > 0) {
        spatialCam.targetX = ((e.clientX - r.left) / r.width - 0.5) * 1.8;
        spatialCam.targetY = ((e.clientY - r.top) / r.height - 0.5) * 0.6;
    }
});
canvas.addEventListener('pointerleave', () => { spatialCam.targetX = 0; spatialCam.targetY = 0; });

canvas.addEventListener('click', (e) => {
    AudioEngine.init();
    const r = canvas.getBoundingClientRect();
    const px = e.clientX - r.left, py = e.clientY - r.top;
    const mx = px / cw, my = py / ch;
    for (let i = clickableChars.length - 1; i >= 0; i--) {
        const chObj = clickableChars[i];
        if (Math.hypot(px - chObj.x, py - chObj.y) <= chObj.r) {
            const emoText = EMO_AR_2D[chObj.emotion] || 'مبسوطة 😊';
            const zb = document.getElementById('zoom-banner'), zt = document.getElementById('zoom-banner-text');
            if (zb && zt) { zt.textContent = `👤 ${chObj.name} (${emoText})`; zb.classList.remove('hidden'); }
            if (chObj.quote) showToast(`${chObj.name}: "${chObj.quote}"`);
            AudioEngine.click();
            return;
        }
    }
    if (state.activeScene === 'street') {
        if (state.strayAnimal && !state.strayAnimal.fleeing && Math.hypot(mx - state.strayAnimal.x, my - 0.80) < 0.09) { shooStrayAnimal(); return; }
        if (mx >= 0.02 && mx <= 0.21 && my >= 0.30 && my <= 0.66) { switchScene('mihrab'); return; }
    }
    if (state.activeScene === 'house') {
        if (mx >= 0.25 && mx <= 0.45 && my <= 0.50) { switchScene('worship'); return; }
        if (mx < 0.25 && my <= 0.50) { openKitchenModal(); return; }
    }
    if (state.activeScene === 'farm' && mx >= 0.44 && mx <= 0.96 && my >= 0.53 && my <= 0.94) {
        const idx = Math.floor((my - 0.53) / (0.41 / 2)) * 3 + Math.floor((mx - 0.44) / (0.52 / 3));
        if (idx >= 0 && idx < 6) interactPlot(idx);
    }
});

function lerp(a, b, t) { return a + (b - a) * t; }
function lerpRGB(c1, c2, t) { return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`; }

function getLightingState(mins) {
    const stops = [
        [0,    [10, 15, 38],   [20, 32, 66],    [30, 48, 86],    0.42, 0.0],
        [270,  [24, 24, 68],   [72, 52, 108],   [176, 108, 128], 0.24, 0.12],
        [360,  [42, 92, 168],  [245, 158, 118], [254, 226, 178], 0.04, 0.22],
        [540,  [14, 132, 212], [102, 194, 245], [224, 244, 255], 0.0,  0.0],
        [780,  [2, 116, 198],  [86, 186, 244],  [219, 243, 255], 0.0,  0.0],
        [960,  [32, 124, 192], [214, 178, 132], [254, 232, 188], 0.0,  0.14],
        [1095, [82, 34, 68],   [214, 88, 58],   [251, 166, 92],  0.12, 0.28],
        [1185, [15, 22, 52],   [26, 40, 78],    [38, 56, 98],    0.38, 0.0],
        [1440, [10, 15, 38],   [20, 32, 66],    [30, 48, 86],    0.42, 0.0]
    ];
    let i = 0; while (i < stops.length - 2 && mins > stops[i + 1][0]) i++;
    const s1 = stops[i], s2 = stops[i + 1];
    const t = Math.max(0, Math.min(1, (mins - s1[0]) / Math.max(1, s2[0] - s1[0])));
    const isNight = mins < 330 || mins >= 1140, sunProgress = Math.max(0, Math.min(1, (mins - 330) / 810));
    return { top: lerpRGB(s1[1], s2[1], t), mid: lerpRGB(s1[2], s2[2], t), bot: lerpRGB(s1[3], s2[3], t), nightAlpha: lerp(s1[4], s2[4], t), warmAlpha: lerp(s1[5], s2[5], t), isNight, sunProgress, shadowOffset: isNight ? 0 : (sunProgress - 0.5) * 18 };
}

function drawDynamicSky(targetCtx, w, h, mins) {
    const light = getLightingState(mins);
    const grad = targetCtx.createLinearGradient(0, 0, 0, h * 0.65);
    grad.addColorStop(0, light.top); grad.addColorStop(0.55, light.mid); grad.addColorStop(1, light.bot);
    targetCtx.fillStyle = grad; targetCtx.fillRect(0, 0, w, h);

    if (light.nightAlpha > 0.14) {
        const starOp = Math.min(1, (light.nightAlpha - 0.12) * 3.2);
        for (let i = 0; i < 36; i++) {
            const sx = ((i * 97 + 19) % 100) / 100 * w, sy = ((i * 43 + 7) % 42) / 100 * h + 8;
            targetCtx.fillStyle = `rgba(255,252,230,${(starOp * (0.45 + 0.55 * Math.sin(frame * 0.05 + i * 1.7))).toFixed(2)})`;
            targetCtx.beginPath(); targetCtx.arc(sx, sy, (i % 4 === 0 ? 1.7 : 1.1), 0, Math.PI * 2); targetCtx.fill();
        }
        const mx = w * 0.84, my = h * 0.16;
        targetCtx.fillStyle = `rgba(254,243,199,${starOp.toFixed(2)})`;
        targetCtx.beginPath(); targetCtx.arc(mx, my, 17, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.fillStyle = light.top; targetCtx.beginPath(); targetCtx.arc(mx - 6, my - 3, 15, 0, Math.PI * 2); targetCtx.fill();
    } else {
        const sunX = w * (0.88 - light.sunProgress * 0.76), sunY = h * (0.34 - Math.sin(light.sunProgress * Math.PI) * 0.24);
        const halo = targetCtx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 68);
        halo.addColorStop(0, 'rgba(254,240,138,0.92)'); halo.addColorStop(1, 'rgba(253,186,116,0)');
        targetCtx.fillStyle = halo; targetCtx.beginPath(); targetCtx.arc(sunX, sunY, 68, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.fillStyle = light.warmAlpha > 0.16 ? '#fdba74' : '#fef08a';
        targetCtx.beginPath(); targetCtx.arc(sunX, sunY, 18, 0, Math.PI * 2); targetCtx.fill();
    }

    const cloudCount = state.weatherIdx >= 2 ? 6 : 3;
    targetCtx.fillStyle = light.isNight ? 'rgba(148,163,184,0.18)' : 'rgba(255,255,255,0.78)';
    for (let i = 0; i < cloudCount; i++) {
        const cx = ((i * 210 + frame * (0.18 + (i % 3) * 0.07)) % (w + 160)) - 80, cy = h * (0.10 + (i % 3) * 0.08), sc = 0.8 + (i % 3) * 0.25;
        targetCtx.beginPath(); targetCtx.arc(cx, cy, 18 * sc, 0, Math.PI * 2); targetCtx.arc(cx + 18 * sc, cy - 6 * sc, 22 * sc, 0, Math.PI * 2); targetCtx.arc(cx + 38 * sc, cy, 16 * sc, 0, Math.PI * 2); targetCtx.fill();
    }
    if (!light.isNight && state.weatherIdx !== 3) {
        targetCtx.strokeStyle = 'rgba(30,41,59,0.58)'; targetCtx.lineWidth = 1.6;
        for (let b = 0; b < 4; b++) {
            const bx = ((frame * 0.65 + b * 165) % (w + 90)) - 45, by = h * (0.13 + (b % 2) * 0.06) + Math.sin(frame * 0.04 + b) * 7, fl = Math.sin(frame * 0.22 + b * 1.4) * 5;
            targetCtx.beginPath(); targetCtx.moveTo(bx - 7, by + fl); targetCtx.quadraticCurveTo(bx - 3, by - 4, bx, by); targetCtx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + fl); targetCtx.stroke();
        }
    }
    return light;
}

function drawWeatherRain(targetCtx, w, h) {
    if (state.weatherIdx !== 3) return;
    targetCtx.strokeStyle = 'rgba(224,242,254,0.55)'; targetCtx.lineWidth = 1.3;
    for (let i = 0; i < 42; i++) {
        const rx = ((i * 67 + frame * 2.4) % (w + 30)) - 10, ry = ((i * 53 + frame * 8.5) % h);
        targetCtx.beginPath(); targetCtx.moveTo(rx, ry); targetCtx.lineTo(rx - 3.5, ry + 12); targetCtx.stroke();
    }
    // Animated rain splash ripples on ground
    targetCtx.strokeStyle = 'rgba(224,242,254,0.38)'; targetCtx.lineWidth = 1.1;
    for (let s = 0; s < 8; s++) {
        const sx = ((s * 137 + 31) % Math.max(100, w - 40)) + 20;
        const sy = h * (0.76 + (s % 4) * 0.055);
        const rad = 2 + ((frame * 0.45 + s * 7) % 10);
        targetCtx.beginPath(); targetCtx.ellipse(sx, sy, rad, rad * 0.35, 0, 0, Math.PI * 2); targetCtx.stroke();
    }
}

/* --- 2.5D SPATIAL 3D DEPTH & RICH EGYPTIAN NATURE HELPERS (LIGHTWEIGHT 2D) --- */
function drawNatureHorizon(c, w, h, horizonY, isNight, warmAlpha) {
    const farShift = pxShift(0.24);
    const midShift = pxShift(0.45);
    // Warm golden-hour sunbeams / god-rays
    if (!isNight && warmAlpha > 0.06) {
        c.save();
        c.fillStyle = `rgba(254,240,138,${(warmAlpha * 0.24).toFixed(3)})`;
        for (let r = 0; r < 3; r++) {
            const rx = w * (0.18 + r * 0.28) + farShift * 0.5;
            c.beginPath(); c.moveTo(rx, 0); c.lineTo(rx + 48, 0); c.lineTo(rx - 32, horizonY + 30); c.lineTo(rx - 95, horizonY + 30); c.closePath(); c.fill();
        }
        c.restore();
    }
    // Far Nile Hills / Desert Ridge (Depth Layer 1)
    c.fillStyle = isNight ? '#1e293b' : (warmAlpha > 0.14 ? '#c08457' : '#86b6c9');
    c.beginPath(); c.moveTo(-30, horizonY);
    for (let x = -30; x <= w + 60; x += 65) {
        const hy = horizonY - 14 - Math.sin(x * 0.012 + 0.8) * 14 - Math.cos(x * 0.024) * 6;
        c.lineTo(x + farShift, hy);
    }
    c.lineTo(w + 40, horizonY + 20); c.lineTo(-40, horizonY + 20); c.closePath(); c.fill();

    // Distant Village Minaret & Palm Grove Silhouette (Depth Layer 2)
    c.fillStyle = isNight ? '#0f291e' : '#2e7d4f';
    c.beginPath(); c.moveTo(-30, horizonY + 6);
    for (let x = -20; x <= w + 50; x += 28) {
        const ty = horizonY - 5 - Math.abs(Math.sin(x * 0.055)) * 13;
        c.lineTo(x + midShift, ty);
    }
    c.lineTo(w + 40, horizonY + 26); c.lineTo(-40, horizonY + 26); c.closePath(); c.fill();
    // Distant Minaret Spire
    const mx = w * 0.61 + midShift;
    c.fillStyle = isNight ? '#1e293b' : '#cbd5e1';
    c.fillRect(mx - 4, horizonY - 34, 8, 34);
    c.beginPath(); c.moveTo(mx - 5, horizonY - 34); c.lineTo(mx, horizonY - 46); c.lineTo(mx + 5, horizonY - 34); c.closePath(); c.fill();
    c.beginPath(); c.arc(mx + 14, horizonY - 14, 11, Math.PI, 0); c.fill();
}

function draw3DExtrusion(c, x, y, w, h, sideW, sideDy, sideCol, roofCol, shadowOffset) {
    // Ground directional cast shadow
    const sh = shadowOffset || 0;
    c.fillStyle = 'rgba(15,23,42,0.18)';
    c.beginPath();
    c.moveTo(x, y + h); c.lineTo(x + w, y + h);
    c.lineTo(x + w + sideW + sh * 0.65, y + h + 9);
    c.lineTo(x + sh * 0.65, y + h + 9);
    c.closePath(); c.fill();
    // 3D Perspective Side Wall (right-side depth face)
    if (sideW > 0) {
        c.fillStyle = sideCol;
        c.beginPath();
        c.moveTo(x + w, y); c.lineTo(x + w + sideW, y - sideDy);
        c.lineTo(x + w + sideW, y + h - sideDy); c.lineTo(x + w, y + h);
        c.closePath(); c.fill();
    }
    // 3D Roof Slab
    if (roofCol && sideDy > 0) {
        c.fillStyle = roofCol;
        c.beginPath();
        c.moveTo(x, y); c.lineTo(x + sideW, y - sideDy);
        c.lineTo(x + w + sideW, y - sideDy); c.lineTo(x + w, y);
        c.closePath(); c.fill();
    }
}

function drawLushTree(c, x, y, scale, isNight) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const sway = Math.sin(frame * 0.03 + x * 0.02) * (state.weatherIdx === 1 ? 5 : 2.2);
    // Ground shadow
    c.fillStyle = 'rgba(15,23,42,0.22)';
    c.beginPath(); c.ellipse(4, 3, 28, 7, 0, 0, Math.PI * 2); c.fill();
    // Curved Tree Trunk & Branches
    c.strokeStyle = isNight ? '#3f1d0b' : '#6b3a19'; c.lineWidth = 10; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, 2); c.quadraticCurveTo(sway * 0.25, -24, sway * 0.5, -48); c.stroke();
    c.lineWidth = 5;
    c.beginPath(); c.moveTo(sway * 0.3, -32); c.lineTo(-14 + sway * 0.6, -48); c.moveTo(sway * 0.35, -34); c.lineTo(14 + sway * 0.6, -49); c.stroke();
    // Multi-layered 3D Foliage Canopy (shadow -> mid -> sunlit highlight)
    const leafDark = isNight ? '#0a331d' : '#14532d';
    const leafMid  = isNight ? '#14532d' : (getCurrentSeason().id === 'autumn' ? '#d97706' : '#16a34a');
    const leafTop  = isNight ? '#166534' : (getCurrentSeason().id === 'autumn' ? '#f59e0b' : '#4ade80');
    c.fillStyle = leafDark;
    c.beginPath(); c.arc(-16 + sway, -50, 17, 0, Math.PI * 2); c.arc(16 + sway, -49, 16, 0, Math.PI * 2); c.arc(sway, -60, 20, 0, Math.PI * 2); c.fill();
    c.fillStyle = leafMid;
    c.beginPath(); c.arc(-14 + sway, -55, 16, 0, Math.PI * 2); c.arc(14 + sway, -54, 15, 0, Math.PI * 2); c.arc(sway, -67, 21, 0, Math.PI * 2); c.fill();
    c.fillStyle = leafTop;
    c.beginPath(); c.arc(-6 + sway, -68, 12, 0, Math.PI * 2); c.arc(9 + sway, -64, 10, 0, Math.PI * 2); c.fill();
    c.restore();
}

function drawFlowerBed(c, x, y, width, isNight) {
    c.save();
    const count = Math.max(4, Math.floor(width / 16));
    const sway = Math.sin(frame * 0.04 + x * 0.02) * 1.8;
    for (let i = 0; i < count; i++) {
        const fx = x + i * (width / count) + 6;
        c.strokeStyle = isNight ? '#14532d' : '#15803d'; c.lineWidth = 1.6;
        c.beginPath(); c.moveTo(fx, y); c.lineTo(fx + sway, y - 9); c.moveTo(fx + 3, y); c.lineTo(fx + 5 + sway, y - 7); c.stroke();
        const cols = ['#f43f5e', '#facc15', '#ffffff', '#ec4899', '#fb923c'];
        c.fillStyle = isNight ? '#64748b' : cols[i % cols.length];
        c.beginPath(); c.arc(fx + sway, y - 10, 2.8, 0, Math.PI * 2); c.fill();
    }
    c.restore();
}

function drawBougainvillea(c, x, y, w, h, isNight) {
    // Lush Egyptian climbing pink/magenta bougainvillea vines on walls
    c.save();
    c.fillStyle = isNight ? '#14532d' : '#15803d';
    for (let i = 0; i < 6; i++) {
        const bx = x + (i / 5) * w, by = y + Math.sin(i * 1.4) * (h * 0.25);
        c.beginPath(); c.arc(bx, by, 7, 0, Math.PI * 2); c.fill();
    }
    c.fillStyle = isNight ? '#831843' : '#e11d48';
    for (let i = 0; i < 9; i++) {
        const bx = x + ((i * 0.13) % 1) * w, by = y + ((i * 7) % Math.max(8, h));
        c.beginPath(); c.arc(bx, by, 3.6, 0, Math.PI * 2); c.fill();
    }
    c.restore();
}

function drawCanalWater(c, x, y, w, h, isNight) {
    c.save();
    const wg = c.createLinearGradient(0, y, 0, y + h);
    wg.addColorStop(0, isNight ? '#0f172a' : '#0284c7');
    wg.addColorStop(1, isNight ? '#1e3a5f' : '#38bdf8');
    c.fillStyle = wg; c.fillRect(x, y, w, h);
    // Shimmering animated water ripples
    c.strokeStyle = isNight ? 'rgba(254,243,199,0.22)' : 'rgba(255,255,255,0.48)';
    c.lineWidth = 1.4;
    for (let i = 0; i < 7; i++) {
        const rx = x + ((i * 93 + frame * 0.55) % Math.max(40, w - 24));
        const ry = y + 4 + (i % 3) * (h * 0.28);
        c.beginPath(); c.moveTo(rx, ry); c.lineTo(rx + 18, ry); c.stroke();
    }
    c.restore();
}

function drawPerspectiveGrid(c, yTop, yBot, w, lineCol, count = 7) {
    c.save();
    c.strokeStyle = lineCol; c.lineWidth = 1.1;
    const vx = w * 0.5 + pxShift(0.2);
    for (let i = -count; i <= count; i++) {
        c.beginPath();
        c.moveTo(vx + i * (w * 0.075), yTop);
        c.lineTo(vx + i * (w * 0.19), yBot);
        c.stroke();
    }
    for (let r = 1; r <= 3; r++) {
        const t = (r / 4) * (r / 4);
        const ry = yTop + (yBot - yTop) * t;
        c.beginPath(); c.moveTo(0, ry); c.lineTo(w, ry); c.stroke();
    }
    c.restore();
}

function drawNatureParticles(c, w, h, isNight) {
    c.save();
    const seasonId = getCurrentSeason().id;
    if (isNight) {
        // Warm glowing fireflies floating gently at night
        for (let i = 0; i < 9; i++) {
            const fx = ((i * 113 + Math.sin(frame * 0.02 + i * 2) * 35) % w + w) % w;
            const fy = h * (0.48 + (i % 4) * 0.10) + Math.cos(frame * 0.035 + i) * 10;
            const alpha = 0.35 + 0.55 * Math.abs(Math.sin(frame * 0.06 + i * 1.3));
            c.fillStyle = `rgba(254,240,138,${alpha.toFixed(2)})`;
            c.beginPath(); c.arc(fx, fy, 2.6, 0, Math.PI * 2); c.fill();
        }
    } else if (state.weatherIdx !== 3) {
        // Fluttering colorful butterflies in daylight
        const bCols = ['#facc15', '#fb923c', '#f472b6', '#38bdf8'];
        for (let i = 0; i < 4; i++) {
            const bx = ((frame * (0.55 + i * 0.14) + i * 190) % (w + 60)) - 30;
            const by = h * (0.52 + (i % 3) * 0.09) + Math.sin(frame * 0.09 + i * 2) * 12;
            const wing = Math.abs(Math.sin(frame * 0.35 + i)) * 4.5 + 1.2;
            c.fillStyle = bCols[i % bCols.length];
            c.beginPath(); c.ellipse(bx - 2.5, by, wing, 2.5, -0.3, 0, Math.PI * 2); c.ellipse(bx + 2.5, by, wing, 2.5, 0.3, 0, Math.PI * 2); c.fill();
        }
        // Seasonal falling petals (spring) or golden leaves (autumn)
        if (seasonId === 'spring' || seasonId === 'autumn') {
            c.fillStyle = seasonId === 'spring' ? 'rgba(244,114,182,0.72)' : 'rgba(217,119,6,0.75)';
            for (let p = 0; p < 7; p++) {
                const px = ((p * 139 + frame * 0.8 + Math.sin(frame * 0.04 + p) * 18) % w + w) % w;
                const py = (p * 67 + frame * 0.9) % (h * 0.92);
                c.beginPath(); c.ellipse(px, py, 3.6, 2.0, frame * 0.05 + p, 0, Math.PI * 2); c.fill();
            }
        }
    }
    c.restore();
}

function drawPalmTree(targetCtx, x, y, scale, isNight) {
    targetCtx.save(); targetCtx.translate(x, y); targetCtx.scale(scale, scale);
    const wind = Math.sin(frame * 0.032 + x * 0.01) * (state.weatherIdx === 1 ? 7 : 3.5);
    // Ground cast shadow
    targetCtx.fillStyle = 'rgba(15,23,42,0.20)';
    targetCtx.beginPath(); targetCtx.ellipse(6, 2, 22, 5.5, 0, 0, Math.PI * 2); targetCtx.fill();
    // Ringed palm trunk
    targetCtx.strokeStyle = isNight ? '#451a03' : '#78350f'; targetCtx.lineWidth = 9.5; targetCtx.lineCap = 'round';
    targetCtx.beginPath(); targetCtx.moveTo(0, 0); targetCtx.quadraticCurveTo(wind * 0.4, -36, wind, -72); targetCtx.stroke();
    targetCtx.strokeStyle = isNight ? '#290f02' : '#92400e'; targetCtx.lineWidth = 1.6;
    for (let r = 1; r <= 6; r++) {
        const ty = -r * 10.5, tx = wind * (r / 7) * 0.7;
        targetCtx.beginPath(); targetCtx.moveTo(tx - 4.2, ty); targetCtx.lineTo(tx + 4.2, ty + 1.5); targetCtx.stroke();
    }
    targetCtx.translate(wind, -72);
    [-2.75, -2.2, -1.65, -1.1, -0.55, -0.05, 0.45].forEach((ang, idx) => {
        targetCtx.save(); targetCtx.rotate(ang + Math.sin(frame * 0.045 + idx) * 0.07);
        targetCtx.fillStyle = isNight ? '#14532d' : (idx % 2 === 0 ? '#15803d' : '#16a34a');
        targetCtx.beginPath(); targetCtx.moveTo(0, 0); targetCtx.quadraticCurveTo(23, -12, 46, 6); targetCtx.quadraticCurveTo(22, -1, 0, 3); targetCtx.closePath(); targetCtx.fill();
        targetCtx.restore();
    });
    // Golden Egyptian date clusters (عراجين بلح)
    targetCtx.fillStyle = '#d97706';
    targetCtx.beginPath(); targetCtx.arc(-4, 5, 4, 0, Math.PI * 2); targetCtx.arc(4, 6, 4, 0, Math.PI * 2); targetCtx.arc(0, 9, 3.4, 0, Math.PI * 2); targetCtx.fill();
    targetCtx.restore();
}

/* --- ULTRA-REALISTIC & BEAUTIFUL CHARACTER RENDERER (HABIBA & FAMILY) --- */
function drawHuman(c, x, y, scale, opts = {}) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const seed = opts.seed || 0;
    const pose = opts.pose || (opts.walking ? 'walk' : (opts.scared ? 'scared' : 'idle'));
    const t = frame * 0.14 + seed;
    const walk = pose === 'walk' ? Math.sin(t) * 7.5 : 0;
    const breath = Math.sin(frame * 0.055 + seed) * 1.0;
    const bob = pose === 'walk' ? Math.abs(Math.cos(t)) * 2.4 : breath;
    const tremble = pose === 'scared' ? Math.sin(frame * 0.8) * 1.8 : 0;

    let hijabCol = opts.hijabColor || null, undercapCol = opts.undercap || '#475569';
    let topCol = opts.shirtColor || '#2563eb', botCol = opts.pantsColor || '#334155';
    let accentCol = opts.accentColor || 'rgba(255,255,255,0.28)';
    let isKhimar = !!opts.khimar, isWidePants = false, isDress = !!opts.isDress;
    const isFemale = !!(opts.isHeroine || hijabCol || isDress);

    if (opts.isHeroine) {
        const o = getOutfit();
        hijabCol = o.hijab; undercapCol = o.undercap || '#78350f';
        topCol = o.top; botCol = o.bottom; accentCol = o.accent;
        isKhimar = o.cat === 'khimar'; isWidePants = o.cat === 'pants'; isDress = o.cat === 'dress' || o.cat === 'khimar';
    }

    // Soft Ground Shadow
    c.fillStyle = 'rgba(15,23,42,0.22)';
    c.beginPath(); c.ellipse(opts.shadowOffset ? opts.shadowOffset * 0.25 : 0, 3, pose === 'pray_sujud' ? 22 : 14, 4.2, 0, 0, Math.PI * 2); c.fill();

    if (pose === 'pray_sujud') {
        c.fillStyle = topCol; c.beginPath(); c.moveTo(-18, -2); c.quadraticCurveTo(-16, -22, -2, -18); c.lineTo(14, -7); c.lineTo(16, -1); c.closePath(); c.fill();
        c.fillStyle = hijabCol || opts.hairColor || '#1c1917'; c.beginPath(); c.arc(14, -8, 7.6, 0, Math.PI * 2); c.fill();
        drawNameTag(c, opts.name, 0, 8); c.restore(); return;
    }
    if (pose === 'pray_ruku') {
        c.fillStyle = botCol; c.fillRect(-11, -24, 5, 24); c.fillRect(-4, -24, 5, 24);
        c.fillStyle = topCol; c.beginPath(); c.roundRect(-12, -32, 26, 13, 6); c.fill();
        c.fillStyle = hijabCol || '#f3c6a0'; c.beginPath(); c.arc(17, -26, 8.8, 0, Math.PI * 2); c.fill();
        drawNameTag(c, opts.name, 0, 8); c.restore(); return;
    }

    c.translate(tremble, -bob);
    const isSeated = pose === 'sit' || pose === 'study' || pose === 'laptop';

    // Legs / Shoes / Modest Wide Pants
    if (isSeated) {
        c.fillStyle = botCol; c.beginPath(); c.roundRect(-10.5, -18, 21, 9.5, 4); c.fill();
        c.fillRect(-8.5, -11, 4.5, 11); c.fillRect(4, -11, 4.5, 11);
    } else if (isWidePants) {
        c.fillStyle = botCol;
        c.beginPath(); c.moveTo(-9, -20); c.lineTo(-1.2, -20); c.lineTo(-0.5 + walk * 0.55, 1); c.lineTo(-11.5 + walk * 0.55, 1); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(1.2, -20); c.lineTo(9, -20); c.lineTo(11.5 - walk * 0.55, 1); c.lineTo(0.5 - walk * 0.55, 1); c.closePath(); c.fill();
        c.fillStyle = '#334155'; c.beginPath(); c.ellipse(-6 + walk * 0.55, 2, 3.8, 1.8, 0, 0, Math.PI * 2); c.ellipse(6 - walk * 0.55, 2, 3.8, 1.8, 0, 0, Math.PI * 2); c.fill();
    } else if (!isDress && !opts.isGalabeya) {
        c.strokeStyle = botCol; c.lineWidth = 5; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-4.2, -18); c.lineTo(-4.8 + walk, 0); c.moveTo(4.2, -18); c.lineTo(4.8 - walk, 0); c.stroke();
        c.fillStyle = '#1e293b'; c.beginPath(); c.ellipse(-4.8 + walk, 1.8, 4.2, 2, 0, 0, Math.PI * 2); c.ellipse(4.8 - walk, 1.8, 4.2, 2, 0, 0, Math.PI * 2); c.fill();
    }

    // Graceful Shaped Torso / Flowing Modest Dress / Long Tunic
    c.fillStyle = topCol; c.beginPath();
    if (isDress || opts.isGalabeya) {
        const sw = pose === 'walk' ? Math.sin(t) * 2.5 : 0;
        const hemY = isSeated ? -3 : 0.5;
        c.moveTo(-8.5, -42); c.lineTo(8.5, -42);
        c.quadraticCurveTo(9, -30, 15.5 + sw, hemY);
        c.lineTo(-15.5 + sw, hemY);
        c.quadraticCurveTo(-9, -30, -8.5, -42);
        c.closePath();
    } else if (isWidePants) {
        c.moveTo(-9, -42); c.lineTo(9, -42); c.lineTo(12.5, -14); c.lineTo(-12.5, -14); c.closePath();
    } else {
        c.roundRect(-10.5, -42, 21, 25, 6);
    }
    c.fill();

    // Crisp Lightweight Fabric Shading (smooth on all phones!)
    c.fillStyle = 'rgba(255,255,255,0.10)';
    c.fillRect(-3.5, -40, 5.5, isDress || opts.isGalabeya ? 30 : 20);
    c.fillStyle = 'rgba(0,0,0,0.08)';
    c.fillRect(6, -40, 3.5, isDress || opts.isGalabeya ? 30 : 20);

    if (isDress && !opts.isGalabeya) {
        c.strokeStyle = 'rgba(0,0,0,0.10)'; c.lineWidth = 1;
        c.beginPath(); c.moveTo(-4, -26); c.lineTo(-6, -1); c.moveTo(4, -26); c.lineTo(6, -1); c.stroke();
    }

    // Delicate Outfit Trim / Waist Ribbon for Habiba
    if (opts.isHeroine) {
        c.fillStyle = accentCol;
        if (isWidePants) { c.fillRect(-10, -27, 20, 2.2); c.fillRect(-11.8, -16, 23.6, 1.8); }
        else if (isDress && !isKhimar) { c.fillRect(-8.8, -28, 17.6, 2.2); c.fillRect(-14.5, -5, 29, 2.2); }
    }

    // Academic White Coat (TA / Doctor)
    if (opts.whiteCoat) {
        c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-12, -42, 24, 31, 5); c.fill();
        c.strokeStyle = '#cbd5e1'; c.lineWidth = 0.9; c.stroke();
        c.fillStyle = topCol; c.fillRect(-3, -42, 6, 27);
        c.fillStyle = '#e2e8f0';
        c.beginPath(); c.moveTo(-3, -42); c.lineTo(-7.5, -33); c.lineTo(-3, -31); c.fill();
        c.beginPath(); c.moveTo(3, -42); c.lineTo(7.5, -33); c.lineTo(3, -31); c.fill();
        c.fillStyle = '#0284c7'; c.fillRect(5, -34, 4, 5);
    }

    // Arms + Delicate Hands
    c.strokeStyle = opts.whiteCoat ? '#f8fafc' : topCol; c.lineWidth = isFemale ? 4.0 : 4.6; c.lineCap = 'round';
    let lhX = -14 - walk * 0.4, lhY = -21, rhX = 14 + walk * 0.4, rhY = -21;
    if (pose === 'pray_qiyam') { lhX = 2; lhY = -29; rhX = -2; rhY = -29; }
    else if (pose === 'scared') { lhX = -15; lhY = -47; rhX = 15; rhY = -47; }
    else if (pose === 'cook') { lhX = -14; lhY = -25; rhX = 15 + Math.sin(frame * 0.16) * 5; rhY = -29; }
    else if (pose === 'coffee' || pose === 'reconcile') { lhX = -14; lhY = -27; rhX = 15; rhY = -28; }
    else if (pose === 'massage') { const rub = Math.sin(frame * 0.18) * 4; lhX = -18; lhY = -32 + rub; rhX = -14; rhY = -26 - rub; }
    else if (pose === 'teach') { lhX = -14; lhY = -24; rhX = 19; rhY = -46 + Math.sin(frame * 0.12) * 5; }
    else if (pose === 'skincare') { const p = Math.sin(frame * 0.18) * 2.2; lhX = -6; lhY = -48 + p; rhX = 6; rhY = -48 - p; }
    else if (pose === 'tidy') { const sw = Math.sin(frame * 0.15) * 7; lhX = -4 + sw; lhY = -23; rhX = 6 + sw; rhY = -25; }
    else if (pose === 'laptop') { lhX = -7; lhY = -25 + Math.sin(frame * 0.45) * 2; rhX = 7; rhY = -25 + Math.cos(frame * 0.45) * 2; }
    else if (pose === 'study') { lhX = -8; lhY = -24; rhX = 6 + Math.sin(frame * 0.25) * 2.5; rhY = -24; }
    else if (pose === 'paint') { lhX = -15; lhY = -27; rhX = 17; rhY = -36 + Math.sin(frame * 0.14) * 5; }

    c.beginPath(); c.moveTo(-9, -38); c.lineTo(lhX, lhY); c.moveTo(9, -38); c.lineTo(rhX, rhY); c.stroke();
    c.fillStyle = '#f5cba7'; c.beginPath(); c.arc(lhX, lhY, 2.2, 0, Math.PI * 2); c.arc(rhX, rhY, 2.2, 0, Math.PI * 2); c.fill();

    // Props: Coffee Finjan, Roses & Chocolate Box, Broom
    if (pose === 'coffee') {
        c.fillStyle = '#92400e'; c.fillRect(10, -28, 16, 2.5);
        c.fillStyle = '#ffffff'; c.fillRect(14, -34, 7, 6);
        c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(17, -35); c.lineTo(17 + Math.sin(frame * 0.15) * 2, -42); c.stroke();
    } else if (pose === 'reconcile') {
        // Red Rose Bouquet + Luxury Chocolate Box!
        c.fillStyle = '#15803d'; c.beginPath(); c.moveTo(15, -24); c.lineTo(12, -36); c.lineTo(20, -36); c.closePath(); c.fill();
        c.fillStyle = '#e11d48'; c.beginPath(); c.arc(13, -37, 3.2, 0, Math.PI * 2); c.arc(17, -39, 3.4, 0, Math.PI * 2); c.arc(20, -36, 3.0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#78350f'; c.beginPath(); c.roundRect(-22, -31, 12, 8, 2); c.fill();
        c.fillStyle = '#facc15'; c.fillRect(-17, -31, 2, 8); c.fillRect(-22, -28, 12, 2);
    } else if (pose === 'tidy') {
        const sw = Math.sin(frame * 0.15) * 7;
        c.strokeStyle = '#92400e'; c.lineWidth = 2.4; c.beginPath(); c.moveTo(5 + sw, -30); c.lineTo(-4 + sw * 1.4, 2); c.stroke();
        c.fillStyle = '#eab308'; c.fillRect(-10 + sw * 1.4, -3, 12, 5);
    }

    // Neck & Larger, Crystal-Clear Drawn Natural Face (NEVER blank or washed out!)
    if (c === ctx && opts.name) {
        clickableChars.push({ x, y: y - 34 * scale, r: 28 * scale, name: opts.name, emotion: opts.emotion || (pose === 'scared' ? 'scared' : 'happy'), quote: opts.quote || '' });
    }
    const emo = opts.emotion || (pose === 'scared' ? 'scared' : (opts.isHeroine && state.coupleQuarrel ? 'annoyed' : 'happy'));
    c.fillStyle = '#e5b28a'; c.fillRect(-3.0, -46, 6.0, 6);
    const skinFill = isFemale ? '#f5cba7' : '#ebc098';
    c.fillStyle = skinFill;
    c.beginPath(); c.ellipse(0, -55, 11.4, 12.2, 0, 0, Math.PI * 2); c.fill();
    c.strokeStyle = 'rgba(110, 68, 40, 0.38)'; c.lineWidth = 1.0; c.stroke();

    // Layered Realistic Hijab / Khimar (or Styled Male Hair + Ears + Beard)
    if (hijabCol) {
        c.fillStyle = hijabCol;
        c.beginPath();
        c.arc(0, -55.8, 14.2, Math.PI * 0.78, Math.PI * 2.22);
        if (isKhimar) {
            c.lineTo(18.5, -17); c.quadraticCurveTo(0, -9, -18.5, -17);
        } else {
            c.lineTo(13.5, -33); c.quadraticCurveTo(0, -28, -13.5, -33);
        }
        c.closePath(); c.fill();
        c.strokeStyle = 'rgba(0,0,0,0.18)'; c.lineWidth = 0.9; c.stroke();

        if (!isKhimar) {
            c.fillStyle = hijabCol;
            c.beginPath(); c.moveTo(-10.8, -42); c.quadraticCurveTo(-13.8, -30, -8.5, -22); c.lineTo(-3, -24); c.quadraticCurveTo(-6, -32, -5, -42); c.closePath(); c.fill();
            c.strokeStyle = 'rgba(0,0,0,0.14)'; c.lineWidth = 0.8; c.stroke();
        }
        c.strokeStyle = 'rgba(255,255,255,0.32)'; c.lineWidth = 1.3;
        c.beginPath(); c.arc(0, -55.8, 12.6, Math.PI * 1.15, Math.PI * 1.85); c.stroke();

        // Neat Undercap (بندانه)
        c.fillStyle = undercapCol;
        c.beginPath(); c.ellipse(0, -55.2, 9.6, 10.6, 0, Math.PI * 1.08, Math.PI * 1.92); c.fill();

        // Clear Sculpted Face Opening (big & bright so eyes/smile read cleanly even on phones!)
        c.fillStyle = skinFill;
        c.beginPath(); c.ellipse(0, -53.8, 9.2, 9.8, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = 'rgba(120, 74, 44, 0.35)'; c.lineWidth = 0.9; c.stroke();
    } else {
        // Subtle Ears
        c.fillStyle = '#e5b28a';
        c.beginPath(); c.ellipse(-11.2, -54.5, 2.1, 3.3, 0, 0, Math.PI * 2); c.ellipse(11.2, -54.5, 2.1, 3.3, 0, 0, Math.PI * 2); c.fill();
        // Crisp Handsome Male Hair or Sporty Cap (e.g. عبد الرحمن vs مصطفى)
        c.fillStyle = opts.hairColor || '#1c1917';
        c.beginPath(); c.arc(0, -57.5, 11.8, Math.PI * 0.90, Math.PI * 2.10); c.fill();
        c.fillRect(-11.0, -58.5, 2.6, 5.2); c.fillRect(8.4, -58.5, 2.6, 5.2);
        if (opts.capColor) {
            c.fillStyle = opts.capColor;
            c.beginPath(); c.arc(0, -58.2, 12.1, Math.PI, Math.PI * 2); c.closePath(); c.fill();
            c.fillStyle = '#0f172a';
            c.beginPath(); c.roundRect(-2, -60.2, 16, 3.0, 1.5); c.fill();
        } else {
            // Subtle front wave
            c.beginPath(); c.ellipse(-2.5, -66.5, 8.2, 3.2, -0.14, 0, Math.PI * 2); c.fill();
        }
        if (opts.collarStripe) {
            c.fillStyle = opts.collarStripe;
            c.fillRect(-9.5, -35, 19, 2.5);
        }
        if (opts.beard) {
            c.fillStyle = opts.beardColor || '#475569';
            c.beginPath(); c.arc(0, -49.5, 8.8, 0.04 * Math.PI, 0.96 * Math.PI); c.fill();
            // Mustache trim
            c.fillStyle = opts.beardColor || '#334155';
            c.beginPath(); c.roundRect(-4.6, -50.8, 9.2, 2.0, 1); c.fill();
        }
    }

    if (pose === 'skincare') {
        c.fillStyle = 'rgba(167,243,208,0.45)'; c.beginPath(); c.ellipse(0, -53.8, 8.6, 9.2, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#fde047'; const sp = Math.sin(frame * 0.2) * 3;
        c.beginPath(); c.arc(-15, -59 + sp, 2.2, 0, Math.PI * 2); c.arc(15, -56 - sp, 2.2, 0, Math.PI * 2); c.fill();
    }

    // CRYSTAL-CLEAR DRAWN FACIAL FEATURES (ZERO MAKEUP on Habiba!)
    const blinking = ((frame + Math.floor(seed * 37)) % 190) < 6;
    const eyeY = -54.8, eyeX = 3.8;

    // 1. Crisp Defined Eyebrows matching emotion
    c.strokeStyle = isFemale ? '#3b1f0e' : '#1c1917';
    c.lineWidth = isFemale ? 1.45 : 1.9;
    c.lineCap = 'round';
    c.beginPath();
    if (emo === 'angry') {
        c.moveTo(-6.6, eyeY - 5.2); c.lineTo(-1.4, eyeY - 3.3);
        c.moveTo(6.6, eyeY - 5.2);  c.lineTo(1.4, eyeY - 3.3);
    } else if (emo === 'sad') {
        c.moveTo(-6.4, eyeY - 3.4); c.quadraticCurveTo(-3.8, eyeY - 4.7, -1.4, eyeY - 5.3);
        c.moveTo(6.4, eyeY - 3.4);  c.quadraticCurveTo(3.8, eyeY - 4.7, 1.4, eyeY - 5.3);
    } else if (emo === 'annoyed') {
        c.moveTo(-6.4, eyeY - 4.2); c.lineTo(-1.5, eyeY - 3.8);
        c.moveTo(1.5, eyeY - 4.0);  c.quadraticCurveTo(4.0, eyeY - 5.8, 6.4, eyeY - 4.3);
    } else if (emo === 'scared') {
        c.moveTo(-6.4, eyeY - 4.8); c.quadraticCurveTo(-3.8, eyeY - 7.0, -1.4, eyeY - 5.0);
        c.moveTo(1.4, eyeY - 5.0);  c.quadraticCurveTo(3.8, eyeY - 7.0, 6.4, eyeY - 4.8);
    } else if (emo === 'bored') {
        c.moveTo(-6.4, eyeY - 3.8); c.lineTo(-1.5, eyeY - 3.8);
        c.moveTo(1.5, eyeY - 3.8);  c.lineTo(6.4, eyeY - 3.8);
    } else {
        c.moveTo(-6.6, eyeY - 4.0); c.quadraticCurveTo(-3.9, eyeY - 5.6, -1.3, eyeY - 4.2);
        c.moveTo(1.3, eyeY - 4.2);  c.quadraticCurveTo(3.9, eyeY - 5.6, 6.6, eyeY - 4.0);
    }
    c.stroke();

    // 2. Large Expressive Natural Eyes (White sclera + Rich Iris + Pupil + Sparkling Catchlight)
    if (blinking && pose !== 'scared') {
        c.strokeStyle = '#1e130c'; c.lineWidth = 1.65;
        c.beginPath(); c.moveTo(-6.1, eyeY); c.quadraticCurveTo(-3.8, eyeY + 1.4, -1.5, eyeY);
        c.moveTo(1.5, eyeY); c.quadraticCurveTo(3.8, eyeY + 1.4, 6.1, eyeY); c.stroke();
    } else {
        const erX = 2.65, erY = emo === 'scared' ? 2.85 : (emo === 'bored' ? 1.4 : (emo === 'annoyed' ? 1.75 : (isFemale ? 2.25 : 1.95)));
        c.fillStyle = '#ffffff';
        c.beginPath(); c.ellipse(-eyeX, eyeY, erX, erY, 0, 0, Math.PI * 2); c.fill();
        c.beginPath(); c.ellipse(eyeX, eyeY, erX, erY, 0, 0, Math.PI * 2); c.fill();
        c.strokeStyle = '#2d190e'; c.lineWidth = 1.05;
        c.beginPath(); c.ellipse(-eyeX, eyeY, erX, erY, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();
        c.beginPath(); c.ellipse(eyeX, eyeY, erX, erY, 0, Math.PI * 1.05, Math.PI * 1.95); c.stroke();

        // Warm Honey-Brown Iris (clearly visible!)
        const irR = Math.min(1.85, erY * 0.85);
        c.fillStyle = opts.isHeroine ? '#4a2511' : '#2a1810';
        c.beginPath(); c.arc(-eyeX, eyeY, irR, 0, Math.PI * 2); c.arc(eyeX, eyeY, irR, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#090b10';
        c.beginPath(); c.arc(-eyeX, eyeY, irR * 0.55, 0, Math.PI * 2); c.arc(eyeX, eyeY, irR * 0.55, 0, Math.PI * 2); c.fill();
        // Crisp Natural Catchlights
        c.fillStyle = '#ffffff';
        c.beginPath(); c.arc(-eyeX - 0.65, eyeY - 0.65, 0.72, 0, Math.PI * 2); c.arc(eyeX - 0.65, eyeY - 0.65, 0.72, 0, Math.PI * 2); c.fill();
    }

    // 3. Sleek Glasses (Yusuf / Dr. Hani)
    if (opts.glasses) {
        c.fillStyle = 'rgba(186,230,253,0.18)';
        c.strokeStyle = '#0f172a'; c.lineWidth = 1.45;
        c.beginPath(); c.roundRect(-7.2, eyeY - 2.6, 5.9, 4.6, 1.2); c.fill(); c.stroke();
        c.beginPath(); c.roundRect(1.3, eyeY - 2.6, 5.9, 4.6, 1.2); c.fill(); c.stroke();
        c.beginPath(); c.moveTo(-1.3, eyeY - 0.5); c.lineTo(1.3, eyeY - 0.5); c.stroke();
    }

    // 4. Subtle Drawn Nose
    c.strokeStyle = 'rgba(130, 78, 48, 0.62)'; c.lineWidth = 1.1; c.lineCap = 'round';
    c.beginPath(); c.moveTo(0, eyeY + 1.1); c.lineTo(-0.7, eyeY + 3.8); c.quadraticCurveTo(0, eyeY + 4.4, 0.9, eyeY + 3.8); c.stroke();

    // 5. Clear Expressive Natural Mouth (ZERO lipstick / ZERO blush!)
    c.strokeStyle = '#7d4431'; c.lineWidth = 1.45; c.lineCap = 'round';
    c.beginPath();
    if (emo === 'scared') {
        c.fillStyle = '#5c261d'; c.ellipse(0, -47.9, 2.5, 2.7, 0, 0, Math.PI * 2); c.fill(); c.stroke();
    } else if (emo === 'joy') {
        c.fillStyle = '#ffffff'; c.arc(0, -49.2, 3.6, 0.08 * Math.PI, 0.92 * Math.PI); c.closePath(); c.fill(); c.stroke();
    } else if (emo === 'angry' || emo === 'sad') {
        c.arc(0, -45.4, 3.1, 1.18 * Math.PI, 1.82 * Math.PI); c.stroke();
    } else if (emo === 'annoyed') {
        c.moveTo(-2.8, -48.0); c.quadraticCurveTo(0, -49.0, 2.8, -47.6); c.stroke();
    } else if (emo === 'bored') {
        c.moveTo(-2.6, -48.0); c.lineTo(2.6, -48.0); c.stroke();
    } else {
        c.arc(0, -49.9, 3.2, 0.16 * Math.PI, 0.84 * Math.PI); c.stroke();
    }

    if (pose === 'scared') {
        c.fillStyle = '#ffffff'; c.strokeStyle = '#e11d48'; c.lineWidth = 1.5;
        c.beginPath(); c.roundRect(-38, -94, 76, 19, 7); c.fill(); c.stroke();
        c.fillStyle = '#be123c'; c.font = 'bold 9.5px Cairo'; c.textAlign = 'center'; c.fillText('يا ماما! الحقوني!', 0, -81);
    }

    drawNameTag(c, opts.name, 0, 6);
    c.restore();
}

function drawNameTag(c, name, x, y) {
    if (!name) return;
    c.font = 'bold 10px Cairo'; c.textAlign = 'center';
    const tw = c.measureText(name).width + 12;
    c.fillStyle = 'rgba(255,255,255,0.94)'; c.beginPath(); c.roundRect(x - tw / 2, y, tw, 15, 5); c.fill();
    c.fillStyle = '#1c1917'; c.fillText(name, x, y + 11);
}

/* --- VECTOR ANIMALS --- */
function drawAnimal(type, x, y, scale) {
    ctx.save(); ctx.translate(x, y); ctx.scale(scale, scale);
    const t = frame * 0.08;
    if (type === 'cow') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 14, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; [-16, -7, 6, 14].forEach(lx => ctx.fillRect(lx, 2, 4.8, 12));
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(-23, -17, 45, 23, 10); ctx.fill();
        ctx.fillStyle = '#1e293b'; ctx.beginPath(); ctx.ellipse(-7, -9, 9, 6.5, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(9, -4, 6.5, 5, -0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(18, -23, 15, 14, 5); ctx.fill();
        ctx.fillStyle = '#fda4af'; ctx.beginPath(); ctx.roundRect(24, -15, 10, 6.5, 3); ctx.fill();
    } else if (type === 'sheep') {
        ctx.fillStyle = '#1e293b'; ctx.fillRect(-10, 2, 3.2, 9); ctx.fillRect(5, 2, 3.2, 9);
        ctx.fillStyle = '#f8fafc'; [[-9,-4],[0,-9],[8,-4],[-4,2],[5,2]].forEach(([cx,cy]) => { ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill(); });
        ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.ellipse(14, -4, 6.5, 5, 0.15, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'chicken') {
        const peck = Math.sin(t * 2.2) > 0.65 ? 4 : 0;
        ctx.fillStyle = '#d97706'; ctx.beginPath(); ctx.ellipse(0, 0, 10, 7.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(8, -6 + peck, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(8, -11.5 + peck, 2.5, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'duck') {
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2; ctx.beginPath(); ctx.ellipse(0, 4, 14 + Math.sin(t) * 2, 4, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 6.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -7.5, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.roundRect(12, -8.5, 6.5, 3, 1.5); ctx.fill();
    } else if (type === 'pigeon') {
        const fl = Math.sin(t * 3.4) * 7;
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#94a3b8'; ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(-10, -8 + fl); ctx.lineTo(-4, 1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(10, -8 + fl); ctx.lineTo(4, 1); ctx.fill();
    } else if (type === 'dog') {
        const wag = Math.sin(t * 3.5) * 6;
        ctx.fillStyle = 'rgba(0,0,0,0.24)'; ctx.beginPath(); ctx.ellipse(0, 12, 19, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#92400e'; ctx.fillRect(-13, 2, 4, 10); ctx.fillRect(9, 2, 4, 10);
        ctx.fillStyle = '#b45309'; ctx.beginPath(); ctx.roundRect(-17, -9, 32, 13.5, 6.5); ctx.fill();
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3.2; ctx.beginPath(); ctx.moveTo(-16, -5); ctx.lineTo(-22, -14 + wag); ctx.stroke();
        ctx.fillStyle = '#92400e'; ctx.beginPath(); ctx.arc(16, -11, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(19, -11, 8.5, 5.5, 2.5); ctx.fill();
    } else if (type === 'cat') {
        const ts = Math.sin(t * 2.2) * 4;
        ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.beginPath(); ctx.ellipse(0, 10, 14, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#475569'; ctx.fillRect(-9, 3, 3.2, 7.5); ctx.fillRect(6, 3, 3.2, 7.5);
        ctx.beginPath(); ctx.roundRect(-12, -6.5, 23, 11.5, 5.5); ctx.fill();
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.8; ctx.beginPath(); ctx.moveTo(-11, -2); ctx.quadraticCurveTo(-21, -13, -15 + ts, -21); ctx.stroke();
        ctx.beginPath(); ctx.arc(12, -9, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fde047'; ctx.beginPath(); ctx.arc(10.5, -9.5, 1.2, 0, Math.PI * 2); ctx.arc(14.2, -9.5, 1.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

function getPrayerPose(timer) { const c = Math.floor(timer / 45) % 3; return c === 2 ? 'pray_qiyam' : (c === 1 ? 'pray_ruku' : 'pray_sujud'); }

/* =========================================================================
   9. ALL INTERACTIVE VECTOR SCENES (RICH ENVIRONMENTS + 15 BESPOKE OUTINGS)
   ========================================================================= */
function renderStreetScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const midPx = pxShift(0.55);
    const fgPx = pxShift(0.95);

    // Spatial 3D Far Horizon (Nile Hills, Minaret, Palm Grove & Sunbeams)
    drawNatureHorizon(ctx, cw, ch, ch * 0.48, isNight, light.warmAlpha);

    // Rich Green Countryside Grass Field + El-Ayyat Canal Strip
    ctx.fillStyle = isNight ? '#0f3d21' : '#22c55e'; ctx.fillRect(0, ch * 0.47, cw, ch * 0.20);
    drawCanalWater(ctx, 0, ch * 0.48, cw, ch * 0.045, isNight);
    drawLushTree(ctx, cw * 0.225 + midPx, ch * 0.63, 0.85, isNight);
    drawPalmTree(ctx, cw * 0.25 + midPx, ch * 0.64, 0.90, isNight);
    drawLushTree(ctx, cw * 0.725 + midPx, ch * 0.64, 0.88, isNight);
    drawPalmTree(ctx, cw * 0.75 + midPx, ch * 0.64, 0.96, isNight);
    drawPalmTree(ctx, cw * 0.96 + midPx, ch * 0.64, 0.84, isNight);

    // Modern 3D Extruded Glass "شركة محراب" Office (Left of Family Villa — clickable!)
    const mX = cw * 0.02 + midPx, mY = ch * 0.30, mW = cw * 0.185, mH = ch * 0.35;
    draw3DExtrusion(ctx, mX, mY, mW, mH, 12, 8, '#020617', '#1e293b', light.shadowOffset);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.roundRect(mX, mY, mW, mH, [6, 6, 0, 0]); ctx.fill();
    ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2; ctx.strokeRect(mX, mY, mW, mH);
    const gGlow = ctx.createLinearGradient(0, ch * 0.38, 0, ch * 0.58);
    gGlow.addColorStop(0, isNight ? '#38bdf8' : '#7dd3fc'); gGlow.addColorStop(1, isNight ? '#0284c7' : '#0ea5e9');
    ctx.fillStyle = gGlow; ctx.fillRect(mX + mW * 0.10, ch * 0.40, mW * 0.80, ch * 0.18);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(mX - 3, mY, mW + 6, 18);
    ctx.fillStyle = '#e0f2fe'; ctx.font = 'bold 11px Cairo'; ctx.textAlign = 'center'; ctx.fillText('شركة محراب', mX + mW / 2, mY + 13);

    // 3D Extruded El-Ayyat Grocery Store with striped awning & fruit crates
    const gX = cw * 0.78 + midPx, gY = ch * 0.39, gW = cw * 0.18, gH = ch * 0.26;
    draw3DExtrusion(ctx, gX, gY, gW, gH, 10, 7, isNight ? '#290f02' : '#d97706', isNight ? '#451a03' : '#f59e0b', light.shadowOffset);
    ctx.fillStyle = isNight ? '#451a03' : '#fed7aa'; ctx.fillRect(gX, gY, gW, gH);
    ctx.strokeStyle = '#9a3412'; ctx.lineWidth = 1.6; ctx.strokeRect(gX, gY, gW, gH);
    for (let s = 0; s < 6; s++) { ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#ffffff'; ctx.fillRect(gX + s * (gW / 6), ch * 0.44, gW / 6, 11); }
    ctx.fillStyle = isNight ? '#fde047' : '#fffbeb'; ctx.fillRect(gX + gW * 0.10, ch * 0.51, gW * 0.80, ch * 0.11);
    ctx.fillStyle = '#9a3412'; ctx.font = 'bold 11px Cairo'; ctx.textAlign = 'center'; ctx.fillText('بقالة العياط', gX + gW / 2, ch * 0.425);
    ctx.fillStyle = '#92400e'; ctx.fillRect(gX + 8, ch * 0.61, 20, 12); ctx.fillStyle = '#ea580c'; ctx.beginPath(); ctx.arc(gX + 18, ch * 0.61, 5, Math.PI, 0); ctx.fill();

    // Detailed 3D Extruded Architectural Family Villa (1-3 Floors + Shutters + Bougainvillea!)
    const floors = state.house.floor3 ? 3 : (state.house.floor2 ? 2 : 1);
    const fh = ch * 0.155, hx = cw * 0.28 + midPx, hw = cw * 0.40, baseY = ch * 0.65;
    const totalH = floors * fh, topY = baseY - totalH;
    draw3DExtrusion(ctx, hx, topY, hw, totalH, 16, 10, isNight ? '#45220e' : '#d6bfa0', isNight ? '#5c2d13' : '#e7d5b8', light.shadowOffset);
    for (let f = 0; f < floors; f++) {
        const fy = baseY - (f + 1) * fh;
        ctx.fillStyle = isNight ? '#6e3a1a' : '#fbf2df'; ctx.fillRect(hx, fy, hw, fh);
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 1.8; ctx.strokeRect(hx, fy, hw, fh);
        ctx.fillStyle = '#d6bfa0'; ctx.fillRect(hx - 4, fy - 3, hw + 8, 5);
        [0.10, 0.71].forEach(wx => {
            const px = hx + hw * wx, py = fy + fh * 0.25, ww = hw * 0.18, wh = fh * 0.46;
            ctx.fillStyle = '#14532d'; ctx.fillRect(px - 6, py, 6, wh); ctx.fillRect(px + ww, py, 6, wh);
            ctx.fillStyle = isNight ? '#fde047' : '#7dd3fc'; ctx.fillRect(px, py, ww, wh);
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.2; ctx.strokeRect(px, py, ww, wh);
        });
        if (f > 0) {
            ctx.fillStyle = '#d6bfa0'; ctx.fillRect(hx + hw * 0.34, fy + fh * 0.68, hw * 0.32, 6);
            for (let b = 0; b <= 6; b++) ctx.fillRect(hx + hw * 0.36 + b * (hw * 0.045), fy + fh * 0.50, 3, fh * 0.18);
            ctx.fillStyle = isNight ? '#fde047' : '#bae6fd'; ctx.fillRect(hx + hw * 0.43, fy + fh * 0.20, hw * 0.14, fh * 0.48);
        }
    }
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.roundRect(hx + hw * 0.43, baseY - fh * 0.68, hw * 0.14, fh * 0.68, [14, 14, 0, 0]); ctx.fill();
    ctx.fillStyle = isNight ? '#fde047' : '#f59e0b';
    ctx.beginPath(); ctx.arc(hx + hw * 0.40, baseY - fh * 0.42, 4, 0, Math.PI * 2); ctx.arc(hx + hw * 0.60, baseY - fh * 0.42, 4, 0, Math.PI * 2); ctx.fill();
    // Climbing Egyptian Bougainvillea (جهنمية) & Flower Beds around Villa
    drawBougainvillea(ctx, hx + 6, baseY - fh * 0.88, hw * 0.28, 18, isNight);
    drawFlowerBed(ctx, hx + 8, baseY + 2, hw * 0.32, isNight);
    drawFlowerBed(ctx, hx + hw * 0.62, baseY + 2, hw * 0.34, isNight);
    if (state.house.fence) {
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.6; ctx.strokeRect(hx - 14, baseY - 16, hw + 28, 22);
        for (let b = hx - 10; b <= hx + hw + 10; b += 12) { ctx.beginPath(); ctx.moveTo(b, baseY - 16); ctx.lineTo(b, baseY + 6); ctx.stroke(); }
    }

    // Spatial 3D Perspective Sidewalk & Asphalt Road
    ctx.fillStyle = isNight ? '#78716c' : '#d6d3d1'; ctx.fillRect(0, ch * 0.65, cw, ch * 0.08);
    drawPerspectiveGrid(ctx, ch * 0.65, ch * 0.73, cw, 'rgba(120,113,108,0.28)', 8);
    ctx.fillStyle = isNight ? '#1e293b' : '#475569'; ctx.fillRect(0, ch * 0.73, cw, ch * 0.27);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.setLineDash([20, 16]); ctx.beginPath(); ctx.moveTo(0, ch * 0.87); ctx.lineTo(cw, ch * 0.87); ctx.stroke(); ctx.setLineDash([]);

    const carX = ((frame * 1.4) % (cw + 220)) - 110;
    ctx.fillStyle = 'rgba(15,23,42,0.28)'; ctx.beginPath(); ctx.ellipse(carX + 33, ch * 0.83 + 24, 34, 5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.roundRect(carX, ch * 0.83, 66, 22, 6); ctx.fill();
    ctx.fillStyle = '#bae6fd'; ctx.fillRect(carX + 12, ch * 0.83 + 3, 40, 8);
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(carX + 15, ch * 0.83 + 22, 6, 0, Math.PI * 2); ctx.arc(carX + 51, ch * 0.83 + 22, 6, 0, Math.PI * 2); ctx.fill();

    // TWO COMPLETELY DISTINCT BROTHERS: مصطفى (taller, chestnut hair, amber sporty jacket) & عبد الرحمن (younger, blue cap, teal shirt)
    const mostafaX = cw * 0.43 + Math.sin(frame * 0.014) * cw * 0.025 + fgPx;
    const abdelX   = cw * 0.70 + Math.cos(frame * 0.012) * cw * 0.025 + fgPx;
    const salamaX  = cw * 0.12 + Math.sin(frame * 0.012) * cw * 0.03 + fgPx;
    const omKarimX = cw * 0.88 + Math.cos(frame * 0.010) * cw * 0.03 + fgPx;
    const isScared = !!(state.strayAnimal && !state.strayAnimal.fleeing);

    drawHuman(ctx, salamaX, ch * 0.74, 0.94, { name: 'عم سلامة', isGalabeya: true, shirtColor: '#64748b', beard: true, pose: 'walk', quote: 'صباح الفل يا أهل بيت العيلة! منورين الشارع والله.', seed: 1, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.27 + fgPx, ch * 0.75, 1.06, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: isScared ? 'scared' : 'idle', quote: isScared ? 'يا لهوي! يا يوسف يا بابا الحقوني!' : 'الجو النهاردة في العياط والطبيعة ترد الروح والله!', shadowOffset: light.shadowOffset });
    drawHuman(ctx, mostafaX, ch * 0.74, 0.90, { name: FAMILY.mostafa, hairColor: '#451a03', shirtColor: '#ea580c', collarStripe: '#fef3c7', pantsColor: '#1e293b', pose: 'walk', emotion: 'joy', quote: state.mostafaSchoolToday ? 'أنا مصطفى! خلصت المدرسة وجاهز أجيبلك طلبات البقالة يا حبيبه!' : 'أنا مصطفى! رايح المدرسة وهتعلم برمجة مع يوسف النهاردة.', seed: 2, shadowOffset: light.shadowOffset });
    drawHuman(ctx, abdelX, ch * 0.79, 0.80, { name: FAMILY.abdelrahman, capColor: '#0284c7', shirtColor: '#0d9488', pantsColor: '#334155', pose: 'walk', emotion: 'happy', quote: state.abdelrahmanSchoolToday ? 'أنا عبد الرحمن! رجعت من المدرسة وهجيب العيش السخن من الفرن!' : 'أنا عبد الرحمن! لابس الكاب وجاهز للمدرسة وماتش الكورة!', seed: 6, shadowOffset: light.shadowOffset });
    drawHuman(ctx, omKarimX, ch * 0.75, 0.94, { name: 'أم كريم', hijabColor: '#1e3a8a', isDress: true, shirtColor: '#3b82f6', pose: 'walk', quote: 'إزيك يا حبيبه يا بنتي؟ سلّميلي على ماما منى!', seed: 5, shadowOffset: light.shadowOffset });
    if (activeActivity.type === 'rescue' && activeActivity.timer > 0) drawHuman(ctx, cw * 0.37 + fgPx, ch * 0.75, 1.05, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'walk', emotion: 'angry', quote: 'امشي من هنا! ما تخافيش يا حبيبه أنا جنبك أهو.', seed: 4 });
    if (state.strayAnimal) { if (state.strayAnimal.fleeing) state.strayAnimal.x += 0.012; drawAnimal(state.strayAnimal.type, cw * state.strayAnimal.x, ch * 0.80, 1.15); }
    drawNatureParticles(ctx, cw, ch, isNight);
    drawWeatherRain(ctx, cw, ch);
}

function renderHouseInteriorScene() {
    const midY = ch * 0.50, lesson = getTodayMathLesson();
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(cw * 0.45, 0, cw * 0.55, midY);
    ctx.fillStyle = '#ecfdf5'; ctx.fillRect(cw * 0.25, 0, cw * 0.20, midY);
    ctx.fillStyle = '#ffedd5'; ctx.fillRect(0, 0, cw * 0.25, midY);
    ctx.fillStyle = '#e0e7ff'; ctx.fillRect(cw * 0.50, midY, cw * 0.50, midY);
    ctx.fillStyle = '#fce7f3'; ctx.fillRect(0, midY, cw * 0.50, midY);

    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, midY); ctx.lineTo(cw, midY); ctx.moveTo(cw * 0.25, 0); ctx.lineTo(cw * 0.25, midY); ctx.moveTo(cw * 0.45, 0); ctx.lineTo(cw * 0.45, midY); ctx.moveTo(cw * 0.50, midY); ctx.lineTo(cw * 0.50, ch); ctx.stroke();

    ctx.fillStyle = '#78350f'; ctx.font = 'bold 11px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('الصالة والسفرة ودرس الرياضيات', cw * 0.725, 42, cw * 0.52);
    ctx.fillText('ركن العبادة (انقري)', cw * 0.35, 42, cw * 0.18);
    ctx.fillText('المطبخ المصري', cw * 0.125, 42, cw * 0.23);
    ctx.fillText('ركن يوسف (الذكاء الاصطناعي)', cw * 0.75, midY + 18, cw * 0.46);
    ctx.fillText('غرفة المذاكرة، مرسم سلمى والسكين كير', cw * 0.25, midY + 18, cw * 0.46);

    ctx.fillStyle = '#0d9488'; ctx.beginPath(); ctx.roundRect(cw * 0.30, ch * 0.28, cw * 0.10, ch * 0.16, 4); ctx.fill();
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(cw * 0.03, ch * 0.32, cw * 0.09, ch * 0.14);
    ctx.fillStyle = '#334155'; ctx.fillRect(cw * 0.045, ch * 0.27, cw * 0.055, ch * 0.05);

    const act = activeActivity.timer > 0 ? activeActivity.type : null;
    if (act === 'cooking' || state.cookedDish) {
        ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 2;
        for (let s = 0; s < 3; s++) { const sy = ch * 0.26 - ((frame * 0.5 + s * 10) % 24); ctx.beginPath(); ctx.moveTo(cw * 0.06 + s * 7, sy); ctx.lineTo(cw * 0.06 + s * 7, sy - 9); ctx.stroke(); }
    }

    ctx.fillStyle = '#92400e'; ctx.fillRect(cw * 0.52, ch * 0.35, cw * 0.18, 9);
    if (state.cookedDish) { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(cw * 0.61, ch * 0.34, 14, 5, 0, 0, Math.PI * 2); ctx.fill(); }

    if (act === 'praying_cong') {
        const pPose = getPrayerPose(activeActivity.timer);
        ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.roundRect(cw * 0.54, ch * 0.22, cw * 0.36, ch * 0.24, 6); ctx.fill();
        drawHuman(ctx, cw * 0.72, ch * 0.32, 0.72, { name: FAMILY.father, isGalabeya: true, shirtColor: '#f8fafc', beard: true, pose: pPose });
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.68, { isHeroine: true, pose: pPose });
        drawHuman(ctx, cw * 0.72, ch * 0.44, 0.68, { shirtColor: '#4338ca', glasses: true, pose: pPose });
        drawHuman(ctx, cw * 0.82, ch * 0.44, 0.66, { hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: pPose });
    } else if (act === 'reconcile') {
        // Live Romantic Reconciliation Scene: Yusuf giving Roses & Chocolate to Habiba!
        drawHuman(ctx, cw * 0.65, ch * 0.44, 0.78, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'reconcile' });
        drawHuman(ctx, cw * 0.78, ch * 0.44, 0.78, { name: FAMILY.heroineShort, isHeroine: true, pose: 'idle' });
        ctx.fillStyle = '#e11d48';
        for (let h = 0; h < 3; h++) {
            const hy = ch * 0.28 - ((frame * 0.4 + h * 14) % 28);
            ctx.beginPath(); ctx.arc(cw * (0.68 + h * 0.03), hy, 3.2, 0, Math.PI * 2); ctx.fill();
        }
    } else if (act === 'massage') {
        drawHuman(ctx, cw * 0.68, ch * 0.44, 0.75, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.77, ch * 0.44, 0.75, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'massage' });
        drawHuman(ctx, cw * 0.56, ch * 0.44, 0.75, { name: FAMILY.heroineShort, isHeroine: true, pose: 'coffee' });
    } else if (act === 'coffee') {
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.75, { name: FAMILY.heroineShort, isHeroine: true, pose: 'coffee' });
        drawHuman(ctx, cw * 0.74, ch * 0.44, 0.75, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.85, ch * 0.44, 0.75, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'sit' });
    } else if (act === 'eating') {
        drawHuman(ctx, cw * 0.57, ch * 0.44, 0.74, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.68, ch * 0.44, 0.74, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.80, ch * 0.44, 0.76, { name: FAMILY.heroineShort, isHeroine: true });
    } else if (act === 'tidying') {
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.75, { name: FAMILY.heroineShort, isHeroine: true, pose: 'tidy' });
        drawHuman(ctx, cw * 0.76, ch * 0.44, 0.75, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'tidy', seed: 3 });
    } else {
        if (state.fatherMode === 'home_math') {
            ctx.fillStyle = '#14532d'; ctx.fillRect(cw * 0.76, ch * 0.14, cw * 0.20, ch * 0.18);
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.5; ctx.strokeRect(cw * 0.76, ch * 0.14, cw * 0.20, ch * 0.18);
            ctx.fillStyle = '#fde047'; ctx.font = 'bold 8.5px Cairo'; ctx.textAlign = 'center';
            ctx.fillText(lesson.title, cw * 0.86, ch * 0.20, cw * 0.18);
            ctx.fillStyle = '#ffffff'; ctx.fillText(lesson.eq1, cw * 0.86, ch * 0.28, cw * 0.18);
            drawHuman(ctx, cw * 0.73, ch * 0.44, 0.75, { name: 'أ. ' + FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'teach' });
            drawHuman(ctx, cw * 0.86, ch * 0.45, 0.56, { name: 'طالب', shirtColor: '#0284c7', pose: 'study' });
        } else {
            drawHuman(ctx, cw * 0.80, ch * 0.44, 0.75, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true });
        }
        if (state.visitors.sister) {
            drawHuman(ctx, cw * 0.49, ch * 0.39, 0.68, { name: FAMILY.sister, hijabColor: '#7e22ce', khimar: true, isDress: true, shirtColor: '#a855f7', emotion: 'joy', quote: 'إزيك يا حبيبه! جيتلك أنا وجوزي وأحمد وأنس نقضي اليوم معاكم!' });
            drawHuman(ctx, cw * 0.59, ch * 0.39, 0.68, { name: 'جوز منه', shirtColor: '#334155', emotion: 'happy', quote: 'أهلاً بأهل بيت العيلة الكرام! عاملة إيه يا حبيبه؟' });
            drawHuman(ctx, cw * 0.52, ch * 0.48, 0.58, { name: FAMILY.nephew1, shirtColor: '#0ea5e9', pantsColor: '#1e3a8a', pose: 'walk', emotion: 'joy', quote: 'يا خالتو حبيبه أنا أحمد! هغلب عمر في الكورة النهاردة!', seed: 5 });
            drawHuman(ctx, cw * 0.64, ch * 0.48, 0.56, { name: FAMILY.nephew2, shirtColor: '#16a34a', pantsColor: '#14532d', pose: 'idle', emotion: 'happy', quote: 'خالتو حبيبه أنا أنس! عايز أرسم عربية حلوة مع سلمى!', seed: 7 });
        }
        if (state.visitors.brother) drawHuman(ctx, cw * 0.92, ch * 0.44, 0.74, { name: FAMILY.brother, shirtColor: '#0284c7', pose: 'sit' });
        if (state.visitors.relative) {
            const rel = state.visitors.relative;
            drawHuman(ctx, cw * 0.56, ch * 0.44, 0.73, { name: rel.name, hijabColor: rel.gender === 'f' ? rel.hijab : null, isDress: rel.gender === 'f', shirtColor: rel.outfit, beard: rel.gender === 'm' });
        }
    }

    if (act === 'cooking') {
        drawHuman(ctx, cw * 0.10, ch * 0.44, 0.74, { name: FAMILY.heroineShort, isHeroine: true, pose: 'cook' });
        drawHuman(ctx, cw * 0.19, ch * 0.44, 0.73, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'cook', seed: 2 });
    } else if (act !== 'tidying' && act !== 'praying_cong' && act !== 'massage') {
        drawHuman(ctx, cw * 0.16, ch * 0.44, 0.74, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'cook' });
    }

    // Yusuf AI Studio + مصطفى learning coding with Yusuf!
    ctx.fillStyle = '#475569'; ctx.fillRect(cw * 0.62, ch * 0.78, cw * 0.26, 9);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(cw * 0.65, ch * 0.63, cw * 0.09, ch * 0.14);
    if (state.house.aiOffice) ctx.fillRect(cw * 0.76, ch * 0.63, cw * 0.09, ch * 0.14);
    ctx.fillStyle = '#22c55e';
    for (let ln = 0; ln < 4; ln++) ctx.fillRect(cw * 0.66, ch * 0.65 + ln * 7, cw * (0.03 + ((ln * 17 + Math.floor(frame / 12)) % 5) * 0.01), 2);
    if (act !== 'eating' && act !== 'praying_cong' && act !== 'coffee' && act !== 'reconcile') {
        drawHuman(ctx, cw * 0.59, ch * 0.90, 0.78, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'laptop' });
    }
    if (act === 'working_husband') drawHuman(ctx, cw * 0.74, ch * 0.90, 0.78, { name: FAMILY.heroineShort, isHeroine: true, pose: 'laptop' });
    drawHuman(ctx, cw * 0.90, ch * 0.91, 0.68, { name: FAMILY.mostafa, hairColor: '#451a03', shirtColor: '#ea580c', collarStripe: '#fef3c7', pantsColor: '#1e293b', pose: 'study', emotion: 'focused', quote: 'أنا مصطفى! بتفرج على يوسف وهو بيكتب كود الذكاء الاصطناعي في محراب!', seed: 2 });

    // Salma's Easel + Omar + عبد الرحمن + Skincare Vanity
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cw * 0.06, ch * 0.90); ctx.lineTo(cw * 0.095, ch * 0.65); ctx.lineTo(cw * 0.13, ch * 0.90); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.055, ch * 0.67, cw * 0.08, ch * 0.14);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(cw * 0.06, ch * 0.68, cw * 0.07, ch * 0.06);
    ctx.fillStyle = '#22c55e'; ctx.fillRect(cw * 0.06, ch * 0.74, cw * 0.07, ch * 0.06);
    ctx.fillStyle = '#f9a8d4'; ctx.beginPath(); ctx.ellipse(cw * 0.43, ch * 0.66, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.ellipse(cw * 0.43, ch * 0.66, 12, 16, 0, 0, Math.PI * 2); ctx.fill();

    drawHuman(ctx, cw * 0.15, ch * 0.91, 0.66, { name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', pose: 'paint' });
    drawHuman(ctx, cw * 0.27, ch * 0.91, 0.66, { name: FAMILY.son, shirtColor: '#16a34a', pose: 'study', seed: 5 });
    if (act === 'studying') drawHuman(ctx, cw * 0.41, ch * 0.91, 0.74, { name: FAMILY.heroineShort, isHeroine: true, pose: 'study' });
    else if (act === 'skincare') drawHuman(ctx, cw * 0.42, ch * 0.91, 0.76, { name: FAMILY.heroineShort, isHeroine: true, pose: 'skincare' });
    else drawHuman(ctx, cw * 0.39, ch * 0.91, 0.62, { name: FAMILY.abdelrahman, capColor: '#0284c7', shirtColor: '#0d9488', pantsColor: '#334155', pose: 'study', emotion: 'happy', quote: 'أنا عبد الرحمن! بذاكر الواجب جنب عمر وسلمى!', seed: 6 });
}

function renderSchoolScene() {
    const lesson = getTodayMathLesson();
    ctx.fillStyle = '#fefce8'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#e7e5e4'; ctx.fillRect(0, ch * 0.62, cw, ch * 0.38);
    drawPerspectiveGrid(ctx, ch * 0.62, ch, cw, 'rgba(120,113,108,0.22)', 6);
    // Classroom window looking out at El-Ayyat sky & palm tree
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(cw * 0.02, ch * 0.14, cw * 0.09, ch * 0.28);
    ctx.fillStyle = '#16a34a'; ctx.beginPath(); ctx.arc(cw * 0.065, ch * 0.37, 16, Math.PI, 0); ctx.fill();
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 3; ctx.strokeRect(cw * 0.02, ch * 0.14, cw * 0.09, ch * 0.28);

    // Chalkboard with Daily Changing Math Lesson & Geometric Diagram!
    ctx.fillStyle = '#14532d'; ctx.fillRect(cw * 0.14, ch * 0.08, cw * 0.72, ch * 0.36);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.strokeRect(cw * 0.14, ch * 0.08, cw * 0.72, ch * 0.36);
    ctx.fillStyle = '#fde047'; ctx.font = 'bold 13px Cairo'; ctx.textAlign = 'center';
    ctx.fillText(`درس اليوم (أ. مجدي شعبان): ${lesson.title}`, cw * 0.53, ch * 0.17, cw * 0.50);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 12px Cairo';
    ctx.fillText(lesson.eq1, cw * 0.53, ch * 0.27, cw * 0.50);
    ctx.fillStyle = '#bbf7d0'; ctx.font = 'bold 11px Cairo';
    ctx.fillText(lesson.eq2, cw * 0.53, ch * 0.36, cw * 0.50);

    // Dynamic Math Diagram on Left side of Chalkboard
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    if (lesson.fig === 'triangle') {
        ctx.beginPath(); ctx.moveTo(cw * 0.19, ch * 0.36); ctx.lineTo(cw * 0.25, ch * 0.18); ctx.lineTo(cw * 0.30, ch * 0.36); ctx.closePath(); ctx.stroke();
    } else if (lesson.fig === 'circle') {
        ctx.beginPath(); ctx.arc(cw * 0.24, ch * 0.27, 22, 0, Math.PI * 2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(cw * 0.24, ch * 0.27); ctx.lineTo(cw * 0.24 + 22, ch * 0.27); ctx.stroke();
    } else if (lesson.fig === 'venn') {
        ctx.beginPath(); ctx.arc(cw * 0.22, ch * 0.27, 17, 0, Math.PI * 2); ctx.arc(cw * 0.26, ch * 0.27, 17, 0, Math.PI * 2); ctx.stroke();
    } else {
        ctx.beginPath(); ctx.moveTo(cw * 0.18, ch * 0.36); ctx.quadraticCurveTo(cw * 0.24, ch * 0.12, cw * 0.30, ch * 0.36); ctx.stroke();
    }

    drawHuman(ctx, cw * 0.44, ch * 0.58, 0.96, { name: 'أ. ' + FAMILY.father, shirtColor: '#334155', pantsColor: '#1e293b', beard: true, pose: 'teach', quote: `ركزوا يا أولاد في درس ${lesson.title}!` });
    drawHuman(ctx, cw * 0.62, ch * 0.60, 0.94, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'coffee', quote: 'جبتلك فنجان قهوة يا بابا وأطمن على مصطفى وعبد الرحمن!' });

    ctx.fillStyle = '#b45309'; ctx.fillRect(cw * 0.10, ch * 0.78, cw * 0.80, 12);
    drawHuman(ctx, cw * 0.18, ch * 0.89, 0.74, { name: FAMILY.mostafa, hairColor: '#451a03', shirtColor: '#ea580c', collarStripe: '#fef3c7', pose: 'study', emotion: 'focused', quote: 'أنا مصطفى! فهمت المعادلة يا بابا وهحلها على السبورة!', seed: 1 });
    drawHuman(ctx, cw * 0.35, ch * 0.89, 0.68, { name: FAMILY.abdelrahman, capColor: '#0284c7', shirtColor: '#0d9488', pose: 'study', emotion: 'happy', quote: 'أنا عبد الرحمن! شرح بابا مجدي في الرياضة مفيش أسهل منه!', seed: 2 });
    drawHuman(ctx, cw * 0.52, ch * 0.89, 0.68, { name: 'طالب', shirtColor: '#059669', pose: 'study', seed: 3 });
    drawHuman(ctx, cw * 0.68, ch * 0.89, 0.68, { name: 'طالبة', hijabColor: '#f3e8ff', isDress: true, shirtColor: '#7e22ce', pose: 'study', seed: 4 });
    drawHuman(ctx, cw * 0.83, ch * 0.89, 0.68, { name: 'طالب', shirtColor: '#334155', pose: 'study', seed: 5 });
}

function renderFarmScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const midPx = pxShift(0.50);
    const fgPx = pxShift(0.95);

    // Spatial 3D Far Horizon & Lush Countryside Fields
    drawNatureHorizon(ctx, cw, ch, ch * 0.42, isNight, light.warmAlpha);
    ctx.fillStyle = isNight ? '#14532d' : '#4ade80'; ctx.fillRect(0, ch * 0.40, cw, ch * 0.60);
    drawPerspectiveGrid(ctx, ch * 0.44, ch, cw, isNight ? 'rgba(20,83,45,0.35)' : 'rgba(22,163,74,0.22)', 7);
    // El-Ayyat Irrigation Canal running across the upper farm
    drawCanalWater(ctx, 0, ch * 0.41, cw, ch * 0.055, isNight);
    drawFlowerBed(ctx, cw * 0.38 + midPx, ch * 0.48, cw * 0.24, isNight);
    drawLushTree(ctx, cw * 0.21 + midPx, ch * 0.46, 0.88, isNight);
    drawPalmTree(ctx, cw * 0.26 + midPx, ch * 0.47, 0.86, isNight);
    drawLushTree(ctx, cw * 0.72 + midPx, ch * 0.46, 0.90, isNight);
    drawPalmTree(ctx, cw * 0.66 + midPx, ch * 0.45, 0.92, isNight);
    drawPalmTree(ctx, cw * 0.90 + midPx, ch * 0.46, 0.84, isNight);

    // 3D Extruded Red Egyptian Farm Barn
    const bX = cw * 0.03 + midPx, bY = ch * 0.28, bW = cw * 0.16, bH = ch * 0.22;
    draw3DExtrusion(ctx, bX, bY, bW, bH, 12, 8, isNight ? '#450a0a' : '#7f1d1d', null, light.shadowOffset);
    ctx.fillStyle = isNight ? '#7f1d1d' : '#b91c1c'; ctx.fillRect(bX, bY, bW, bH);
    ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.moveTo(bX - 6, bY); ctx.lineTo(bX + bW / 2, ch * 0.17); ctx.lineTo(bX + bW + 14, bY - 6); ctx.lineTo(bX + bW + 6, bY); ctx.closePath(); ctx.fill();

    if (state.animals.pigeons) {
        ctx.fillStyle = isNight ? '#78716c' : '#d6d3d1';
        ctx.beginPath(); ctx.moveTo(cw * 0.26 + midPx, ch * 0.50); ctx.lineTo(cw * 0.28 + midPx, ch * 0.22); ctx.lineTo(cw * 0.34 + midPx, ch * 0.22); ctx.lineTo(cw * 0.36 + midPx, ch * 0.50); ctx.closePath(); ctx.fill();
        drawAnimal('pigeon', cw * 0.31 + Math.sin(frame * 0.04) * 38, ch * 0.17, 0.95);
    }
    if (state.animals.ducks) { ctx.fillStyle = isNight ? '#0369a1' : '#38bdf8'; ctx.beginPath(); ctx.ellipse(cw * 0.15, ch * 0.79, cw * 0.105, ch * 0.085, 0, 0, Math.PI * 2); ctx.fill(); drawAnimal('duck', cw * 0.14 + Math.sin(frame * 0.03) * 14, ch * 0.78, 1.0); }
    if (state.animals.cows) drawAnimal('cow', cw * 0.11, ch * 0.60, 1.02);
    if (state.animals.sheep) drawAnimal('sheep', cw * 0.28, ch * 0.64, 0.95);
    if (state.animals.chickens) { drawAnimal('chicken', cw * 0.33, ch * 0.82, 0.95); drawAnimal('chicken', cw * 0.38, ch * 0.86, 0.82); }

    const fx = cw * 0.44, fy = ch * 0.53, fw = cw * 0.52, fh = ch * 0.41, pw = fw / 3 - 8, ph = fh / 2 - 8;
    state.plots.forEach((p, i) => {
        const px = fx + (i % 3) * (fw / 3) + 4, py = fy + Math.floor(i / 3) * (fh / 2) + 4;
        // 3D Raised Earthen Crop Bed
        ctx.fillStyle = isNight ? '#290f02' : '#572606'; ctx.beginPath(); ctx.roundRect(px + 3, py + 4, pw, ph, 10); ctx.fill();
        ctx.fillStyle = isNight ? '#451a03' : '#78350f'; ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill();
        if (p.crop) {
            const c = CROPS[p.crop], sw = Math.sin(frame * 0.05 + i) * 2.5;
            for (let k = 0; k < 4; k++) {
                const cx = px + pw * (0.18 + k * 0.21), cy = py + ph * 0.65;
                ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sw, cy - (p.ready ? 18 : 10)); ctx.stroke();
                ctx.fillStyle = p.ready ? c.color : '#4ade80'; ctx.beginPath(); ctx.arc(cx + sw, cy - (p.ready ? 20 : 11), p.ready ? 6.5 : 4, 0, Math.PI * 2); ctx.fill();
            }
            if (p.ready) { ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5; ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2); }
        }
    });

    drawHuman(ctx, cw * 0.37 + fgPx, ch * 0.56, 0.88, { name: FAMILY.heroineShort, isHeroine: true, pose: 'walk', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.49 + fgPx, ch * 0.49, 0.86, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.59 + fgPx, ch * 0.49, 0.84, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.68 + fgPx, ch * 0.49, 0.68, { name: FAMILY.son, shirtColor: '#16a34a', seed: 3, shadowOffset: light.shadowOffset });
    drawNatureParticles(ctx, cw, ch, isNight);
    drawWeatherRain(ctx, cw, ch);
}

function renderTravelScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight, speed = travelState.active ? 5.2 : 1.6, scroll = (frame * speed) % cw;
    ctx.fillStyle = isNight ? 'rgba(30,41,59,0.7)' : 'rgba(217,119,6,0.35)';
    ctx.beginPath(); ctx.moveTo(cw * 0.62, ch * 0.52); ctx.lineTo(cw * 0.72, ch * 0.33); ctx.lineTo(cw * 0.82, ch * 0.52); ctx.moveTo(cw * 0.78, ch * 0.52); ctx.lineTo(cw * 0.85, ch * 0.38); ctx.lineTo(cw * 0.92, ch * 0.52); ctx.fill();
    ctx.fillStyle = isNight ? '#14532d' : '#16a34a'; ctx.fillRect(0, ch * 0.52, cw, ch * 0.16);
    for (let i = 0; i < 6; i++) {
        const bx = ((i * (cw / 5) - scroll + cw) % cw);
        if (travelState.progress < 52) drawPalmTree(ctx, bx, ch * 0.60, 0.8, isNight);
        else { ctx.fillStyle = isNight ? '#334155' : '#94a3b8'; ctx.fillRect(bx, ch * 0.28, 42, ch * 0.32); }
    }
    ctx.fillStyle = isNight ? '#0f172a' : '#334155'; ctx.fillRect(0, ch * 0.65, cw, ch * 0.35);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.setLineDash([30, 24]); ctx.lineDashOffset = frame * speed;
    ctx.beginPath(); ctx.moveTo(0, ch * 0.82); ctx.lineTo(cw, ch * 0.82); ctx.stroke(); ctx.setLineDash([]);

    const busX = cw * 0.40, busY = ch * 0.72 + Math.sin(frame * 0.45) * 1.5;
    ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(busX, busY, 134, 50, 12); ctx.fill();
    ctx.fillStyle = '#0284c7'; ctx.fillRect(busX, busY + 27, 134, 11);
    ctx.fillStyle = '#7dd3fc'; ctx.fillRect(busX + 12, busY + 8, 26, 15); ctx.fillRect(busX + 46, busY + 8, 26, 15); ctx.fillRect(busX + 80, busY + 8, 38, 15);
    ctx.fillStyle = getOutfit().hijab; ctx.beginPath(); ctx.arc(busX + 59, busY + 18, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(busX + 28, busY + 50, 11, 0, Math.PI * 2); ctx.arc(busX + 104, busY + 50, 11, 0, Math.PI * 2); ctx.fill();
    if (travelState.active) {
        travelState.progress += 0.8;
        ctx.fillStyle = 'rgba(15,23,42,0.65)'; ctx.beginPath(); ctx.roundRect(cw * 0.25, ch * 0.12, cw * 0.50, 18, 9); ctx.fill();
        ctx.fillStyle = '#22c55e'; ctx.beginPath(); ctx.roundRect(cw * 0.25, ch * 0.12, (cw * 0.50) * (travelState.progress / 100), 18, 9); ctx.fill();
        if (travelState.progress >= 100) { travelState.active = false; state.uniSubView = 'campus'; switchScene('uni'); showToast('وصلتِ بالسلامة إلى جامعة القاهرة! 🎓'); }
    }
    drawWeatherRain(ctx, cw, ch);
}

function renderUniScene() {
    if (state.uniSubView === 'hall') { renderHallSubScene(); return; }
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes), isNight = light.isNight;
    ctx.fillStyle = isNight ? '#44403c' : '#e7e5e4'; ctx.fillRect(0, ch * 0.58, cw, ch * 0.42);
    drawPalmTree(ctx, cw * 0.08, ch * 0.64, 0.9, isNight);
    ctx.fillStyle = isNight ? '#78716c' : '#fef3c7'; ctx.fillRect(cw * 0.16, ch * 0.34, cw * 0.52, ch * 0.26);
    ctx.fillStyle = isNight ? '#115e59' : '#0f766e'; ctx.beginPath(); ctx.arc(cw * 0.42, ch * 0.34, cw * 0.115, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isNight ? '#a8a29e' : '#d6d3d1'; for (let i = 0; i < 6; i++) ctx.fillRect(cw * (0.21 + i * 0.082), ch * 0.38, 10, ch * 0.22);
    ctx.fillStyle = isNight ? '#451a03' : '#92400e'; ctx.fillRect(cw * 0.72, ch * 0.36, cw * 0.25, ch * 0.24);
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 12px Cairo'; ctx.textAlign = 'center'; ctx.fillText('مكتبة المحاضرات', cw * 0.845, ch * 0.43);

    drawHuman(ctx, cw * 0.38, ch * 0.82, 0.94, { name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'walk', shadowOffset: light.shadowOffset });
    FAMILY.friends.forEach((fr, idx) => drawHuman(ctx, cw * (0.50 + idx * 0.105), ch * 0.81, 0.85, { name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, seed: idx + 1 }));
    drawWeatherRain(ctx, cw, ch);
}

function renderHallSubScene() {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.22, ch * 0.05, cw * 0.56, ch * 0.21);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5; ctx.strokeRect(cw * 0.22, ch * 0.05, cw * 0.56, ch * 0.21);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 13px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('مدرج جامعة القاهرة الكبير — حضور 200 طالب وطالبة', cw * 0.50, ch * 0.14);
    ctx.fillStyle = '#0284c7'; ctx.font = 'bold 10px Cairo';
    ctx.fillText(state.stage === 'doctor' ? 'محاضرة د. حبيبه مجدي' : 'محاضرة البحث العلمي والتطبيقات الحديثة', cw * 0.50, ch * 0.21);
    ctx.fillStyle = '#78350f'; ctx.fillRect(cw * 0.46, ch * 0.31, cw * 0.08, ch * 0.09);
    if (state.stage === 'doctor') drawHuman(ctx, cw * 0.50, ch * 0.36, 0.72, { name: 'د. ' + FAMILY.heroine, isHeroine: true, whiteCoat: true });
    else drawHuman(ctx, cw * 0.50, ch * 0.36, 0.70, { name: 'أستاذ المادة', shirtColor: '#1e293b', beard: true, pose: 'teach' });

    const crowdColors = ['#1e3a8a', '#7e22ce', '#0f766e', '#9f1239', '#334155', '#0369a1', '#b45309', '#4d7c0f'];
    const hijabPalette = ['#f8fafc', '#fde68a', '#f3e8ff', '#fce7f3', '#e0f2fe', '#d6c3a5'];
    for (let row = 0; row < 7; row++) {
        const ry = ch * (0.44 + row * 0.062), seats = 28;
        ctx.fillStyle = row % 2 === 0 ? '#92400e' : '#78350f'; ctx.fillRect(cw * 0.03, ry, cw * 0.94, 7);
        for (let s = 0; s < seats; s++) {
            if (s === 13 || s === 14) continue;
            const sx = cw * (0.055 + (s / (seats - 1)) * 0.89), isFemale = (row + s) % 2 === 0;
            ctx.fillStyle = crowdColors[(row * 7 + s * 3) % crowdColors.length];
            ctx.beginPath(); ctx.roundRect(sx - 6, ry - 9, 12, 9, 3); ctx.fill();
            if (isFemale) {
                ctx.fillStyle = hijabPalette[(row + s) % hijabPalette.length]; ctx.beginPath(); ctx.arc(sx, ry - 13, 4.6, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f5cba7'; ctx.beginPath(); ctx.arc(sx, ry - 12.5, 2.5, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = '#f5cba7'; ctx.beginPath(); ctx.arc(sx, ry - 13, 3.8, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1c1917'; ctx.beginPath(); ctx.arc(sx, ry - 14.5, 3.8, Math.PI, Math.PI * 2); ctx.fill();
            }
        }
    }
    ctx.fillStyle = '#b45309'; ctx.fillRect(cw * 0.08, ch * 0.90, cw * 0.84, 14);
    if (state.stage !== 'doctor') drawHuman(ctx, cw * 0.50, ch * 0.93, 0.84, { name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'study' });
    [0.24, 0.37, 0.63, 0.76].forEach((fx, i) => {
        const fr = FAMILY.friends[i];
        drawHuman(ctx, cw * fx, ch * 0.93, 0.78, { name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, pose: 'study', seed: i });
    });
}

function renderWorshipCornerScene() {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, ch);
    wallGrad.addColorStop(0, '#134e4a'); wallGrad.addColorStop(0.62, '#115e59'); wallGrad.addColorStop(0.62, '#78350f'); wallGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = wallGrad; ctx.fillRect(0, 0, cw, ch);
    ctx.save(); ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.28, cw * 0.13, Math.PI, 0); ctx.lineTo(cw * 0.63, ch * 0.54); ctx.lineTo(cw * 0.37, ch * 0.54); ctx.closePath();
    ctx.clip(); drawDynamicSky(ctx, cw, ch * 0.9, state.timeMinutes); ctx.restore();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.28, cw * 0.13, Math.PI, 0); ctx.lineTo(cw * 0.63, ch * 0.54); ctx.lineTo(cw * 0.37, ch * 0.54); ctx.closePath(); ctx.stroke();

    const lx = cw * 0.24, ly = ch * 0.28;
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 16); ctx.stroke();
    const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 75); lGlow.addColorStop(0, 'rgba(253,224,71,0.55)'); lGlow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = lGlow; ctx.beginPath(); ctx.arc(lx, ly, 75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.roundRect(lx - 10, ly - 14, 20, 28, 6); ctx.fill();
    ctx.fillStyle = '#0d9488'; ctx.beginPath(); ctx.roundRect(cw * 0.34, ch * 0.66, cw * 0.32, ch * 0.24, 8); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.strokeRect(cw * 0.36, ch * 0.68, cw * 0.28, ch * 0.20);
    const isPraying = activeActivity.type === 'worship' && activeActivity.timer > 0;
    drawHuman(ctx, cw * 0.50, ch * 0.78, 1.18, { name: FAMILY.heroine, isHeroine: true, pose: isPraying ? getPrayerPose(activeActivity.timer) : 'sit' });
}

/* --- 15 BESPOKE REALISTIC EL-AYYAT OUTING VENUES (EACH PLACE HAS ITS OWN ART!) --- */
function renderOutingScene() {
    const id = state.activeOutingId || 1;
    const place = AYYAT_OUTINGS.find(o => o.id === id) || AYYAT_OUTINGS[0];
    const light = drawDynamicSky(ctx, cw, ch, id === 5 ? 1090 : state.timeMinutes);
    const isNight = light.isNight;

    if (id === 1 || id === 2) {
        // 1: كورنيش النيل بالعياط | 2: كافيه على النيل بالعياط
        const water = ctx.createLinearGradient(0, ch * 0.44, 0, ch * 0.72);
        water.addColorStop(0, isNight ? '#0f172a' : '#0284c7'); water.addColorStop(1, isNight ? '#1e3a5f' : '#38bdf8');
        ctx.fillStyle = water; ctx.fillRect(0, ch * 0.44, cw, ch * 0.28);
        const fx = ((frame * 0.35) % (cw + 80)) - 40;
        ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.moveTo(fx, ch * 0.56); ctx.lineTo(fx + 36, ch * 0.56); ctx.lineTo(fx + 28, ch * 0.62); ctx.lineTo(fx + 8, ch * 0.62); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.moveTo(fx + 18, ch * 0.56); ctx.lineTo(fx + 18, ch * 0.42); ctx.lineTo(fx + 34, ch * 0.54); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, ch * 0.70, cw, ch * 0.30);
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, ch * 0.70); ctx.lineTo(cw, ch * 0.70); ctx.stroke();
        if (id === 2) {
            // Fairy-lit Riverside Cafe Pergola
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5; ctx.strokeRect(cw * 0.24, ch * 0.32, cw * 0.52, ch * 0.38);
            for (let l = 0; l < 7; l++) { ctx.fillStyle = '#fef08a'; ctx.beginPath(); ctx.arc(cw * (0.28 + l * 0.072), ch * 0.35, 3.5, 0, Math.PI * 2); ctx.fill(); }
            ctx.fillStyle = '#92400e'; ctx.fillRect(cw * 0.44, ch * 0.78, cw * 0.12, 8);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.47, ch * 0.74, 7, 5); ctx.fillRect(cw * 0.52, ch * 0.74, 7, 5);
        }
    } else if (id === 4) {
        // 4: ميدان العياط (Central Fountain & Clock Monument)
        ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, ch * 0.54, cw, ch * 0.46);
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.ellipse(cw * 0.50, ch * 0.62, 65, 18, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(cw * 0.48, ch * 0.34, cw * 0.04, ch * 0.28);
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.34, 14, 0, Math.PI * 2); ctx.fill();
    } else if (id === 5) {
        // 5: كوبري العياط العلوي وقت الغروب
        ctx.fillStyle = '#15803d'; ctx.fillRect(0, ch * 0.52, cw, ch * 0.48);
        ctx.fillStyle = '#475569'; ctx.fillRect(0, ch * 0.66, cw, ch * 0.18);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, ch * 0.64); ctx.lineTo(cw, ch * 0.64); ctx.stroke();
        for (let b = 20; b < cw; b += 40) { ctx.beginPath(); ctx.moveTo(b, ch * 0.64); ctx.lineTo(b, ch * 0.70); ctx.stroke(); }
    } else if (id === 6 || id === 15) {
        // 6: حديقة العياط العامة | 15: تمشية وسط الأراضي الزراعية الخضراء
        ctx.fillStyle = isNight ? '#14532d' : '#22c55e'; ctx.fillRect(0, ch * 0.46, cw, ch * 0.54);
        drawPalmTree(ctx, cw * 0.14, ch * 0.62, 0.95, isNight); drawPalmTree(ctx, cw * 0.84, ch * 0.62, 1.0, isNight);
        ctx.fillStyle = id === 6 ? '#e7e5e4' : '#d6b892'; ctx.fillRect(0, ch * 0.74, cw, ch * 0.26);
        if (id === 6) {
            // Colorful Flowerbeds
            for (let fl = 0; fl < 10; fl++) { ctx.fillStyle = fl % 2 === 0 ? '#f43f5e' : '#facc15'; ctx.beginPath(); ctx.arc(cw * (0.08 + fl * 0.09), ch * 0.70, 5, 0, Math.PI * 2); ctx.fill(); }
        }
    } else if (id === 7) {
        // 7: مركز شباب العياط (Football Pitch & Goalposts)
        ctx.fillStyle = '#16a34a'; ctx.fillRect(0, ch * 0.48, cw, ch * 0.52);
        ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.5; ctx.strokeRect(cw * 0.12, ch * 0.54, cw * 0.76, ch * 0.34);
        ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.71, 28, 0, Math.PI * 2); ctx.stroke();
    } else if (id === 12) {
        // 12: مكتبة وقرطاسية العياط (Bookshelves & Art Supplies for Salma)
        ctx.fillStyle = '#fef3c7'; ctx.fillRect(0, 0, cw, ch);
        const bCols = ['#dc2626', '#2563eb', '#16a34a', '#9333ea', '#d97706'];
        for (let r = 0; r < 3; r++) {
            ctx.fillStyle = '#78350f'; ctx.fillRect(cw * 0.12, ch * (0.22 + r * 0.16), cw * 0.76, 8);
            for (let b = 0; b < 16; b++) { ctx.fillStyle = bCols[(r + b) % bCols.length]; ctx.fillRect(cw * (0.14 + b * 0.045), ch * (0.14 + r * 0.16), 14, ch * 0.08); }
        }
        ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, ch * 0.70, cw, ch * 0.30);
    } else {
        // Custom Styled Storefronts for Street, Grill, Juice, Sweets, Market, Roastery, Koshary
        const themes = {
            3:  { wall: '#fde68a', sign: '#1e3a8a', accent: '#38bdf8' },
            8:  { wall: '#fed7aa', sign: '#991b1b', accent: '#f97316' },
            9:  { wall: '#dcfce7', sign: '#15803d', accent: '#facc15' },
            10: { wall: '#fce7f3', sign: '#be185d', accent: '#f472b6' },
            11: { wall: '#fef3c7', sign: '#b45309', accent: '#dc2626' },
            13: { wall: '#ffedd5', sign: '#78350f', accent: '#f59e0b' },
            14: { wall: '#fef9c3', sign: '#9a3412', accent: '#ea580c' }
        };
        const th = themes[id] || themes[3];
        ctx.fillStyle = isNight ? '#44403c' : th.wall; ctx.fillRect(cw * 0.12, ch * 0.28, cw * 0.76, ch * 0.42);
        // Striped Awning
        for (let s = 0; s < 10; s++) { ctx.fillStyle = s % 2 === 0 ? th.accent : '#ffffff'; ctx.fillRect(cw * 0.12 + s * (cw * 0.76 / 10), ch * 0.44, cw * 0.76 / 10, 14); }
        ctx.fillStyle = th.sign; ctx.beginPath(); ctx.roundRect(cw * 0.20, ch * 0.31, cw * 0.60, 32, 8); ctx.fill();
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 13px Cairo'; ctx.textAlign = 'center'; ctx.fillText(place.name, cw * 0.50, ch * 0.31 + 21);
        ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, ch * 0.70, cw, ch * 0.30);
    }

    const poseCouple = (id === 2 || id === 8 || id === 14) ? 'sit' : 'walk';
    drawHuman(ctx, cw * 0.43, ch * 0.85, 1.04, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: poseCouple });
    drawHuman(ctx, cw * 0.57, ch * 0.85, 1.04, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: id === 2 ? 'reconcile' : poseCouple, seed: 3 });

    ctx.fillStyle = 'rgba(244,63,94,0.75)';
    const hy = ch * 0.60 - ((frame * 0.4) % 24);
    ctx.beginPath(); ctx.arc(cw * 0.50, hy, 4, 0, Math.PI * 2); ctx.fill();
    drawWeatherRain(ctx, cw, ch);
}

/* --- 5 NEW RICHLY ILLUSTRATED 2D REALISTIC DISTRICTS --- */
function renderMihrabScene() {
    // Warm modern dark wood-slat office + glowing triple monitors
    const bg = ctx.createLinearGradient(0, 0, 0, ch);
    bg.addColorStop(0, '#0f172a'); bg.addColorStop(0.66, '#1e293b'); bg.addColorStop(0.66, '#b48a5a'); bg.addColorStop(1, '#8c6239');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, cw, ch);
    // Vertical Wood Slats accent wall
    ctx.fillStyle = '#78350f';
    for (let x = cw * 0.04; x < cw * 0.96; x += 22) {
        if (x > cw * 0.24 && x < cw * 0.76) continue;
        ctx.fillRect(x, ch * 0.08, 10, ch * 0.56);
    }
    // Floor planks
    ctx.strokeStyle = 'rgba(70,35,10,0.22)'; ctx.lineWidth = 1.5;
    for (let y = ch * 0.72; y < ch; y += 18) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
    // Mihrab Glowing Neon Wall Sign
    ctx.fillStyle = '#020617'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.roundRect(cw * 0.24, ch * 0.10, cw * 0.52, ch * 0.22, 12); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#38bdf8'; ctx.font = 'bold 17px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('شركة محراب — Mihrab', cw * 0.50, ch * 0.20);
    ctx.fillStyle = '#bae6fd'; ctx.font = 'bold 11px Cairo';
    ctx.fillText('للأدوات الرقمية والذكاء الاصطناعي — يوسف', cw * 0.50, ch * 0.27);
    // Wide Modern Desk + Triple Coding Monitors
    ctx.fillStyle = '#334155'; ctx.beginPath(); ctx.roundRect(cw * 0.20, ch * 0.57, cw * 0.60, ch * 0.16, 6); ctx.fill();
    [0.27, 0.43, 0.59].forEach((mx, i) => {
        ctx.fillStyle = '#020617'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2;
        ctx.fillRect(cw * mx, ch * 0.42, cw * 0.14, ch * 0.13); ctx.strokeRect(cw * mx, ch * 0.42, cw * 0.14, ch * 0.13);
        ctx.fillStyle = i === 1 ? '#22c55e' : '#38bdf8';
        ctx.fillRect(cw * mx + 8, ch * 0.45, cw * 0.09, 3);
        ctx.fillRect(cw * mx + 8, ch * 0.48, cw * 0.06, 3);
        ctx.fillRect(cw * mx + 8, ch * 0.51, cw * 0.10, 3);
    });
    const yEmo = state.coupleQuarrel ? 'sad' : (activeActivity.type === 'reconcile' ? 'love' : 'happy');
    drawHuman(ctx, cw * 0.48, ch * 0.72, 1.15, { name: FAMILY.husband, shirtColor: '#1e40af', glasses: true, emotion: yEmo, pose: activeActivity.type === 'reconcile' ? 'reconcile' : 'laptop', quote: 'منورة مكتب محراب يا حبيبه! كنت لسه برفع تحديث جديد لأدواتنا الرقمية.' });
    drawHuman(ctx, cw * 0.72, ch * 0.78, 1.14, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'coffee', quote: 'عدّيت عليك يا يوسف أجيبلك قهوة مظبوط وأطمن على شغل محراب!' });
}

function renderMosqueScene() {
    const surahName = getCurrentSurah();
    const imamName = state.mosqueImam === 'yusuf' ? 'يوسف' : 'مستر مجدي شعبان';
    const wGrad = ctx.createLinearGradient(0, 0, 0, ch);
    wGrad.addColorStop(0, '#fef3c7'); wGrad.addColorStop(0.46, '#fde68a'); wGrad.addColorStop(0.46, '#065f46'); wGrad.addColorStop(1, '#047857');
    ctx.fillStyle = wGrad; ctx.fillRect(0, 0, cw, ch);
    // Side Marble Columns & Islamic Arches
    [0.06, 0.90].forEach(px => {
        ctx.fillStyle = '#f8fafc'; ctx.fillRect(cw * px, ch * 0.05, cw * 0.04, ch * 0.52);
        ctx.fillStyle = '#fbbf24'; ctx.fillRect(cw * px - 3, ch * 0.05, cw * 0.04 + 6, 8);
    });
    // Ornate Mihrab Niche & Golden Arch
    ctx.fillStyle = '#064e3b'; ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.25, cw * 0.09, Math.PI, 0); ctx.lineTo(cw * 0.59, ch * 0.46); ctx.lineTo(cw * 0.41, ch * 0.46); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4; ctx.stroke();
    // Wooden Minbar
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.moveTo(cw * 0.68, ch * 0.46); ctx.lineTo(cw * 0.78, ch * 0.46); ctx.lineTo(cw * 0.78, ch * 0.24); ctx.lineTo(cw * 0.73, ch * 0.24); ctx.closePath(); ctx.fill();
    // Live Banner: Imam + Surah (from 114 Surahs) — framed cleanly below corner badges
    ctx.fillStyle = '#064e3b'; ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.roundRect(cw * 0.16, ch * 0.12, cw * 0.68, 42, 10); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#fef08a'; ctx.font = 'bold 13px Cairo'; ctx.textAlign = 'center';
    ctx.fillText(`الإمام: ${imamName} — سورة ${surahName}`, cw * 0.50, ch * 0.12 + 18);
    ctx.fillStyle = '#bbf7d0'; ctx.font = 'bold 10.5px Cairo';
    ctx.fillText(`مسجد العياط الكبير (${state.mosqueWorshippers || 62} مصلّياً)`, cw * 0.50, ch * 0.12 + 34);
    // Warm Golden Chandelier Glow
    const cGlow = ctx.createRadialGradient(cw * 0.50, ch * 0.18, 4, cw * 0.50, ch * 0.18, 70);
    cGlow.addColorStop(0, 'rgba(254,240,138,0.45)'); cGlow.addColorStop(1, 'rgba(254,240,138,0)');
    ctx.fillStyle = cGlow; ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.18, 70, 0, Math.PI * 2); ctx.fill();
    // Golden Prayer Carpet Stripes
    ctx.strokeStyle = 'rgba(251,191,36,0.65)'; ctx.lineWidth = 2.5;
    for (let r = 0; r < 5; r++) { const ry = ch * (0.50 + r * 0.095); ctx.beginPath(); ctx.moveTo(0, ry); ctx.lineTo(cw, ry); ctx.stroke(); }
    // Imam + 60+ Synced Worshippers in Rows!
    const mPose = activeActivity.type === 'mosque_pray' && activeActivity.timer > 0 ? getPrayerPose(activeActivity.timer) : 'pray_qiyam';
    drawHuman(ctx, cw * 0.50, ch * 0.48, 0.92, { name: 'الإمام: ' + imamName, isGalabeya: true, shirtColor: '#f8fafc', beard: state.mosqueImam !== 'yusuf', glasses: state.mosqueImam === 'yusuf', emotion: 'focused', pose: mPose, quote: `أقرأ الآن سورة ${surahName}.. تقبل الله منا ومنكم.` });
    const gCols = ['#f8fafc', '#e2e8f0', '#cbd5e1', '#fef3c7', '#64748b'];
    for (let row = 0; row < 4; row++) {
        const ry = ch * (0.57 + row * 0.09);
        for (let s = 0; s < 15; s++) {
            const sx = cw * (0.06 + s * 0.063);
            ctx.fillStyle = gCols[(row * 3 + s) % gCols.length];
            const bh = mPose === 'pray_sujud' ? 10 : (mPose === 'pray_ruku' ? 14 : 20);
            ctx.beginPath(); ctx.roundRect(sx - 6, ry - bh, 12, bh, 4); ctx.fill();
            ctx.fillStyle = '#e8b690';
            ctx.beginPath(); ctx.arc(sx, ry - bh - 3, 4.4, 0, Math.PI * 2); ctx.fill();
        }
    }
    drawHuman(ctx, cw * 0.36, ch * 0.92, 0.92, { name: FAMILY.heroineShort, isHeroine: true, emotion: 'happy', pose: mPose, quote: `ما شاء الله صوت ${imamName} في سورة ${surahName} يشرح القلب!` });
    drawHuman(ctx, cw * 0.64, ch * 0.92, 0.92, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', emotion: 'happy', pose: mPose, quote: 'ربنا يتقبل مننا كلنا ويبارك في بيتنا وأولادنا يا حبيبه.' });
}

function renderMarketScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const midPx = pxShift(0.45), fgPx = pxShift(0.90);
    drawNatureHorizon(ctx, cw, ch, ch * 0.46, isNight, light.warmAlpha);
    ctx.fillStyle = isNight ? '#57534e' : '#d6d3d1'; ctx.fillRect(0, ch * 0.64, cw, ch * 0.36);
    drawPerspectiveGrid(ctx, ch * 0.64, ch, cw, 'rgba(120,113,108,0.26)', 7);
    const stalls = [
        { x: 0.03, title: 'خضار وفواكه', bg: '#15803d', fg: '#fef08a', awn: '#dc2626', goods: '#ea580c' },
        { x: 0.27, title: 'عطارة وتوابل', bg: '#78350f', fg: '#fde047', awn: '#f59e0b', goods: '#b45309' },
        { x: 0.51, title: 'فرن بلدي',    bg: '#9a3412', fg: '#fffbeb', awn: '#b91c1c', goods: '#d97706' },
        { x: 0.75, title: 'أقمشة وطرح',  bg: '#581c87', fg: '#f3e8ff', awn: '#9333ea', goods: '#be185d' }
    ];
    stalls.forEach(st => {
        const sx = cw * st.x + midPx, sw = cw * 0.21;
        draw3DExtrusion(ctx, sx, ch * 0.34, sw, ch * 0.31, 8, 6, isNight ? '#292524' : '#d6bfa0', isNight ? '#44403c' : '#fde68a', light.shadowOffset);
        ctx.fillStyle = isNight ? '#44403c' : '#fef3c7'; ctx.fillRect(sx, ch * 0.34, sw, ch * 0.31);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.6; ctx.strokeRect(sx, ch * 0.34, sw, ch * 0.31);
        ctx.fillStyle = st.bg; ctx.fillRect(sx + 4, ch * 0.36, sw - 8, 22);
        ctx.fillStyle = st.fg; ctx.font = 'bold 10.5px Cairo'; ctx.textAlign = 'center'; ctx.fillText(st.title, sx + sw / 2, ch * 0.36 + 15);
        for (let a = 0; a < 5; a++) { ctx.fillStyle = a % 2 === 0 ? st.awn : '#ffffff'; ctx.fillRect(sx + a * (sw / 5), ch * 0.45, sw / 5, 11); }
        ctx.fillStyle = '#78350f'; ctx.fillRect(sx + 6, ch * 0.57, sw - 12, 16);
        ctx.fillStyle = st.goods;
        for (let g = 0; g < 3; g++) { ctx.beginPath(); ctx.arc(sx + 18 + g * ((sw - 36) / 2), ch * 0.57, 7, Math.PI, 0); ctx.fill(); }
    });
    const omX = cw * 0.22 + Math.sin(frame * 0.015) * cw * 0.08 + fgPx;
    drawHuman(ctx, cw * 0.38 + fgPx, ch * 0.72, 0.96, { name: 'الحاج محمود', isGalabeya: true, shirtColor: '#78350f', beard: true, quote: 'أهلاً بأهل العياط! التوابل والكمون طازة النهاردة.', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.62 + fgPx, ch * 0.72, 0.96, { name: 'الأسطى رضا', shirtColor: '#f8fafc', emotion: 'joy', quote: 'العيش البلدي سخن طالع من الفرن حالاً يا ست الكل!', shadowOffset: light.shadowOffset });
    drawHuman(ctx, omX, ch * 0.85, 0.95, { name: 'أم محمد', hijabColor: '#065f46', isDress: true, shirtColor: '#10b981', pose: 'walk', quote: 'السوق النهاردة عامر بالخير والأسعار حلوة أوي!', shadowOffset: light.shadowOffset });
    const h = state.activeHero || 'habiba';
    const marketHeroNames = {
        habiba: FAMILY.heroineShort, yusuf: FAMILY.husband, magdy: 'مستر ' + FAMILY.father,
        mostafa: FAMILY.mostafa, abdelrahman: FAMILY.abdelrahman, omar: FAMILY.son, salma: FAMILY.daughter
    };
    const marketHeroColors = {
        yusuf: '#4338ca', magdy: '#d97706', mostafa: '#ea580c', abdelrahman: '#0d9488', omar: '#16a34a', salma: '#f472b6'
    };
    drawHuman(ctx, cw * 0.50 + fgPx, ch * 0.88, h === 'abdelrahman' ? 0.90 : (h === 'mostafa' || h === 'omar' || h === 'salma' ? 0.96 : 1.08), {
        name: marketHeroNames[h] || FAMILY.heroineShort,
        isHeroine: h === 'habiba', whiteCoat: h === 'habiba' && hasAcademicCoat(),
        hijabColor: h === 'salma' ? '#be185d' : null, isDress: h === 'salma',
        hairColor: h === 'mostafa' ? '#451a03' : undefined,
        collarStripe: h === 'mostafa' ? '#fef3c7' : undefined,
        capColor: h === 'abdelrahman' ? '#0284c7' : undefined,
        shirtColor: marketHeroColors[h] || '#f472b6',
        glasses: h === 'yusuf', beard: h === 'magdy', isGalabeya: h === 'magdy',
        emotion: 'joy', pose: 'walk', quote: 'سوق العياط الكبير فيه كل حاجة طازة للبيت والمزرعة!', shadowOffset: light.shadowOffset
    });
    drawNatureParticles(ctx, cw, ch, isNight);
    drawWeatherRain(ctx, cw, ch);
}

function renderStationScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const midPx = pxShift(0.45), fgPx = pxShift(0.90);
    drawNatureHorizon(ctx, cw, ch, ch * 0.45, isNight, light.warmAlpha);
    drawLushTree(ctx, cw * 0.06 + midPx, ch * 0.55, 0.86, isNight);
    drawPalmTree(ctx, cw * 0.93 + midPx, ch * 0.55, 0.90, isNight);
    // Classic 3D Red-Brick Egyptian Station Building + Sign
    const stX = cw * 0.14 + midPx, stY = ch * 0.25, stW = cw * 0.70, stH = ch * 0.30;
    draw3DExtrusion(ctx, stX, stY, stW, stH, 14, 9, isNight ? '#2b0606' : '#7f1d1d', isNight ? '#3f0808' : '#b91c1c', light.shadowOffset);
    ctx.fillStyle = isNight ? '#450a0a' : '#991b1b'; ctx.fillRect(stX, stY, stW, stH);
    ctx.strokeStyle = '#e7d5b8'; ctx.lineWidth = 2.5; ctx.strokeRect(stX, stY, stW, stH);
    ctx.fillStyle = '#fef3c7'; ctx.fillRect(stX + stW * 0.16, ch * 0.28, stW * 0.68, 34);
    ctx.fillStyle = '#7f1d1d'; ctx.font = 'bold 14px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('محطة قطار العياط — الجيزة / القاهرة / الصعيد', stX + stW / 2, ch * 0.28 + 22, stW * 0.64);
    // Steel Tracks & Ties
    ctx.fillStyle = '#44403c'; ctx.fillRect(0, ch * 0.55, cw, ch * 0.14);
    ctx.fillStyle = '#78350f'; for (let x = 0; x < cw; x += 22) ctx.fillRect(x, ch * 0.58, 6, ch * 0.08);
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(0, ch * 0.59, cw, 3); ctx.fillRect(0, ch * 0.65, cw, 3);
    // Animated White-and-Blue Egyptian Express Train!
    const tx = ((frame * 2.4) % (cw + 420)) - 340;
    for (let c = 0; c < 3; c++) {
        const cx = tx + c * 108;
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.roundRect(cx, ch * 0.47, 102, 46, 5); ctx.fill();
        ctx.fillStyle = '#1d4ed8'; ctx.fillRect(cx, ch * 0.53, 102, 10);
        ctx.fillStyle = '#7dd3fc'; for (let w = 0; w < 4; w++) ctx.fillRect(cx + 8 + w * 23, ch * 0.49, 17, 14);
    }
    // Concrete Platform with Perspective Lines
    ctx.fillStyle = isNight ? '#57534e' : '#d6d3d1'; ctx.fillRect(0, ch * 0.69, cw, ch * 0.31);
    drawPerspectiveGrid(ctx, ch * 0.69, ch, cw, 'rgba(120,113,108,0.26)', 7);
    ctx.fillStyle = '#facc15'; ctx.fillRect(0, ch * 0.69, cw, 4);
    drawHuman(ctx, cw * 0.18 + fgPx, ch * 0.86, 1.0, { name: 'أ. فريد (الناظر)', shirtColor: '#1e293b', beard: true, emotion: 'focused', quote: 'القطار المتجه إلى الجيزة والقاهرة واصل خلال دقايق!', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.44 + fgPx, ch * 0.88, 1.08, { name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), quote: 'القطار سريع ومريح جداً في السفر لجامعة القاهرة!', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.58 + fgPx, ch * 0.88, 1.08, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, emotion: 'love', quote: 'تحبي نسافر بالقطار للجيزة النهاردة ولا نتمشى في العياط؟', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.82 + fgPx, ch * 0.86, 0.96, { name: 'عم حمدي', isGalabeya: true, shirtColor: '#0f766e', pose: 'walk', quote: 'بالسلامة للي مسافرين الجامعة والشغل!', shadowOffset: light.shadowOffset });
    drawNatureParticles(ctx, cw, ch, isNight);
    drawWeatherRain(ctx, cw, ch);
}

function renderClubScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const midPx = pxShift(0.45), fgPx = pxShift(0.90);
    drawNatureHorizon(ctx, cw, ch, ch * 0.48, isNight, light.warmAlpha);
    // Lush Football Turf & Crisp Perspective Pitch Lines
    ctx.fillStyle = isNight ? '#14532d' : '#16a34a'; ctx.fillRect(0, ch * 0.48, cw, ch * 0.52);
    drawPerspectiveGrid(ctx, ch * 0.48, ch, cw, isNight ? 'rgba(20,83,45,0.38)' : 'rgba(255,255,255,0.14)', 7);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2.5;
    ctx.strokeRect(cw * 0.42, ch * 0.56, cw * 0.54, ch * 0.34);
    ctx.beginPath(); ctx.arc(cw * 0.69, ch * 0.73, 28, 0, Math.PI * 2); ctx.stroke();
    // Goalpost Net
    ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 3.5;
    ctx.strokeRect(cw * 0.90, ch * 0.60, cw * 0.06, ch * 0.18);
    // Clean 3D Extruded Egyptian Health Clinic Building (Left)
    const clX = cw * 0.03 + midPx, clY = ch * 0.28, clW = cw * 0.32, clH = ch * 0.32;
    draw3DExtrusion(ctx, clX, clY, clW, clH, 12, 8, isNight ? '#042f2e' : '#bbf7d0', isNight ? '#064e3b' : '#dcfce7', light.shadowOffset);
    ctx.fillStyle = isNight ? '#064e3b' : '#f0fdf4'; ctx.fillRect(clX, clY, clW, clH);
    ctx.strokeStyle = '#065f46'; ctx.lineWidth = 2; ctx.strokeRect(clX, clY, clW, clH);
    ctx.fillStyle = '#065f46'; ctx.fillRect(clX + clW * 0.06, ch * 0.31, clW * 0.88, 26);
    ctx.fillStyle = '#fef08a'; ctx.font = 'bold 11.5px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('عيادة العياط الصحية ✚', clX + clW / 2, ch * 0.31 + 17, clW * 0.84);
    ctx.fillStyle = '#0284c7'; ctx.fillRect(clX + clW * 0.38, ch * 0.45, clW * 0.24, ch * 0.15);
    drawFlowerBed(ctx, clX + 6, clY + clH + 3, clW - 12, isNight);
    drawLushTree(ctx, cw * 0.40 + midPx, ch * 0.53, 0.86, isNight);
    drawPalmTree(ctx, cw * 0.44 + midPx, ch * 0.52, 0.85, isNight);
    drawLushTree(ctx, cw * 0.90 + midPx, ch * 0.53, 0.88, isNight);
    drawPalmTree(ctx, cw * 0.95 + midPx, ch * 0.52, 0.90, isNight);
    // Bouncing Animated Football
    const bx = cw * 0.69 + Math.sin(frame * 0.06) * 58, by = ch * 0.80 - Math.abs(Math.sin(frame * 0.12)) * 18;
    ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(bx, by, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

    drawHuman(ctx, cw * 0.12 + fgPx, ch * 0.72, 0.96, { name: 'د. هاني', shirtColor: '#f8fafc', whiteCoat: true, glasses: true, quote: 'أهلاً بيكم! ضغط بابا مجدي ممتاز النهاردة مع المتابعة.', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.25 + fgPx, ch * 0.78, 1.00, { name: FAMILY.heroineShort, isHeroine: true, quote: 'ساعة رياضة وفحص صحي في العيادة بتجدد طاقة العيلة كلها!', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.38 + fgPx, ch * 0.86, 0.82, { name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', emotion: 'joy', pose: 'paint', quote: 'برسم الملعب والشجر والسما في نادي العياط!', shadowOffset: light.shadowOffset });
    // THREE SEPARATE BOYS PLAYING FOOTBALL: عمر + مصطفى + عبد الرحمن
    drawHuman(ctx, cw * 0.52 + fgPx, ch * 0.84, 0.84, { name: FAMILY.son, shirtColor: '#16a34a', emotion: 'joy', pose: 'walk', quote: 'هيا يا مصطفى ويا عبد الرحمن شوطوا الكورة ناحية الجون!', seed: 1, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.68 + fgPx, ch * 0.83, 0.86, { name: FAMILY.mostafa, hairColor: '#451a03', shirtColor: '#ea580c', collarStripe: '#fef3c7', pantsColor: '#1e293b', emotion: 'joy', pose: 'walk', quote: 'أنا مصطفى! باصيلي يا عمر وهجيب جون عالمي!', seed: 3, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.85 + fgPx, ch * 0.85, 0.78, { name: FAMILY.abdelrahman, capColor: '#0284c7', shirtColor: '#0d9488', pantsColor: '#334155', emotion: 'joy', pose: 'walk', quote: 'أنا عبد الرحمن! أنا حارس المرمى النهاردة ومحدش هيجيب فيا جون!', seed: 6, shadowOffset: light.shadowOffset });
    drawNatureParticles(ctx, cw, ch, isNight);
    drawWeatherRain(ctx, cw, ch);
}

/* =========================================================================
   10. MAIN 60FPS GAME LOOP & INIT
   ========================================================================= */
function gameLoop(ts) {
    frame++;
    spatialCam.x += (spatialCam.targetX - spatialCam.x) * 0.08;
    spatialCam.y += (spatialCam.targetY - spatialCam.y) * 0.08;
    if (activeActivity.timer > 0) activeActivity.timer--;
    if (!lastClockTick) lastClockTick = ts;
    const dt = Math.min(1.5, (ts - lastClockTick) / 1000);
    if (dt >= 0.4) {
        lastClockTick = ts;
        state.timeMinutes += dt * 4.5 * state.speed;
        if (state.timeMinutes >= 1410) startNewDay(false);
        else {
            const clk = document.getElementById('hud-clock'), ph = document.getElementById('hud-phase-badge');
            if (clk) clk.textContent = formatClock(state.timeMinutes);
            if (ph) ph.textContent = getDayPhaseLabel(state.timeMinutes);
        }
    }
    AudioEngine.ambientChirp(ts, state.timeMinutes >= 360 && state.timeMinutes < 1100, state.activeScene);

    if (ctx) {
        clickableChars = [];
        if (state.activeScene === 'street')       renderStreetScene();
        else if (state.activeScene === 'house')   renderHouseInteriorScene();
        else if (state.activeScene === 'mihrab')  renderMihrabScene();
        else if (state.activeScene === 'mosque')  renderMosqueScene();
        else if (state.activeScene === 'market')  renderMarketScene();
        else if (state.activeScene === 'station') renderStationScene();
        else if (state.activeScene === 'club')    renderClubScene();
        else if (state.activeScene === 'farm')    renderFarmScene();
        else if (state.activeScene === 'school')  renderSchoolScene();
        else if (state.activeScene === 'travel')  renderTravelScene();
        else if (state.activeScene === 'uni')     renderUniScene();
        else if (state.activeScene === 'worship') renderWorshipCornerScene();
        else if (state.activeScene === 'outing')  renderOutingScene();
    }

    requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('DOMContentLoaded', () => {
    loadState();
    ctx = canvas.getContext('2d', { alpha: false });
    resizeCanvas();
    setGameSpeed(state.speed || 1);
    switchScene(state.activeScene || 'street');
    requestAnimationFrame(gameLoop);
});
