/* =========================================================================
   بيت العيلة ومزرعة العياط — الإصدار الواقعي الاحترافي 4.0
   High-Realism 60fps 2D Vector Simulation Engine
   ========================================================================= */

'use strict';

/* =========================================================================
   1. PROCEDURAL WEB AUDIO ENGINE (SFX + GENTLE AMBIENT NATURE)
   ========================================================================= */
const AudioEngine = {
    ctx: null,
    muted: false,
    lastAmbientAt: 0,

    init() {
        if (!this.ctx) {
            const AC = window.AudioContext || window.webkitAudioContext;
            if (AC) this.ctx = new AC();
        }
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume().catch(() => {});
        }
    },

    tone(freq, type = 'sine', dur = 0.13, vol = 0.06, delay = 0) {
        if (this.muted) return;
        try {
            this.init();
            if (!this.ctx) return;
            const start = this.ctx.currentTime + delay;
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = type;
            o.frequency.setValueAtTime(freq, start);
            g.gain.setValueAtTime(0.0001, start);
            g.gain.linearRampToValueAtTime(vol, start + 0.015);
            g.gain.exponentialRampToValueAtTime(0.0008, start + dur);
            o.connect(g);
            g.connect(this.ctx.destination);
            o.start(start);
            o.stop(start + dur + 0.02);
        } catch (e) {}
    },

    click() {
        this.tone(540, 'sine', 0.06, 0.045);
    },
    tasbih() {
        this.tone(660, 'sine', 0.05, 0.035);
    },
    coin() {
        this.tone(880, 'triangle', 0.09, 0.07, 0);
        this.tone(1320, 'triangle', 0.15, 0.07, 0.065);
    },
    prayer() {
        // Soft contemplative 3-note chime
        this.tone(440, 'sine', 0.32, 0.055, 0);
        this.tone(554.37, 'sine', 0.35, 0.055, 0.18);
        this.tone(659.25, 'sine', 0.55, 0.055, 0.38);
    },
    celebrate() {
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
            this.tone(f, 'triangle', 0.17, 0.065, i * 0.085);
        });
    },
    msg() {
        this.tone(760, 'sine', 0.07, 0.055, 0);
        this.tone(1020, 'sine', 0.1, 0.055, 0.07);
    },
    bark() {
        this.tone(190, 'sawtooth', 0.085, 0.055, 0);
        this.tone(145, 'sawtooth', 0.11, 0.055, 0.11);
    },
    meow() {
        if (this.muted) return;
        try {
            this.init();
            if (!this.ctx) return;
            const now = this.ctx.currentTime;
            const o = this.ctx.createOscillator();
            const g = this.ctx.createGain();
            o.type = 'triangle';
            o.frequency.setValueAtTime(720, now);
            o.frequency.exponentialRampToValueAtTime(480, now + 0.24);
            g.gain.setValueAtTime(0.05, now);
            g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
            o.connect(g);
            g.connect(this.ctx.destination);
            o.start(now);
            o.stop(now + 0.26);
        } catch (e) {}
    },
    ambientChirp(nowMs, isDaytime, scene) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        if (!isDaytime || (scene !== 'farm' && scene !== 'street')) return;
        if (nowMs - this.lastAmbientAt < 6500) return;
        this.lastAmbientAt = nowMs;
        // Subtle soft bird chirp
        const base = 1850 + Math.random() * 450;
        this.tone(base, 'sine', 0.06, 0.014, 0);
        this.tone(base * 1.18, 'sine', 0.07, 0.014, 0.08);
    }
};

/* =========================================================================
   2. STATIC GAME DATA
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
    { id: 'fajr',    name: 'الفجر',  startMin: 255,  endMin: 390 },  // 04:15 - 06:30
    { id: 'dhuhr',   name: 'الظهر',  startMin: 720,  endMin: 900 },  // 12:00 - 15:00
    { id: 'asr',     name: 'العصر',  startMin: 915,  endMin: 1065 }, // 15:15 - 17:45
    { id: 'maghrib', name: 'المغرب', startMin: 1080, endMin: 1170 }, // 18:00 - 19:30
    { id: 'isha',    name: 'العشاء', startMin: 1185, endMin: 1410 }  // 19:45 - 23:30
];

// 3 Categories x 5 Modest Outfits = 15 Outfits
const WARDROBE = [
    // Category 1: حجاب كامل + بنطلون فضفاض وتونيك طويل (5)
    { id: 'p1', cat: 'pants',  name: 'كحلي وبيج أنيق',    hijab: '#dfd0b8', top: '#1e3a8a', bottom: '#d8c3a5', accent: '#93c5fd', desc: 'تونيك كحلي طويل وبنطلون واسع بيج' },
    { id: 'p2', cat: 'pants',  name: 'زيتي وأوف وايت',    hijab: '#f5f2e8', top: '#3f6212', bottom: '#ebe3d5', accent: '#bef264', desc: 'تونيك زيتي هادي وبنطلون أوف وايت' },
    { id: 'p3', cat: 'pants',  name: 'نبيتي ورمادي',      hijab: '#e2e8f0', top: '#881337', bottom: '#475569', accent: '#fda4af', desc: 'تونيك نبيتي أنيق وبنطلون رمادي واسع' },
    { id: 'p4', cat: 'pants',  name: 'كشمير وأبيض',       hijab: '#f8fafc', top: '#be6a7a', bottom: '#e2e8f0', accent: '#fbcfe8', desc: 'تونيك كشمير ناعم وبنطلون فضفاض' },
    { id: 'p5', cat: 'pants',  name: 'أسود وكافيه',       hijab: '#c8a27c', top: '#1c1917', bottom: '#9c734e', accent: '#d6b892', desc: 'تونيك أسود كلاسيكي وبنطلون كافيه' },

    // Category 2: دريسات واسعة محتشمة + طرحة متناسقة (5)
    { id: 'd1', cat: 'dress',  name: 'دريس سماوي وأبيض',  hijab: '#f8fafc', top: '#0284c7', bottom: '#0284c7', accent: '#bae6fd', desc: 'دريس واسع سماوي بطرحة بيضاء ناعمة' },
    { id: 'd2', cat: 'dress',  name: 'دريس موف هادي',     hijab: '#f3e8ff', top: '#7e22ce', bottom: '#7e22ce', accent: '#d8b4fe', desc: 'دريس موف رقيق بكسرات محتشمة' },
    { id: 'd3', cat: 'dress',  name: 'دريس بيج وبني',     hijab: '#78350f', top: '#d6b892', bottom: '#d6b892', accent: '#92400e', desc: 'دريس بيج دافئ بطرحة بني شيك' },
    { id: 'd4', cat: 'dress',  name: 'دريس أخضر نعناعي',  hijab: '#ecfdf5', top: '#059669', bottom: '#059669', accent: '#a7f3d0', desc: 'دريس نعناعي منعش مناسب للجامعة' },
    { id: 'd5', cat: 'dress',  name: 'دريس وردي غامق',    hijab: '#fce7f3', top: '#be185d', bottom: '#be185d', accent: '#f9a8d4', desc: 'دريس وردي غامق بطرحة فاتحة' },

    // Category 3: خمار طويل وملحفة محتشمة (5)
    { id: 'k1', cat: 'khimar', name: 'خمار عنابي وبيج',   hijab: '#7f1d1d', top: '#d6c3a5', bottom: '#d6c3a5', accent: '#fca5a5', desc: 'خمار فرنسي عنابي طويل فوق عباية بيج' },
    { id: 'k2', cat: 'khimar', name: 'خمار كحلي كامل',    hijab: '#172554', top: '#1e3a8a', bottom: '#1e3a8a', accent: '#60a5fa', desc: 'طقم خمار وملحفة كحلي ملكي' },
    { id: 'k3', cat: 'khimar', name: 'خمار زيتي غامق',    hijab: '#1a2e05', top: '#365314', bottom: '#365314', accent: '#a3e635', desc: 'خمار زيتي ساتر وملحفة واسعة' },
    { id: 'k4', cat: 'khimar', name: 'خمار كافيه وبني',   hijab: '#5c3a21', top: '#8c5e3c', bottom: '#8c5e3c', accent: '#e7d5b8', desc: 'خمار كافيه هادئ وملحفة بني' },
    { id: 'k5', cat: 'khimar', name: 'خمار وردي ورمادي',  hijab: '#9f1239', top: '#64748b', bottom: '#64748b', accent: '#fda4af', desc: 'خمار وردي غامق مع ملحفة رمادية' }
];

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
    { id: 'aiOffice',    name: 'تجهيز ركن الذكاء الاصطناعي',  cost: 1100, desc: 'شاشات مزدوجة لجوزكِ (+260 ج.م دخل AI)' },
    { id: 'artStudio',   name: 'مرسم البنت الرسامة',         cost: 950,  desc: 'لوحات فنية تدر دخلاً وسعادة' },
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
    {
        q: 'ما هو أهم عنصر لنجاح البحث العلمي وبناء المستقبل الأكاديمي؟',
        good: 'الاجتهاد والمنهجية العلمية الدقيقة وتنظيم الوقت',
        bad: 'الاعتماد على الحفظ السريع ليلة الامتحان فقط'
    },
    {
        q: 'عند تحليل بيانات تجربة زراعية أو بحثية، ما هي الخطوة الأصح؟',
        good: 'استخدام التحليل الإحصائي الدقيق ومراجعة المصادر المحكمة',
        bad: 'تخمين النتائج بدون قياس أو توثيق'
    },
    {
        q: 'كيف توفق الباحثة الناجحة بين رسالة الماجستير وحياتها العملية؟',
        good: 'تقسيم الأهداف لخطوات أسبوعية واضحة والمثابرة اليومية',
        bad: 'تأجيل كل الفصول للأسبوع الأخير قبل المناقشة'
    },
    {
        q: 'في أبحاث الذكاء الاصطناعي والعلوم التطبيقية، ما أهمية جودة البيانات؟',
        good: 'البيانات النظيفة والممثلة للواقع هي أساس دقة أي نموذج علمي',
        bad: 'حجم البيانات فقط يكفي حتى لو كانت عشوائية'
    }
];

const FUNNY_STORIES = [
    'لما تبقى الصبح في مدرج جامعة القاهرة وبليل بتسقي البرسيم في العياط 😂🌾🎓',
    'الواحد بيفتح الملازم عشان يذاكر يلاقي نفسه بيدور على طريقة عمل المحشي 😂🍲',
    'كل ما أشوف قطة في الشارع أفتكر إن سرعتي في الجري أسرع من الميكروباص 😂🏃‍♀️',
    'أخويا الكبير بيجي يزورنا الساعة 3 بالظبط أول ما الغدا يطلع من الفرن 😂🍗',
    'لما جوزك المبرمج يحاول يحسبلك وقت تسوية المحشي بخوارزمية ذكاء اصطناعي 😂💻',
    'الميكروباص من العياط للجيزة ده لوحده كورس صبر وتأمل مجاني 😂🚌'
];

const QURAN_STORIES = [
    '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ﴾ 📖✨',
    '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ — اللهم بارك لنا في بيوتنا وأهلنا 🤲💚',
    'سبحان الله وبحمده، سبحان الله العظيم — أذكار الصباح والمساء حصن المسلم 📿✨',
    '﴿رَبِّ زِدْنِي عِلْمًا﴾ — اللهم وفقنا في دراستنا واجعل علمنا نافعاً 📖🎓',
    '﴿وَقُل رَّبِّ أَدْخِلْنِي مُدْخَلَ صِدْقٍ وَأَخْرِجْنِي مُخْرَجَ صِدْقٍ﴾ 🌿🤍',
    'اللهم صلِّ وسلم وبارك على سيدنا محمد وعلى آله وصحبه أجمعين 🌸📿'
];

const DEFAULT_CHAT_CONTACTS = {
    sara: {
        name: 'سارة (صاحبتك)',
        msgs: [{ from: 'them', text: 'يا بنتي وحشتيني! هتيجي محاضرة بكرة في جامعة القاهرة؟ 💕' }],
        replies: [
            { text: 'أيوه إن شاء الله وهشتري الملازم من المكتبة 📚', reply: 'تمام هحجزلك مكان جنبي في المدرج يا دكتورة المستقبل! 🥰' },
            { text: 'والله مشغولة في المزرعة والبيت بس هحاول أجي 😂', reply: 'ربنا يعينك يا بطلة العياط! ❤️' },
            { text: 'جهزت طقم جديد من الدولاب وهقابلك عند القبة ✨', reply: 'أكيد هتطلعي قمر ومحتشمة كالعادة يا حبيبتي 💕' }
        ]
    },
    nourhan: {
        name: 'نورهان (الكلية)',
        msgs: [{ from: 'them', text: 'شوفتي الكورسات المجانية اللي نزلتها الجامعة النهاردة؟ 🎓' }],
        replies: [
            { text: 'أيوه سجلت فيها عشان الشهادات والخبرة! ✨', reply: 'شاطرة أوي! دايماً سابقة الكل ما شاء الله 👏' },
            { text: 'ابعتيلي اللينك حالاً يا نورهان!', reply: 'بعتهولك أهو، افتحي زر الكورسات المجانية فوق 👆' },
            { text: 'هخلصها عشان أجهز لمرحلة المعيدة والدكتوراه 🎓', reply: 'يا رب أشوفك أحلى دكتورة في جامعة القاهرة! ❤️' }
        ]
    },
    group: {
        name: 'جروب الدفعة 🎓',
        msgs: [{ from: 'them', text: 'منة: يا جماعة الدكتور قال امتحان الميدتيرم قرب، مين معاه الملخصات؟ 😅' }],
        replies: [
            { text: 'أنا اشتريت الملخصات وبنك الأسئلة وهبعتهالكم حاضر 📚', reply: 'جروب الدفعة: تسلم إيدك يا أشطر واحدة في الدفعة! ❤️🔥' },
            { text: 'ربنا يسترها علينا كلنا وننجح بتفوق 🤲', reply: 'آمين يا رب العالمين! 🤲✨' },
            { text: 'يلا نعمل مراجعة سريعة قبل المحاضرة في المدرج 📝', reply: 'فكرة ممتازة! هنتجمع عند مكتبة المحاضرات 👍' }
        ]
    },
    husband: {
        name: 'جوزي ❤️',
        msgs: [{ from: 'them', text: 'عاملة إيه يا حبيبتي؟ محتاجة أي مساعدة في المذاكرة أو الشغل؟ 💻❤️' }],
        replies: [
            { text: 'تسلملي يا رب، عملتلك الأكلة اللي بتحبها في المطبخ 🍲', reply: 'يا سلام! أحلى دكتورة وست بيت في الدنيا كلها ❤️' },
            { text: 'تعالى ساعدني في مراجعة المحاضرة شوية 📚', reply: 'جايلك حالاً على المكتب نخلصها سوا! 💻❤️' },
            { text: 'خلي بالك مني بس لما أخرج عشان القطط والكلاب 😂', reply: 'ما تقلقيش طول ما أنا معاكي مفيش كلب ولا قطة يقربوا منك! 🛡️❤️' }
        ]
    }
};

/* =========================================================================
   3. GAME STATE & AUTO-SAVE PERSISTENCE
   ========================================================================= */
const SAVE_KEY = 'ayyat_family_v4';
const LEGACY_SAVE_KEY = 'ayyat_family_v3';

const DEFAULT_STATE = {
    setupDone: false,
    names: {
        heroine: 'مريم',
        father: 'الحاج محمود',
        mother: 'ماما فاطمة',
        husband: 'أحمد',
        son: 'عمر',
        daughter: 'سلمى',
        brother: 'كريم',
        sister: 'نور',
        siblings: 'يوسف ومنة'
    },
    activeScene: 'street', // street | house | farm | travel | uni | worship
    uniSubView: 'campus',  // campus | hall
    speed: 1,              // 1 | 1.5 | 3 | 6
    timeMinutes: 360,      // 06:00 AM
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
    stage: 'student',      // student | grad2028 | ta | doctor
    stageStartYear: 2026,
    outfitId: 'p1',
    tasbihCount: 0,
    prayersDone: { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false },
    duhaDone: false,
    qiyamDone: false,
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
    strayAnimal: null,     // { type: 'dog' | 'cat', x: number, fleeing?: boolean }
    visitors: { brother: false, sister: false },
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
    unreadMsgs: 1,
    logs: ['بدأت القصة في بيت العيلة ومزرعة العياط عام 2026 (الإصدار الواقعي الاحترافي 4.0).']
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
let activeActivity = { type: null, timer: 0, maxTimer: 240 }; // praying_cong | worship | cooking | eating | tidying | studying | working_husband | rescue
let travelState = { active: false, progress: 0 };
let pendingUniOuting = false;
let currentWardrobeTab = 'pants';
let currentChatContact = 'sara';
let chatHistory = JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS));

function saveState() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ state, chatHistory }));
    } catch (e) {}
}

function loadState() {
    try {
        const raw = localStorage.getItem(SAVE_KEY) || localStorage.getItem(LEGACY_SAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const savedState = parsed.state || parsed;
        state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), savedState);
        state.names = Object.assign({}, DEFAULT_STATE.names, savedState.names || {});
        state.animals = Object.assign({}, DEFAULT_STATE.animals, savedState.animals || {});
        state.house = Object.assign({}, DEFAULT_STATE.house, savedState.house || {});
        state.prayersDone = Object.assign({}, DEFAULT_STATE.prayersDone, savedState.prayersDone || {});
        state.visitors = Object.assign({}, DEFAULT_STATE.visitors, savedState.visitors || {});
        if (state.activeScene === 'hall') {
            state.activeScene = 'uni';
            state.uniSubView = 'hall';
        }
        if (parsed.chatHistory) {
            chatHistory = Object.assign(JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS)), parsed.chatHistory);
        }
    } catch (e) {}
}

function addLog(msg) {
    const stamp = `[${DAYS_AR[state.dayIndex]} ${state.dayOfMonth} ${MONTHS_AR[state.month]} ${state.year}]`;
    state.logs.unshift(`${stamp} ${msg}`);
    if (state.logs.length > 70) state.logs.pop();
}

function showToast(msg) {
    const el = document.getElementById('canvas-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden', 'toast-visible');
    void el.offsetWidth;
    el.classList.add('toast-visible');
    clearTimeout(window._toastT);
    window._toastT = setTimeout(() => el.classList.add('hidden'), 3000);
}

function getOutfit() {
    return WARDROBE.find(o => o.id === state.outfitId) || WARDROBE[0];
}

function hasAcademicCoat() {
    return state.stage === 'ta' || state.stage === 'doctor';
}

function isUniDay() {
    return state.dayIndex === 1 || state.dayIndex === 4; // الأحد والأربعاء
}

function getCareerRank() {
    if (state.stage === 'student')  return { short: 'طالبة',  full: 'طالبة بجامعة القاهرة' };
    if (state.stage === 'grad2028') return { short: 'خريجة',  full: 'خريجة 2028 (دراسات عليا)' };
    if (state.stage === 'ta')       return { short: 'معيدة',  full: 'معيدة بجامعة القاهرة ومزارعة' };
    return { short: 'دكتورة', full: 'الصبح دكتورة وبليل مزارعة' };
}

function formatClock(mins) {
    const h24 = Math.floor(mins / 60) % 24;
    const m = Math.floor(mins % 60);
    const period = h24 >= 12 ? 'م' : 'ص';
    const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
    return `${String(h12).padStart(2, '0')}:${String(m).padStart(2, '0')} ${period}`;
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
   4. TIME ENGINE, 5 SPEED CONTROLS & NON-REPETITIVE DAILY EVENTS
   ========================================================================= */
function setGameSpeed(spd) {
    state.speed = spd;
    [1, 1.5, 3, 6].forEach(s => {
        const el = document.getElementById(`speed-${s}`);
        if (el) el.classList.toggle('active', s === spd);
    });
    AudioEngine.click();
    showToast(`تم ضبط سرعة اليوم على ${spd}x`);
    saveState();
}

function skipEntireDay() {
    AudioEngine.click();
    startNewDay(true);
}

function startNewDay(wasSkipped = false) {
    if (wasSkipped) {
        let autoInc = 0;
        FARM_ANIMALS.forEach(a => {
            if (state.animals[a.id]) autoInc += Math.round(a.income * 0.65);
        });
        if (autoInc > 0) state.money += autoInc;
    }

    state.timeMinutes = 285; // 04:45 AM (Fajr time!)
    state.totalDays++;
    state.dayIndex = (state.dayIndex + 1) % 7;
    state.dayOfMonth += 10;
    if (state.dayOfMonth > 30) {
        state.dayOfMonth -= 30;
        state.month++;
        if (state.month >= 12) {
            state.month = 0;
            state.year++;
        }
    }
    // Ensure different weather variety
    const nextWeather = (state.weatherIdx + 1 + Math.floor(Math.random() * (WEATHERS.length - 1))) % WEATHERS.length;
    state.weatherIdx = nextWeather;

    // Reset daily flags
    state.prayersDone = { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };
    state.duhaDone = false;
    state.qiyamDone = false;
    state.cookedDish = null;
    state.servedMealToday = false;
    state.tidiedToday = false;
    state.studiedToday = false;
    state.workedWithHusbandToday = false;
    state.commutedToday = false;
    state.errandDoneToday = false;
    state.artSoldToday = false;
    state.animalCollectedToday = false;
    state.attendedLectureToday = false;
    state.visitors.brother = false;
    state.visitors.sister = false;
    state.energy = Math.min(100, state.energy + 45);
    state.unreadMsgs = Math.min(5, (state.unreadMsgs || 0) + 1);

    // Grow crops
    state.plots.forEach(p => {
        if (p.crop && !p.ready) {
            p.progress++;
            if (p.progress >= CROPS[p.crop].growDays) p.ready = true;
        }
    });

    maybeSpawnStray();
    triggerUniqueDailyEvent();
    checkAcademicMilestones();
    updateUI();
}

function triggerUniqueDailyEvent() {
    // Friday is always Sister + her 2 kids weekly visit
    if (state.dayIndex === 6) {
        state.visitors.sister = true;
        openEventModal(
            'زيارة الجمعة الأسبوعية',
            `أختكِ ${state.names.sister} وعيالها الاتنين منورين البيت!`,
            `النهاردة الجمعة، وأختكِ الكبيرة ${state.names.sister} زارتكم في بيت العيلة ومعاها عيالها الاتنين الصغيرين بيلعبوا في الصالة!`,
            [
                {
                    text: 'ضيافة فطير مشلتت وعسل وشاي (-80 ج.م، +12 سعادة)',
                    action: () => {
                        state.money = Math.max(0, state.money - 80);
                        state.happiness = Math.min(100, state.happiness + 12);
                        state.baraka = Math.min(100, state.baraka + 5);
                        AudioEngine.celebrate();
                        closeModal('event-modal');
                    }
                },
                {
                    text: 'قعدة عائلية دافئة ولعب مع الأولاد (+8 سعادة)',
                    action: () => {
                        state.happiness = Math.min(100, state.happiness + 8);
                        closeModal('event-modal');
                    }
                }
            ]
        );
        return;
    }

    const pool = [
        () => {
            state.visitors.brother = true;
            openEventModal(
                'زيارة الأخ الكبير',
                `${state.names.brother} جه ياكل ويمشي!`,
                `أخوكِ ${state.names.brother} دخل بيضحك: "شميت ريحة أكل ${state.names.mother} من أول شارع العياط! هاكل لقمة سريعة وأمشي على طول!"`,
                [{
                    text: 'أحلى صينية غداء لأخوكِ (-90 ج.م، +10 سعادة)',
                    action: () => {
                        state.money = Math.max(0, state.money - 90);
                        state.happiness = Math.min(100, state.happiness + 10);
                        AudioEngine.click();
                        closeModal('event-modal');
                    }
                }]
            );
        },
        () => {
            openEventModal(
                'فرح قرايبكِ 🎉',
                'فرح مبهج عند قرايب العيلة في العياط!',
                `العيلة كلها معزومة النهاردة على فرح عند قرايبكِ، والكل مستني يشوف طقمكِ المحتشم الجميل!`,
                [
                    {
                        text: 'نحضر الفرح ونقدم نقوط (-200 ج.م، +15 سعادة)',
                        action: () => {
                            state.money = Math.max(0, state.money - 200);
                            state.happiness = Math.min(100, state.happiness + 15);
                            AudioEngine.celebrate();
                            closeModal('event-modal');
                            if (Math.random() < 0.6) setTimeout(() => triggerJealousyEvent('wedding'), 320);
                        }
                    },
                    {
                        text: 'نبارك لهم ونرجع نتابع المزرعة (+6 سعادة)',
                        action: () => {
                            state.happiness = Math.min(100, state.happiness + 6);
                            closeModal('event-modal');
                        }
                    }
                ]
            );
        },
        () => {
            openEventModal(
                'فرح قرايب جوزكِ 🎉',
                `فرح عند قرايب ${state.names.husband}!`,
                `فيه فرح كبير عند قرايب جوزكِ ${state.names.husband}، وهو فخور بيكِ جداً وطلب تختاري أشيك طقم محتشم من الدولاب!`,
                [
                    {
                        text: 'نحضر الفرح سوا ونفرح معاهم (-180 ج.م، +16 سعادة)',
                        action: () => {
                            state.money = Math.max(0, state.money - 180);
                            state.happiness = Math.min(100, state.happiness + 16);
                            AudioEngine.celebrate();
                            closeModal('event-modal');
                            setTimeout(() => triggerJealousyEvent('wedding'), 320);
                        }
                    },
                    {
                        text: 'نبارك بالتليفون ونكمل المذاكرة (+5% أكاديمي)',
                        action: () => {
                            state.academic = Math.min(100, state.academic + 5);
                            closeModal('event-modal');
                        }
                    }
                ]
            );
        },
        () => {
            openEventModal(
                'فرصة كورس مجاني 🎓',
                'إعلان كورس مجاني جديد من جامعة القاهرة!',
                'نزلت جامعة القاهرة النهاردة فرصة كورس مجاني بشهادة معتمدة! افتحي نافذة الكورسات المجانية لرفع خبرتكِ.',
                [{
                    text: 'فتح الكورسات المجانية الآن',
                    action: () => {
                        closeModal('event-modal');
                        openCoursesModal();
                    }
                }]
            );
        },
        () => {
            openEventModal(
                'سوق العياط الشعبي',
                'يوم السوق الكبير في مركز العياط',
                `${state.names.father} بيقولك إن أسعار المحاصيل والخضار الطازة في سوق العياط النهاردة ممتازة!`,
                [{
                    text: 'الحمد لله رب العالمين (+170 ج.م)',
                    action: () => {
                        state.money += 170;
                        AudioEngine.coin();
                        closeModal('event-modal');
                    }
                }]
            );
        },
        () => {
            openEventModal(
                'مفاجأة رسم من البنت 🎨',
                `${state.names.daughter} رسمت لوحة لبيت العيلة!`,
                `بنتكِ ${state.names.daughter} رسمت لوحة فنية رائعة لبيت العيلة والنخل والمزرعة وقالتلك: "نفسي أطلع رسامة كبيرة يا ماما!"`,
                [{
                    text: 'أحلى رسامة في الدنيا! (+12 سعادة)',
                    action: () => {
                        state.happiness = Math.min(100, state.happiness + 12);
                        AudioEngine.celebrate();
                        closeModal('event-modal');
                    }
                }]
            );
        },
        () => {
            openEventModal(
                'مشروع زراعي مع الولد 🌱',
                `${state.names.son} يذاكر ويبتكر في المزرعة`,
                `ابنكِ ${state.names.son} خلص مذاكرته وجابلك خطة ذكية للري وتسميد الزرع خلت المحاصيل تنضج أسرع!`,
                [{
                    text: 'ربنا يبارك فيك يا حبيبي (نضج كل المحاصيل!)',
                    action: () => {
                        state.happiness = Math.min(100, state.happiness + 9);
                        state.plots.forEach(p => { if (p.crop) p.ready = true; });
                        AudioEngine.celebrate();
                        closeModal('event-modal');
                    }
                }]
            );
        },
        () => {
            triggerJealousyEvent('daily');
        },
        () => {
            openEventModal(
                'لمة العيلة على الشاي بالنعناع',
                'قعدة عائلية دافئة بعد العصر',
                `اجتمعت العيلة كلها مع ${state.names.father} و${state.names.mother} و${state.names.husband} على كوباية شاي بالنعناع الأخضر من أرض المزرعة.`,
                [{
                    text: 'أحلى لمة عيلة (+12 طاقة، +8 سعادة، +5 بركة)',
                    action: () => {
                        state.energy = Math.min(100, state.energy + 12);
                        state.happiness = Math.min(100, state.happiness + 8);
                        state.baraka = Math.min(100, state.baraka + 5);
                        closeModal('event-modal');
                    }
                }]
            );
        },
        () => {
            openEventModal(
                'مشروع ذكاء اصطناعي جديد 💻',
                `${state.names.husband} كسب مشروع برمجة جديد!`,
                `جوزكِ ${state.names.husband} خلص نموذج ذكاء اصطناعي ممتاز لشركة كبيرة وحب يفرحكِ بمكافأة للبيت والمزرعة!`,
                [{
                    text: 'ربنا يوسع رزقك يا حبيبي (+280 ج.م، +8 سعادة)',
                    action: () => {
                        state.money += 280;
                        state.happiness = Math.min(100, state.happiness + 8);
                        AudioEngine.coin();
                        closeModal('event-modal');
                    }
                }]
            );
        }
    ];

    if (state.usedEventIndices.length >= pool.length) state.usedEventIndices = [];
    const avail = pool.map((_, i) => i).filter(i => !state.usedEventIndices.includes(i));
    const pick = avail[Math.floor(Math.random() * avail.length)];
    state.usedEventIndices.push(pick);
    pool[pick]();
}

function triggerJealousyEvent(ctx) {
    const msg = ctx === 'wedding'
        ? `${state.names.husband} لاحظ إن الكل في الفرح بيشيد بشياكتكِ المحتشمة ونجاحكِ في جامعة القاهرة فبانت عليه غيرة لطيفة!`
        : `${state.names.husband} اتصل يطمن عليكِ في طريق جامعة القاهرة وقالك بهزار وغيرة لطيفة: "ما تتأخريش عليا يا دكتورتي!"`;
    openEventModal('غيرة لطيفة ❤️', `غيرة ${state.names.husband} عليكِ`, msg, [
        {
            text: 'أطمنه بكلام حلو وأقوله إنت سندي الأول (+12 سعادة)',
            action: () => {
                state.happiness = Math.min(100, state.happiness + 12);
                AudioEngine.celebrate();
                closeModal('event-modal');
            }
        },
        {
            text: 'أعزمه على كوباية شاي في المزرعة (+9 سعادة)',
            action: () => {
                state.happiness = Math.min(100, state.happiness + 9);
                closeModal('event-modal');
            }
        }
    ]);
}

function maybeSpawnStray() {
    const chance = state.house.fence ? 0.08 : 0.30;
    if (!state.strayAnimal && Math.random() < chance) {
        const type = Math.random() < 0.5 ? 'dog' : 'cat';
        state.strayAnimal = { type, x: 0.48, fleeing: false };
        if (type === 'dog') AudioEngine.bark();
        else AudioEngine.meow();
    }
}

function checkAcademicMilestones() {
    if (state.stage === 'student' && state.year >= 2028 && state.academic >= 80) {
        state.stage = 'grad2028';
        state.stageStartYear = state.year;
        state.academic = 15;
        state.happiness = 100;
        AudioEngine.celebrate();
        openEventModal(
            '🎓 التخرج 2028',
            'مبروك التخرج من جامعة القاهرة 2028!',
            `ألف مبروك يا ${state.names.heroine}! تخرجتِ بتفوق وسط فرحة ${state.names.father} و${state.names.mother} و${state.names.husband}! أمامكِ الآن سنة دراسة وامتحانات لتصبحي معيدة.`,
            [{ text: 'الحمد لله! نكمل مشوار المعيدة', action: () => closeModal('event-modal') }]
        );
        addLog(`تخرجت ${state.names.heroine} من جامعة القاهرة عام ${state.year}!`);
    } else if (state.stage === 'grad2028' && state.year >= state.stageStartYear + 1 && state.academic >= 85) {
        state.stage = 'ta';
        state.stageStartYear = state.year;
        state.academic = 15;
        state.money += 1200;
        AudioEngine.celebrate();
        openEventModal(
            '🎓 ترقية أكاديمية — البالطو الأبيض!',
            'تعيينكِ معيدة بجامعة القاهرة!',
            `بعد سنة من الدراسة والامتحانات والكورسات، أصبحتِ رسمياً "معيدة" بجامعة القاهرة وارتديتِ البالطو الأبيض الأكاديمي! أمامكِ الآن سنتان للدكتوراه.`,
            [{ text: 'يا رب لك الحمد! إلى الدكتوراه', action: () => closeModal('event-modal') }]
        );
        addLog(`تعيين ${state.names.heroine} معيدة بجامعة القاهرة وارتداء البالطو الأبيض.`);
    } else if (state.stage === 'ta' && state.year >= state.stageStartYear + 2 && state.academic >= 90) {
        state.stage = 'doctor';
        state.academic = 100;
        state.money += 2500;
        state.happiness = 100;
        AudioEngine.celebrate();
        openEventModal(
            '🏆 الدكتوراه',
            'مبروك الدكتوراه يا دكتورة!',
            `حققتِ الحلم الكبير يا دكتورة ${state.names.heroine}: الصبح دكتورة في مدرجات جامعة القاهرة، وبليل مزارعة أصيلة في العياط!`,
            [{ text: 'احتفال كبير مع العيلة!', action: () => closeModal('event-modal') }]
        );
        addLog(`حصلت ${state.names.heroine} على الدكتوراه! الصبح دكتورة وبليل مزارعة.`);
    }
}

/* =========================================================================
   5. SCENE SWITCHING & UI RENDERING
   ========================================================================= */
function switchScene(scene) {
    state.activeScene = scene;
    ['street', 'house', 'farm', 'travel', 'uni', 'worship'].forEach(sc => {
        const btn = document.getElementById(`scene-btn-${sc}`);
        if (btn) btn.classList.toggle('active', sc === scene);
    });
    AudioEngine.click();
    updateUI();
}

function setUniSubView(sub) {
    state.uniSubView = sub;
    AudioEngine.click();
    updateUI();
}

function updateUI() {
    const rank = getCareerRank();
    const outfit = getOutfit();
    document.getElementById('hud-rank-badge').textContent = rank.short;
    document.getElementById('hud-heroine-name').textContent = state.names.heroine;
    document.getElementById('hud-heroine-title').textContent = rank.full;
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
        if (state.unreadMsgs > 0) {
            badge.textContent = state.unreadMsgs;
            badge.classList.remove('hidden');
        } else {
            badge.classList.add('hidden');
        }
    }

    const catNames = { pants: 'حجاب وبنطلون فضفاض', dress: 'دريس واسع وطرحة', khimar: 'خمار طويل وملحفة' };
    const coatTag = hasAcademicCoat() ? ' + البالطو الأبيض' : '';
    document.getElementById('canvas-outfit-label').textContent = `👗 ${outfit.name} (${catNames[outfit.cat]})${coatTag}`;

    const sceneLabels = {
        street:  'الشارع وبيت العيلة — مركز العياط',
        house:   'داخل بيت العيلة — الصالة، السفرة، المطبخ، المكتب والمرسم',
        farm:    'المزرعة الكبيرة — حقول وحيوانات وطيور العياط',
        travel:  'طريق السفر — من العياط إلى جامعة القاهرة',
        uni:     state.uniSubView === 'hall' ? 'داخل مدرج المحاضرات — جامعة القاهرة' : 'حرم جامعة القاهرة بالقبة ومكتبة شراء المحاضرات',
        worship: 'ركن العبادة الخاص بالبطلة — الضحى، قيام الليل، والسبحة'
    };
    document.getElementById('canvas-scene-label').textContent = sceneLabels[state.activeScene] || '';

    // Render 5 Obligatory Prayers Bar
    const pBar = document.getElementById('prayers-bar');
    pBar.innerHTML = PRAYERS.map(p => {
        const done = state.prayersDone[p.id];
        const isNow = state.timeMinutes >= p.startMin && state.timeMinutes <= p.endMin;
        const cls = done
            ? 'bg-emerald-600 text-white border-emerald-400'
            : (isNow ? 'bg-amber-400 text-amber-950 border-yellow-200 animate-urgent' : 'bg-white/10 text-amber-100 border-white/15');
        return `<button onclick="performObligatoryPrayer('${p.id}')" ${done ? 'disabled' : ''} class="px-2 py-1 rounded-lg text-[11px] font-extrabold border ${cls}">
            ${done ? '✅' : '🕌'} ${p.name}
        </button>`;
    }).join('');

    // Commute & Stray buttons
    const btnCommute = document.getElementById('btn-commute');
    if (isUniDay() && state.timeMinutes < 960 && !state.commutedToday) {
        btnCommute.classList.remove('hidden');
        btnCommute.textContent = hasAcademicCoat() ? '🚗 محاضراتي بجامعة القاهرة' : '🚌 سفر لجامعة القاهرة';
    } else {
        btnCommute.classList.add('hidden');
    }

    const btnStray = document.getElementById('btn-shoo-stray');
    if (state.strayAnimal && !state.strayAnimal.fleeing) {
        btnStray.classList.remove('hidden');
        btnStray.textContent = `😱 الحقوني! ${state.strayAnimal.type === 'dog' ? 'كلب' : 'قطة'} في الشارع!`;
    } else {
        btnStray.classList.add('hidden');
    }

    // Status Banner
    const banner = document.getElementById('status-banner-text');
    if (state.strayAnimal && !state.strayAnimal.fleeing) {
        banner.innerHTML = `<span class="text-rose-700">😱 فيه ${state.strayAnimal.type === 'dog' ? 'كلب' : 'قطة'} في الشارع! نادي ${state.names.husband} أو ${state.names.father} لإبعاده فوراً!</span>`;
    } else if (isUniDay() && !state.commutedToday && state.timeMinutes < 960) {
        banner.textContent = `🎓 النهاردة ${DAYS_AR[state.dayIndex]}! اختاري طقمكِ المحتشم من الدولاب وسافري لجامعة القاهرة.`;
    } else {
        banner.textContent = `🏡 يوم مبارك في العياط (${WEATHERS[state.weatherIdx].label}) — حافظي على الصلوات الخمس وركن العبادة!`;
    }

    renderScenePanel();
    saveState();
}

function renderScenePanel() {
    const panel = document.getElementById('scene-panel-content');
    const title = document.getElementById('panel-title');

    if (state.activeScene === 'street') {
        title.textContent = '🏘️ الشارع وتقسيمات العياط — البقالة، الدولاب، والسفر';
        panel.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div>
                        <div class="font-black text-sm text-amber-950">🛍️ محل البقالة (أخواتك الصغيرين)</div>
                        <div class="text-xs text-gray-600 mt-0.5">${state.names.siblings} يجيبوا طلبات البيت من بقالة الشارع.</div>
                    </div>
                    <button onclick="sendSiblingsErrand()" ${state.errandDoneToday ? 'disabled' : ''} class="game-btn bg-amber-600 text-white py-1.5 rounded-xl text-xs font-extrabold">${state.errandDoneToday ? '✅ أحضروا الطلبات اليوم' : 'ابعتيهم محل البقالة (+10 طاقة)'}</button>
                </div>
                <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div>
                        <div class="font-black text-sm text-indigo-950">🚌 الخروج والسفر لجامعة القاهرة</div>
                        <div class="text-xs text-gray-600 mt-0.5">اختاري طقمكِ المحتشم من الدولاب قبل الخروج ثم انطلقي للقاهرة.</div>
                    </div>
                    <button onclick="prepareOutingForUni()" class="game-btn bg-indigo-600 text-white py-1.5 rounded-xl text-xs font-extrabold">👗 اختاري لبسك وسافري للقاهرة</button>
                </div>
                <div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div>
                        <div class="font-black text-sm text-emerald-950">🏠 داخل بيت العيلة</div>
                        <div class="text-xs text-gray-600 mt-0.5">الصالة والسفرة، المطبخ مع ماما، الترويق، المذاكرة وشغل جوزكِ.</div>
                    </div>
                    <button onclick="switchScene('house')" class="game-btn bg-emerald-600 text-white py-1.5 rounded-xl text-xs font-extrabold">ادخلي بيت العيلة 🏠</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'house') {
        title.textContent = '🏠 داخل بيت العيلة — الحياة اليومية وتطوير الشقة';
        const upgradesHtml = HOUSE_UPGRADES.map(u => {
            const owned = state.house[u.id];
            return `<div class="bg-amber-50/75 border ${owned ? 'border-emerald-400' : 'border-amber-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div>
                    <div class="font-extrabold text-xs text-amber-950">${u.name}</div>
                    <div class="text-[11px] text-gray-600">${u.desc}</div>
                </div>
                ${owned
                    ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ مكتمل</span>`
                    : `<button onclick="buyHouseUpgrade('${u.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">${u.cost} ج.م</button>`}
            </div>`;
        }).join('');

        panel.innerHTML = `
            <div class="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-3">
                <button onclick="switchScene('worship')" class="game-btn bg-teal-700 text-white p-2 rounded-xl text-xs font-extrabold">📿 ركن العبادة<br><span class="font-normal opacity-90">ضحى/قيام/سبحة</span></button>
                <button onclick="openKitchenModal()" class="game-btn bg-orange-600 text-white p-2 rounded-xl text-xs font-extrabold">🍲 المطبخ (34 أكلة)<br><span class="font-normal opacity-90">وتأكيل جوزك وأبوك</span></button>
                <button onclick="tidyHouseWithMom()" ${state.tidiedToday ? 'disabled' : ''} class="game-btn bg-amber-600 text-white p-2 rounded-xl text-xs font-extrabold">🧹 ترويق الشقة<br><span class="font-normal opacity-90">مع ${state.names.mother}</span></button>
                <button onclick="studyAtDesk()" ${state.studiedToday ? 'disabled' : ''} class="game-btn bg-sky-600 text-white p-2 rounded-xl text-xs font-extrabold">📖 مذاكرة في الغرفة<br><span class="font-normal opacity-90">+10% أكاديمي</span></button>
                <button onclick="workWithHusband()" ${state.workedWithHusbandToday ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white p-2 rounded-xl text-xs font-extrabold">💻 شغل ومساعدة<br><span class="font-normal opacity-90">مع ${state.names.husband}</span></button>
                <button onclick="sellDaughterArt()" ${(!state.house.artStudio || state.artSoldToday) ? 'disabled' : ''} class="game-btn bg-pink-600 text-white p-2 rounded-xl text-xs font-extrabold">🎨 لوحة ${state.names.daughter}<br><span class="font-normal opacity-90">${state.house.artStudio ? '+220 ج.م' : 'ابني المرسم'}</span></button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">${upgradesHtml}</div>`;
    } else if (state.activeScene === 'farm') {
        title.textContent = '🌾 المزرعة الكبيرة — زراعة، حصاد، حيوانات ودواجن العياط';
        const cropBtns = Object.values(CROPS).map(c => `
            <button onclick="selectCrop('${c.id}')" class="game-btn px-2.5 py-1 rounded-xl text-xs font-bold border-2 ${state.selectedCrop === c.id ? 'bg-amber-600 text-white border-amber-800' : 'bg-amber-50 text-amber-950 border-amber-200'}">
                ${c.name} (${c.cost} ⬅️ ${c.sell})
            </button>`).join('');
        const animalCards = FARM_ANIMALS.map(a => {
            const owned = state.animals[a.id];
            return `<div class="bg-amber-50/80 border ${owned ? 'border-emerald-400' : 'border-amber-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div>
                    <div class="font-extrabold text-xs text-amber-950">${a.name}</div>
                    <div class="text-[11px] text-gray-600">${a.desc} (${a.income} ج.م/يوم)</div>
                </div>
                ${owned
                    ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ متوفر</span>`
                    : `<button onclick="buyAnimal('${a.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">${a.cost} ج.م</button>`}
            </div>`;
        }).join('');

        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                <div class="flex flex-wrap gap-1.5">${cropBtns}</div>
                <div class="flex gap-1.5">
                    <button onclick="harvestAllReady()" class="game-btn bg-emerald-600 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">🌾 حصاد الجاهز</button>
                    <button onclick="collectAnimalProducts()" ${state.animalCollectedToday ? 'disabled' : ''} class="game-btn bg-orange-500 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">🥚 جمع إنتاج الحيوانات</button>
                </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">${animalCards}</div>`;
    } else if (state.activeScene === 'travel') {
        title.textContent = '🚌 طريق السفر — من مركز العياط إلى جامعة القاهرة';
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3">
                <div>
                    <div class="font-black text-sm text-indigo-950">رحلة الطريق الزراعي نحو الجيزة وجامعة القاهرة</div>
                    <div class="text-xs text-gray-700 mt-0.5">${travelState.active ? 'الميكروباص في الطريق الآن... راجعي محاضراتكِ واستمتعي بالمنظر!' : 'ابدئي رحلة السفر إلى جامعة القاهرة أو عودي للعياط.'}</div>
                </div>
                <div class="flex gap-2">
                    <button onclick="startCommute()" ${travelState.active ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🚌 السفر لجامعة القاهرة</button>
                    <button onclick="switchScene('street')" class="game-btn bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🏘️ العودة للعياط</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'uni') {
        title.textContent = state.uniSubView === 'hall'
            ? '🎓 داخل مدرج المحاضرات — جامعة القاهرة'
            : '🏛️ جامعة القاهرة بالقبة — مكتبة شراء المحاضرات والكورسات المجانية';
        const toggleBar = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-amber-200">
                <div class="flex gap-1.5">
                    <button onclick="setUniSubView('campus')" class="game-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${state.uniSubView === 'campus' ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-950'}">🏛️ الحرم ومكتبة المحاضرات</button>
                    <button onclick="setUniSubView('hall')" class="game-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${state.uniSubView === 'hall' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-950'}">🎓 دخول مدرج المحاضرات</button>
                </div>
                <div class="flex items-center gap-2 text-xs font-bold text-indigo-950">
                    <span>الملازم: <b>${state.lectureNotesCount}</b></span>
                    <span>•</span>
                    <span>الشهادات: <b>${state.completedCourses.length}/${FREE_COURSES.length}</b></span>
                    <button onclick="openCoursesModal()" class="game-btn bg-purple-600 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">📜 الكورسات المجانية</button>
                </div>
            </div>`;

        if (state.uniSubView === 'campus') {
            const shopHtml = PRINT_SHOP_ITEMS.map(item => `
                <div class="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div>
                        <div class="font-extrabold text-xs text-amber-950">📚 ${item.name}</div>
                        <div class="text-[11px] text-gray-600">${item.desc}</div>
                    </div>
                    <button onclick="buyLectureItem('${item.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-extrabold shrink-0">${item.cost} ج.م</button>
                </div>`).join('');
            panel.innerHTML = `${toggleBar}<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${shopHtml}</div>`;
        } else {
            panel.innerHTML = `${toggleBar}
                <div class="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3">
                    <div>
                        <div class="font-black text-sm text-indigo-950">${state.stage === 'doctor' ? 'أنتِ الآن الدكتورة المحاضرة في مدرج جامعة القاهرة!' : (state.stage === 'ta' ? 'أنتِ الآن المعيدة بالبالطو الأبيض — اشرحي وتفوقي للدكتوراه!' : 'احضري المحاضرة، دوّني الملاحظات، وادخلي امتحانات الميدتيرم والفاينال')}</div>
                        <div class="text-xs text-gray-700 mt-0.5">المرحلة: ${getCareerRank().full} — التقدم الأكاديمي: ${state.academic}%</div>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        <button onclick="attendLecture()" ${state.attendedLectureToday ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">${state.stage === 'doctor' ? '🎓 إلقاء المحاضرة (+650 ج.م)' : '✍️ حضور وتدوين المحاضرة'}</button>
                        <button onclick="triggerExamEvent()" class="game-btn bg-purple-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">📝 دخول امتحان (ميد/فاينال)</button>
                    </div>
                </div>`;
        }
    } else if (state.activeScene === 'worship') {
        title.textContent = '📿 ركن العبادة الخاص بالبطلة — صلاة الضحى، قيام الليل، والسبحة الإلكترونية';
        panel.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div>
                        <div class="font-black text-sm text-amber-950">☀️ صلاة الضحى</div>
                        <div class="text-xs text-gray-600">صلاة الأوابين في ركن العبادة (+12 بركة، +6 سعادة).</div>
                    </div>
                    <button onclick="doWorship('duha')" ${state.duhaDone ? 'disabled' : ''} class="game-btn bg-amber-500 text-white py-2 rounded-xl text-xs font-black">${state.duhaDone ? '✅ تمت صلاة الضحى اليوم' : 'أداء صلاة الضحى الآن'}</button>
                </div>
                <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div>
                        <div class="font-black text-sm text-indigo-950">🌙 قيام الليل</div>
                        <div class="text-xs text-gray-600">سكينة ودعاء في جوف الليل (+18 بركة، +8 سعادة).</div>
                    </div>
                    <button onclick="doWorship('qiyam')" ${state.qiyamDone ? 'disabled' : ''} class="game-btn bg-indigo-800 text-white py-2 rounded-xl text-xs font-black">${state.qiyamDone ? '✅ تم قيام الليل اليوم' : 'أداء قيام الليل الآن'}</button>
                </div>
                <div class="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div class="flex items-center justify-between">
                        <div class="font-black text-sm text-teal-950">📿 السبحة الإلكترونية</div>
                        <div class="text-lg font-black text-teal-800 bg-white px-3 py-0.5 rounded-xl border border-teal-200" id="inline-tasbih-count">${state.tasbihCount}</div>
                    </div>
                    <div class="grid grid-cols-2 gap-1.5">
                        <button onclick="doTasbih('سبحان الله وبحمده')" class="game-btn bg-teal-600 text-white py-1.5 rounded-xl text-xs font-black">سبحان الله (+1)</button>
                        <button onclick="doTasbih('أستغفر الله العظيم')" class="game-btn bg-emerald-600 text-white py-1.5 rounded-xl text-xs font-black">أستغفر الله (+1)</button>
                    </div>
                </div>
            </div>`;
    }
}

/* =========================================================================
   6. GAMEPLAY ACTIONS
   ========================================================================= */
function setActivity(type, duration = 260) {
    activeActivity = { type, timer: duration, maxTimer: duration };
}

function performObligatoryPrayer(id) {
    if (state.prayersDone[id]) return;
    const p = PRAYERS.find(x => x.id === id);
    state.prayersDone[id] = true;
    state.baraka = Math.min(100, state.baraka + 8);
    state.happiness = Math.min(100, state.happiness + 4);
    state.energy = Math.min(100, state.energy + 6);
    setActivity('praying_cong', 300);
    switchScene('house');
    AudioEngine.prayer();
    showToast(`تقبل الله! صليتم ${p.name} جماعة بإمامة ${state.names.father} 🕌`);
    addLog(`أداء صلاة ${p.name} جماعة بإمامة ${state.names.father}.`);
    updateUI();
}

function doWorship(type) {
    if (type === 'duha' && !state.duhaDone) {
        state.duhaDone = true;
        state.baraka = Math.min(100, state.baraka + 12);
        state.happiness = Math.min(100, state.happiness + 6);
        showToast('تقبل الله صلاة الضحى في ركن العبادة! ☀️✨');
        addLog('أداء صلاة الضحى في ركن العبادة الخاص بالبطلة.');
    } else if (type === 'qiyam' && !state.qiyamDone) {
        state.qiyamDone = true;
        state.baraka = Math.min(100, state.baraka + 18);
        state.happiness = Math.min(100, state.happiness + 8);
        showToast('تقبل الله قيام الليل والدعاء! 🌙✨');
        addLog('أداء صلاة قيام الليل في ركن العبادة.');
    } else {
        return;
    }
    setActivity('worship', 300);
    AudioEngine.prayer();
    switchScene('worship');
    updateUI();
}

function doTasbih(phrase) {
    state.tasbihCount++;
    const el = document.getElementById('inline-tasbih-count');
    if (el) el.textContent = state.tasbihCount;
    AudioEngine.tasbih();
    if (state.tasbihCount % 33 === 0) {
        state.baraka = Math.min(100, state.baraka + 5);
        showToast(`ما شاء الله! ${state.tasbihCount} تسبيحة (${phrase}) 📿`);
        updateUI();
    } else {
        saveState();
    }
}

// Wardrobe (15 Modest Outfits + Live Vector Preview)
function openWardrobeModal(forOuting = false) {
    pendingUniOuting = forOuting;
    document.getElementById('wardrobe-outing-bar').classList.toggle('hidden', !forOuting);
    document.getElementById('wardrobe-subtitle').textContent = forOuting
        ? 'اختاري الطقم المحتشم الذي ستخرجين به الآن إلى جامعة القاهرة:'
        : 'اختاري الطقم المحتشم — يظهر فوراً على البطلة في كل المشاهد!';
    const current = getOutfit();
    switchWardrobeTab(current.cat || currentWardrobeTab);
    document.getElementById('wardrobe-modal').classList.remove('hidden');
    renderWardrobePreview();
}

function switchWardrobeTab(cat) {
    currentWardrobeTab = cat;
    ['pants', 'dress', 'khimar'].forEach(c => {
        const b = document.getElementById(`wtab-${c}`);
        if (!b) return;
        b.className = c === cat
            ? 'game-btn flex-1 bg-pink-600 text-white py-2 rounded-xl text-[11px] sm:text-xs font-extrabold'
            : 'game-btn flex-1 bg-pink-100 text-pink-950 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold';
    });
    const list = WARDROBE.filter(o => o.cat === cat);
    document.getElementById('wardrobe-grid').innerHTML = list.map(o => {
        const active = state.outfitId === o.id;
        return `<button onclick="selectOutfit('${o.id}')" class="outfit-card game-btn text-right p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 ${active ? 'bg-pink-50 border-pink-600' : 'bg-white border-amber-200'}">
            <div>
                <div class="font-black text-xs text-amber-950">${o.name}</div>
                <div class="text-[10px] text-gray-500 mt-0.5">${active ? '✅ ترتدينه الآن' : o.desc}</div>
            </div>
            <div class="flex gap-1 shrink-0">
                <span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.hijab}" title="الحجاب/الخمار"></span>
                <span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.top}" title="الجزء العلوي"></span>
                <span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.bottom}" title="الجزء السفلي"></span>
            </div>
        </button>`;
    }).join('');
}

function renderWardrobePreview() {
    const pCanvas = document.getElementById('wardrobePreviewCanvas');
    if (!pCanvas) return;
    const pCtx = pCanvas.getContext('2d');
    const w = pCanvas.width, h = pCanvas.height;
    pCtx.clearRect(0, 0, w, h);

    // Soft studio background
    const bg = pCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fff7ed');
    bg.addColorStop(1, '#fce7f3');
    pCtx.fillStyle = bg;
    pCtx.fillRect(0, 0, w, h);

    // Subtle floor ellipse
    pCtx.fillStyle = 'rgba(180, 83, 9, 0.12)';
    pCtx.beginPath();
    pCtx.ellipse(w / 2, h - 28, 46, 12, 0, 0, Math.PI * 2);
    pCtx.fill();

    // Draw heroine at 2.1x scale
    drawHuman(pCtx, w / 2, h - 30, 2.05, {
        isHeroine: true,
        whiteCoat: hasAcademicCoat(),
        pose: 'idle',
        seed: 0
    });

    const o = getOutfit();
    document.getElementById('wardrobe-preview-name').textContent = o.name;
    document.getElementById('wardrobe-preview-coat').textContent = hasAcademicCoat()
        ? 'مع البالطو الأبيض الأكاديمي'
        : 'محتشم ومناسب لكل المشاهد';
}

function selectOutfit(id) {
    state.outfitId = id;
    AudioEngine.click();
    switchWardrobeTab(currentWardrobeTab);
    renderWardrobePreview();
    showToast(`تألقتِ بطقم "${getOutfit().name}" المحتشم! 👗`);
    updateUI();
}

function prepareOutingForUni() {
    openWardrobeModal(true);
}

function confirmOutingAfterWardrobe() {
    closeModal('wardrobe-modal');
    pendingUniOuting = false;
    startCommute();
}

// Egyptian Kitchen (34 Dishes) & Feeding Husband/Father
function openKitchenModal() {
    const banner = document.getElementById('cooked-dish-banner');
    if (state.cookedDish) {
        banner.classList.remove('hidden');
        document.getElementById('cooked-dish-text').textContent = `🍲 جاهز للتقديم: ${state.cookedDish}`;
    } else {
        banner.classList.add('hidden');
    }

    document.getElementById('kitchen-grid').innerHTML = EGYPTIAN_DISHES.map(dish => `
        <button onclick="cookDish('${dish}')" class="game-btn bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl p-2 text-xs font-extrabold text-amber-950 text-center">
            🍲 ${dish}
        </button>`).join('');
    document.getElementById('kitchen-modal').classList.remove('hidden');
}

function cookDish(dish) {
    state.cookedDish = dish;
    const gain = state.house.kitchen ? 35 : 22;
    state.energy = Math.min(100, state.energy + gain);
    setActivity('cooking', 240);
    AudioEngine.click();
    showToast(`طبختِ ${dish} مع ${state.names.mother} في المطبخ! 🍲`);
    openKitchenModal();
    updateUI();
}

function serveMealToFamily() {
    if (!state.cookedDish) return;
    const dish = state.cookedDish;
    state.servedMealToday = true;
    state.happiness = Math.min(100, state.happiness + 12);
    state.baraka = Math.min(100, state.baraka + 6);
    setActivity('eating', 280);
    closeModal('kitchen-modal');
    switchScene('house');
    AudioEngine.celebrate();
    showToast(`قدمتِ ${dish} لـ ${state.names.husband} و${state.names.father} على السفرة: تسلم إيدك! ❤️🍽️`);
    addLog(`طبخ وتقديم ${dish} لـ ${state.names.husband} و${state.names.father}.`);
    updateUI();
}

// Tidying, Studying, Working with Husband
function tidyHouseWithMom() {
    if (state.tidiedToday) return;
    state.tidiedToday = true;
    state.energy = Math.max(5, state.energy - 8);
    state.happiness = Math.min(100, state.happiness + 10);
    state.baraka = Math.min(100, state.baraka + 5);
    setActivity('tidying', 260);
    AudioEngine.click();
    showToast(`روقتي الشقة مع ${state.names.mother} وبقت بتلمع! 🧹✨`);
    addLog(`ترويق وتنظيف الشقة مع ${state.names.mother}.`);
    updateUI();
}

function studyAtDesk() {
    if (state.studiedToday) return;
    state.studiedToday = true;
    state.energy = Math.max(5, state.energy - 10);
    state.academic = Math.min(100, state.academic + 10);
    setActivity('studying', 260);
    AudioEngine.click();
    showToast('ذاكرتي بتركيز في غرفة المذاكرة (+10% أكاديمي) 📖');
    checkAcademicMilestones();
    updateUI();
}

function workWithHusband() {
    if (state.workedWithHusbandToday) return;
    state.workedWithHusbandToday = true;
    const inc = state.house.aiOffice ? 590 : 330;
    state.money += inc;
    state.exp += 8;
    state.happiness = Math.min(100, state.happiness + 8);
    setActivity('working_husband', 260);
    AudioEngine.coin();
    showToast(`اشتغلتِ ومعاكِ ${state.names.husband} بيساعدكِ (+${inc} ج.م، +8 خبرة) 💻❤️`);
    addLog(`عمل مشترك ومساعدة من ${state.names.husband} في البرمجة والذكاء الاصطناعي (+${inc} ج.م).`);
    updateUI();
}

// WhatsApp & Stories Phone
function openPhoneModal() {
    state.unreadMsgs = 0;
    document.getElementById('phone-owner-name').textContent = state.names.heroine;
    switchPhoneTab('chats');
    document.getElementById('phone-modal').classList.remove('hidden');
    updateUI();
}

function switchPhoneTab(tab) {
    document.getElementById('phone-chats-view').classList.toggle('hidden', tab !== 'chats');
    document.getElementById('phone-stories-view').classList.toggle('hidden', tab !== 'stories');
    document.getElementById('ptab-chats').className = tab === 'chats' ? 'flex-1 py-2 border-b-4 border-white' : 'flex-1 py-2 opacity-75';
    document.getElementById('ptab-stories').className = tab === 'stories' ? 'flex-1 py-2 border-b-4 border-white' : 'flex-1 py-2 opacity-75';
    if (tab === 'chats') renderChats();
    else renderStories();
}

function renderChats() {
    const bar = document.getElementById('chat-contacts-bar');
    bar.innerHTML = Object.keys(chatHistory).map(k => `
        <button onclick="selectContact('${k}')" class="shrink-0 px-2.5 py-1 rounded-full text-xs font-extrabold ${currentChatContact === k ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-950 border border-emerald-200'}">
            ${k === 'husband' ? state.names.husband + ' ❤️' : chatHistory[k].name}
        </button>`).join('');
    const c = chatHistory[currentChatContact];
    const box = document.getElementById('chat-messages-box');
    box.innerHTML = c.msgs.map(m => `
        <div class="flex ${m.from === 'me' ? 'justify-start' : 'justify-end'}">
            <div class="max-w-[84%] px-3 py-1.5 rounded-2xl text-xs font-semibold shadow-sm ${m.from === 'me' ? 'bg-emerald-200 text-stone-900 rounded-tr-none' : 'bg-white text-stone-900 rounded-tl-none'}">
                ${m.text}
            </div>
        </div>`).join('');
    box.scrollTop = box.scrollHeight;
    document.getElementById('chat-reply-options').innerHTML = c.replies.map((r, i) => `
        <button onclick="sendChatReply(${i})" class="game-btn bg-emerald-600 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-bold">${r.text}</button>`).join('');
}

function selectContact(k) {
    currentChatContact = k;
    AudioEngine.click();
    renderChats();
}

function sendChatReply(idx) {
    const c = chatHistory[currentChatContact];
    const r = c.replies[idx];
    c.msgs.push({ from: 'me', text: r.text });
    if (c.msgs.length > 30) c.msgs.shift();
    AudioEngine.msg();
    renderChats();
    saveState();
    setTimeout(() => {
        c.msgs.push({ from: 'them', text: r.reply });
        state.happiness = Math.min(100, state.happiness + 3);
        AudioEngine.msg();
        renderChats();
        updateUI();
    }, 600);
}

function postStory(type) {
    const text = type === 'funny'
        ? FUNNY_STORIES[Math.floor(Math.random() * FUNNY_STORIES.length)]
        : QURAN_STORIES[Math.floor(Math.random() * QURAN_STORIES.length)];
    const reactions = type === 'funny'
        ? ['سارة 😂: متت من الضحك والله!', 'نورهان ❤️😂: حرفياً أنا كل يوم!', `${state.names.husband} 😂❤️: دمك شربات يا دكتورة!`]
        : ['سارة 🤲: اللهم آمين يا رب العالمين', 'نورهان 💚: في ميزان حسناتك يا جميلة', `${state.names.husband} ❤️: ربنا يبارك فيكِ يا حبيبتي`];
    state.stories.unshift({
        type,
        text,
        views: 20 + Math.floor(Math.random() * 28),
        reactions,
        time: formatClock(state.timeMinutes)
    });
    if (state.stories.length > 10) state.stories.pop();
    if (type === 'quran') state.baraka = Math.min(100, state.baraka + 5);
    state.happiness = Math.min(100, state.happiness + 5);
    AudioEngine.celebrate();
    renderStories();
    updateUI();
}

function renderStories() {
    const feed = document.getElementById('stories-feed');
    if (!state.stories.length) {
        feed.innerHTML = '<div class="text-center text-xs text-gray-500 py-6">لم تنشري أي إستوري بعد — اختاري إستوري تضحك أو قرآن بالأعلى!</div>';
        return;
    }
    feed.innerHTML = state.stories.map(st => `
        <div class="rounded-2xl p-3 text-white shadow-md ${st.type === 'funny' ? 'bg-gradient-to-br from-amber-500 to-rose-600' : 'bg-gradient-to-br from-teal-700 to-emerald-900'}">
            <div class="text-xs font-black leading-relaxed mb-2">${st.text}</div>
            <div class="text-[10px] opacity-90 flex justify-between border-t border-white/20 pt-1.5 mb-1.5">
                <span>👁️ ${st.views} مشاهدة</span>
                <span>${st.time}</span>
            </div>
            <div class="space-y-1">
                ${st.reactions.map(r => `<div class="bg-black/25 rounded-lg px-2 py-1 text-[11px] font-bold">${r}</div>`).join('')}
            </div>
        </div>`).join('');
}

// Free University Courses
function openCoursesModal() {
    document.getElementById('courses-grid').innerHTML = FREE_COURSES.map(c => {
        const done = state.completedCourses.includes(c.id);
        return `<div class="p-3 rounded-2xl border-2 ${done ? 'bg-emerald-50 border-emerald-400' : 'bg-purple-50/70 border-purple-200'} flex flex-col justify-between gap-2">
            <div>
                <div class="font-black text-xs text-purple-950">🎓 ${c.name}</div>
                <div class="text-[11px] text-gray-600 mt-0.5">${c.desc}</div>
                <div class="text-[11px] font-bold text-purple-800 mt-1">+${c.exp} خبرة | +${c.acad}% أكاديمي (مجاني)</div>
            </div>
            ${done
                ? '<span class="text-xs font-black text-emerald-700">✅ تم الحصول على الشهادة</span>'
                : `<button onclick="takeFreeCourse('${c.id}')" class="game-btn bg-purple-600 text-white py-1.5 rounded-xl text-xs font-extrabold">التسجيل والحصول على الشهادة</button>`}
        </div>`;
    }).join('');
    document.getElementById('courses-modal').classList.remove('hidden');
}

function takeFreeCourse(id) {
    if (state.completedCourses.includes(id)) return;
    const c = FREE_COURSES.find(x => x.id === id);
    if (state.energy < 10) return showToast('تحتاجين 10 طاقة لإنهاء الكورس!');
    state.energy -= 10;
    state.completedCourses.push(id);
    state.exp += c.exp;
    state.academic = Math.min(100, state.academic + c.acad);
    AudioEngine.celebrate();
    showToast(`مبروك! حصلتِ على شهادة "${c.name}" المجانية! 📜🎓`);
    addLog(`إتمام كورس مجاني من جامعة القاهرة: ${c.name}.`);
    openCoursesModal();
    checkAcademicMilestones();
    updateUI();
}

// Farm, Commute, Uni & Misc Actions
function selectCrop(id) {
    state.selectedCrop = id;
    AudioEngine.click();
    renderScenePanel();
}

function interactPlot(idx) {
    const p = state.plots[idx];
    if (!p) return;
    if (!p.crop) {
        const c = CROPS[state.selectedCrop];
        if (state.money < c.cost) return showToast('الرصيد لا يكفي لشراء البذور!');
        state.money -= c.cost;
        state.energy = Math.max(0, state.energy - 6);
        p.crop = c.id;
        p.progress = 0;
        p.ready = false;
        AudioEngine.click();
        showToast(`تمت زراعة ${c.name} 🌱`);
        updateUI();
    } else if (p.ready) {
        const c = CROPS[p.crop];
        const mult = state.completedCourses.includes('c3') ? 1.25 : 1.1;
        const earned = Math.round(c.sell * mult);
        state.money += earned;
        p.crop = null;
        p.progress = 0;
        p.ready = false;
        AudioEngine.coin();
        showToast(`حصاد مبارك! +${earned} ج.م 🌾`);
        updateUI();
    } else {
        showToast(`المحصول ينمو (${p.progress}/${CROPS[p.crop].growDays} يوم).`);
    }
}

function harvestAllReady() {
    let tot = 0, cnt = 0;
    const mult = state.completedCourses.includes('c3') ? 1.25 : 1.15;
    state.plots.forEach(p => {
        if (p.crop && p.ready) {
            tot += Math.round(CROPS[p.crop].sell * mult);
            cnt++;
            p.crop = null;
            p.progress = 0;
            p.ready = false;
        }
    });
    if (cnt) {
        state.money += tot;
        AudioEngine.coin();
        showToast(`حصاد ${cnt} أراضي بمبلغ ${tot} ج.م! 🌾`);
        updateUI();
    } else {
        showToast('لا توجد محاصيل جاهزة للحصاد حالياً.');
    }
}

function buyAnimal(id) {
    const a = FARM_ANIMALS.find(x => x.id === id);
    if (!a || state.animals[id] || state.money < a.cost) return showToast('الرصيد لا يكفي!');
    state.money -= a.cost;
    state.animals[id] = true;
    AudioEngine.celebrate();
    showToast(`تم إضافة ${a.name} للمزرعة 🎉`);
    addLog(`إضافة ${a.name} إلى مزرعة العياط.`);
    updateUI();
}

function collectAnimalProducts() {
    if (state.animalCollectedToday) return;
    let tot = 0;
    FARM_ANIMALS.forEach(a => { if (state.animals[a.id]) tot += a.income; });
    state.money += tot;
    state.animalCollectedToday = true;
    AudioEngine.coin();
    showToast(`بيع إنتاج الحيوانات والطيور (+${tot} ج.م)`);
    updateUI();
}

function buyHouseUpgrade(id) {
    const u = HOUSE_UPGRADES.find(x => x.id === id);
    if (!u || state.house[id] || state.money < u.cost) return showToast('الرصيد لا يكفي!');
    state.money -= u.cost;
    state.house[id] = true;
    state.happiness = Math.min(100, state.happiness + 10);
    AudioEngine.celebrate();
    showToast(`تم إنجاز "${u.name}" في بيت العيلة! 🏠`);
    addLog(`تطوير بيت العيلة: ${u.name}.`);
    updateUI();
}

function sendSiblingsErrand() {
    if (state.errandDoneToday) return;
    state.errandDoneToday = true;
    state.energy = Math.min(100, state.energy + 10);
    AudioEngine.click();
    showToast(`${state.names.siblings} جابولكِ طلبات البقالة! 🛍️`);
    updateUI();
}

function sellDaughterArt() {
    if (!state.house.artStudio || state.artSoldToday) return;
    state.artSoldToday = true;
    state.money += 220;
    state.happiness = Math.min(100, state.happiness + 8);
    AudioEngine.coin();
    showToast(`${state.names.daughter} باعت لوحة فنية رائعة (+220 ج.م) 🎨`);
    updateUI();
}

function buyLectureItem(id) {
    const item = PRINT_SHOP_ITEMS.find(x => x.id === id);
    if (!item || state.money < item.cost) return showToast('الرصيد لا يكفي!');
    state.money -= item.cost;
    state.lectureNotesCount++;
    state.academic = Math.min(100, state.academic + item.boost);
    AudioEngine.coin();
    showToast(`اشتريتِ ${item.name} (+${item.boost}% أكاديمي) 📚`);
    checkAcademicMilestones();
    updateUI();
}

function attendLecture() {
    if (state.attendedLectureToday) return;
    if (state.energy < 12) return showToast('تحتاجين 12 طاقة لحضور المحاضرة!');
    state.attendedLectureToday = true;
    state.commutedToday = true;
    state.energy -= 12;
    if (state.stage === 'doctor') {
        state.money += 650;
        AudioEngine.coin();
        showToast('ألقيتِ محاضرتكِ كدكتورة في مدرج جامعة القاهرة (+650 ج.م) 🎓');
    } else {
        const gain = state.stage === 'ta' ? 16 : 14;
        state.academic = Math.min(100, state.academic + gain);
        if (state.stage === 'ta') state.money += 350;
        AudioEngine.click();
        showToast(`حضرتِ المحاضرة في المدرج (+${gain}% أكاديمي) 🎓`);
    }
    checkAcademicMilestones();
    updateUI();
}

function triggerExamEvent() {
    const examType = state.academic >= 55 ? 'امتحان الفاينال' : 'امتحان الميدتيرم';
    const qObj = EXAM_QUESTIONS[state.examQuestionIdx % EXAM_QUESTIONS.length];
    state.examQuestionIdx++;
    openEventModal('امتحان جامعة القاهرة', `${examType} في المدرج`, qObj.q, [
        {
            text: qObj.good,
            action: () => {
                state.academic = Math.min(100, state.academic + 20);
                AudioEngine.celebrate();
                showToast(`نجحتِ في ${examType} بتفوق! (+20% أكاديمي)`);
                closeModal('event-modal');
                checkAcademicMilestones();
            }
        },
        {
            text: qObj.bad,
            action: () => {
                state.academic = Math.min(100, state.academic + 8);
                showToast('نجحتِ! اشتري ملازم أكتر المرة الجاية (+8%)');
                closeModal('event-modal');
            }
        }
    ]);
}

function startCommute() {
    if (travelState.active) return;
    state.commutedToday = true;
    travelState = { active: true, progress: 0 };
    switchScene('travel');
    showToast('انطلقت الرحلة من العياط إلى جامعة القاهرة... 🚌');
}

function shooStrayAnimal() {
    if (!state.strayAnimal || state.strayAnimal.fleeing) return;
    const a = state.strayAnimal.type === 'dog' ? 'الكلب' : 'القطة';
    state.strayAnimal.fleeing = true;
    setActivity('rescue', 110);
    AudioEngine.click();
    showToast(`${state.names.husband} و${state.names.father} خرجوا بسرعة وأبعدوا ${a} وطمنوكِ! ❤️`);
    setTimeout(() => {
        state.strayAnimal = null;
        state.happiness = Math.min(100, state.happiness + 4);
        updateUI();
    }, 1100);
    updateUI();
}

// Modals Helpers
function closeModal(id) {
    const el = document.getElementById(id);
    if (el) el.classList.add('hidden');
    updateUI();
}

function openEventModal(badge, title, desc, choices) {
    document.getElementById('event-badge').textContent = badge;
    document.getElementById('event-title').textContent = title;
    document.getElementById('event-desc').textContent = desc;
    const box = document.getElementById('event-choices');
    box.innerHTML = '';
    choices.forEach(c => {
        const b = document.createElement('button');
        b.className = 'game-btn w-full bg-amber-600 text-white py-2.5 px-4 rounded-xl font-extrabold text-sm';
        b.textContent = c.text;
        b.onclick = c.action;
        box.appendChild(b);
    });
    document.getElementById('event-modal').classList.remove('hidden');
}

function openNamesModal() {
    Object.keys(state.names).forEach(k => {
        const el = document.getElementById(`input-${k}`);
        if (el) el.value = state.names[k];
    });
    document.getElementById('names-modal').classList.remove('hidden');
}

function saveNames() {
    Object.keys(state.names).forEach(k => {
        const el = document.getElementById(`input-${k}`);
        if (el && el.value.trim()) state.names[k] = el.value.trim();
    });
    state.setupDone = true;
    closeModal('names-modal');
    AudioEngine.celebrate();
}

function toggleLogDrawer() {
    const m = document.getElementById('logs-modal');
    m.classList.toggle('hidden');
    if (!m.classList.contains('hidden')) {
        document.getElementById('logs-list').innerHTML = state.logs
            .map(l => `<div class="text-xs bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-semibold text-amber-950">${l}</div>`)
            .join('');
    }
}

function openResetModal() {
    document.getElementById('reset-modal').classList.remove('hidden');
}

function confirmReset() {
    localStorage.removeItem(SAVE_KEY);
    localStorage.removeItem(LEGACY_SAVE_KEY);
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    chatHistory = JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS));
    activeActivity = { type: null, timer: 0, maxTimer: 240 };
    travelState = { active: false, progress: 0 };
    closeModal('reset-modal');
    openNamesModal();
}

function toggleSound() {
    AudioEngine.muted = !AudioEngine.muted;
    document.getElementById('btn-sound').textContent = AudioEngine.muted ? '🔇' : '🔊';
    if (!AudioEngine.muted) AudioEngine.click();
}

/* =========================================================================
   7. HIGH-REALISM 60FPS VECTOR CANVAS ENGINE (HiDPI + DYNAMIC LIGHTING)
   ========================================================================= */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let cw = 900, ch = 440, dpr = 1, frame = 0, lastClockTick = 0;

function resizeCanvas() {
    const r = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(320, r.width);
    ch = Math.max(280, r.height);
    canvas.width = Math.round(cw * dpr);
    canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

// Canvas Direct Click Interaction
canvas.addEventListener('click', (e) => {
    AudioEngine.init();
    const r = canvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) / cw;
    const my = (e.clientY - r.top) / ch;

    if (state.activeScene === 'street' && state.strayAnimal && !state.strayAnimal.fleeing) {
        if (Math.hypot(mx - state.strayAnimal.x, my - 0.80) < 0.09) {
            shooStrayAnimal();
            return;
        }
    }
    if (state.activeScene === 'house') {
        // Click Worship Corner inside house to enter full Worship scene
        if (mx >= 0.25 && mx <= 0.45 && my <= 0.50) {
            switchScene('worship');
            return;
        }
        // Click Kitchen to open Egyptian Kitchen
        if (mx < 0.25 && my <= 0.50) {
            openKitchenModal();
            return;
        }
    }
    if (state.activeScene === 'farm' && mx >= 0.44 && mx <= 0.96 && my >= 0.53 && my <= 0.94) {
        const col = Math.floor((mx - 0.44) / (0.52 / 3));
        const row = Math.floor((my - 0.53) / (0.41 / 2));
        const idx = row * 3 + col;
        if (idx >= 0 && idx < 6) interactPlot(idx);
    }
});

/* --- COLOR INTERPOLATION FOR 6-PHASE DYNAMIC SKY & LIGHTING --- */
function lerp(a, b, t) { return a + (b - a) * t; }
function lerpRGB(c1, c2, t) {
    return `rgb(${Math.round(lerp(c1[0], c2[0], t))},${Math.round(lerp(c1[1], c2[1], t))},${Math.round(lerp(c1[2], c2[2], t))})`;
}

function getLightingState(mins) {
    // Keyframes: [minute, topRGB, midRGB, botRGB, nightAlpha, warmAlpha]
    const stops = [
        [0,    [10, 15, 38],    [20, 32, 66],    [30, 48, 86],    0.42, 0.0],  // Midnight
        [270,  [24, 24, 68],    [72, 52, 108],   [176, 108, 128], 0.24, 0.12], // Fajr
        [360,  [42, 92, 168],   [245, 158, 118], [254, 226, 178], 0.04, 0.22], // Sunrise
        [540,  [14, 132, 212],  [102, 194, 245], [224, 244, 255], 0.0,  0.0],  // Late Morning
        [780,  [2, 116, 198],   [86, 186, 244],  [219, 243, 255], 0.0,  0.0],  // Dhuhr
        [960,  [32, 124, 192],  [214, 178, 132], [254, 232, 188], 0.0,  0.14], // Asr
        [1095, [82, 34, 68],    [214, 88, 58],   [251, 166, 92],  0.12, 0.28], // Maghrib
        [1185, [15, 22, 52],    [26, 40, 78],    [38, 56, 98],    0.38, 0.0],  // Isha / Night
        [1440, [10, 15, 38],    [20, 32, 66],    [30, 48, 86],    0.42, 0.0]
    ];
    let i = 0;
    while (i < stops.length - 2 && mins > stops[i + 1][0]) i++;
    const s1 = stops[i], s2 = stops[i + 1];
    const t = Math.max(0, Math.min(1, (mins - s1[0]) / Math.max(1, s2[0] - s1[0])));
    const isNight = mins < 330 || mins >= 1140;
    const sunProgress = Math.max(0, Math.min(1, (mins - 330) / 810));
    const shadowOffset = isNight ? 0 : (sunProgress - 0.5) * 18;
    return {
        top: lerpRGB(s1[1], s2[1], t),
        mid: lerpRGB(s1[2], s2[2], t),
        bot: lerpRGB(s1[3], s2[3], t),
        nightAlpha: lerp(s1[4], s2[4], t),
        warmAlpha: lerp(s1[5], s2[5], t),
        isNight,
        sunProgress,
        shadowOffset
    };
}

function drawDynamicSky(targetCtx, w, h, mins) {
    const light = getLightingState(mins);
    const grad = targetCtx.createLinearGradient(0, 0, 0, h * 0.65);
    grad.addColorStop(0, light.top);
    grad.addColorStop(0.55, light.mid);
    grad.addColorStop(1, light.bot);
    targetCtx.fillStyle = grad;
    targetCtx.fillRect(0, 0, w, h);

    // Stars & Crescent Moon (Fajr & Night)
    if (light.nightAlpha > 0.14) {
        const starOp = Math.min(1, (light.nightAlpha - 0.12) * 3.2);
        for (let i = 0; i < 34; i++) {
            const sx = ((i * 97 + 19) % 100) / 100 * w;
            const sy = ((i * 43 + 7) % 42) / 100 * h + 8;
            const twinkle = 0.45 + 0.55 * Math.sin(frame * 0.05 + i * 1.7);
            targetCtx.fillStyle = `rgba(255, 252, 230, ${(starOp * twinkle).toFixed(2)})`;
            targetCtx.beginPath();
            targetCtx.arc(sx, sy, (i % 4 === 0 ? 1.7 : 1.1), 0, Math.PI * 2);
            targetCtx.fill();
        }
        // Glowing Crescent Moon
        const mx = w * 0.84, my = h * 0.16;
        const mGlow = targetCtx.createRadialGradient(mx, my, 4, mx, my, 48);
        mGlow.addColorStop(0, `rgba(254, 249, 195, ${(0.45 * starOp).toFixed(2)})`);
        mGlow.addColorStop(1, 'rgba(254, 249, 195, 0)');
        targetCtx.fillStyle = mGlow;
        targetCtx.beginPath();
        targetCtx.arc(mx, my, 48, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.save();
        targetCtx.fillStyle = `rgba(254, 243, 199, ${starOp.toFixed(2)})`;
        targetCtx.beginPath();
        targetCtx.arc(mx, my, 17, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.fillStyle = light.top;
        targetCtx.beginPath();
        targetCtx.arc(mx - 6, my - 3, 15, 0, Math.PI * 2);
        targetCtx.fill();
        targetCtx.restore();
    }

    // Sun with soft atmospheric halo
    if (!light.isNight) {
        const sunX = w * (0.88 - light.sunProgress * 0.76);
        const sunY = h * (0.34 - Math.sin(light.sunProgress * Math.PI) * 0.24);
        const halo = targetCtx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 68);
        halo.addColorStop(0, 'rgba(254, 240, 138, 0.92)');
        halo.addColorStop(0.35, 'rgba(253, 186, 116, 0.35)');
        halo.addColorStop(1, 'rgba(253, 186, 116, 0)');
        targetCtx.fillStyle = halo;
        targetCtx.beginPath();
        targetCtx.arc(sunX, sunY, 68, 0, Math.PI * 2);
        targetCtx.fill();

        targetCtx.fillStyle = light.warmAlpha > 0.16 ? '#fdba74' : '#fef08a';
        targetCtx.beginPath();
        targetCtx.arc(sunX, sunY, 19, 0, Math.PI * 2);
        targetCtx.fill();
    }

    // Soft Layered Parallax Clouds
    const cloudCount = state.weatherIdx === 2 || state.weatherIdx === 3 ? 6 : 3;
    const cloudCol = light.isNight
        ? 'rgba(148, 163, 184, 0.18)'
        : (light.warmAlpha > 0.15 ? 'rgba(254, 215, 170, 0.65)' : 'rgba(255, 255, 255, 0.78)');
    targetCtx.fillStyle = cloudCol;
    for (let i = 0; i < cloudCount; i++) {
        const cx = ((i * 210 + frame * (0.18 + (i % 3) * 0.07)) % (w + 160)) - 80;
        const cy = h * (0.10 + (i % 3) * 0.08);
        const sc = 0.8 + (i % 3) * 0.25;
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, 18 * sc, 0, Math.PI * 2);
        targetCtx.arc(cx + 18 * sc, cy - 6 * sc, 22 * sc, 0, Math.PI * 2);
        targetCtx.arc(cx + 38 * sc, cy, 16 * sc, 0, Math.PI * 2);
        targetCtx.fill();
    }

    // Flying Bird Flocks (Living World)
    if (!light.isNight && state.weatherIdx !== 3) {
        targetCtx.strokeStyle = 'rgba(30, 41, 59, 0.6)';
        targetCtx.lineWidth = 1.6;
        for (let b = 0; b < 4; b++) {
            const bx = ((frame * 0.65 + b * 165) % (w + 90)) - 45;
            const by = h * (0.13 + (b % 2) * 0.06) + Math.sin(frame * 0.04 + b) * 7;
            const flap = Math.sin(frame * 0.22 + b * 1.4) * 5;
            targetCtx.beginPath();
            targetCtx.moveTo(bx - 7, by + flap);
            targetCtx.quadraticCurveTo(bx - 3, by - 4, bx, by);
            targetCtx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + flap);
            targetCtx.stroke();
        }
    }

    return light;
}

function drawWeatherRain(targetCtx, w, h) {
    if (state.weatherIdx !== 3) return;
    targetCtx.strokeStyle = 'rgba(224, 242, 254, 0.52)';
    targetCtx.lineWidth = 1.3;
    for (let i = 0; i < 48; i++) {
        const rx = ((i * 67 + frame * 2.4) % (w + 30)) - 10;
        const ry = ((i * 53 + frame * 8.5) % h);
        targetCtx.beginPath();
        targetCtx.moveTo(rx, ry);
        targetCtx.lineTo(rx - 3.5, ry + 12);
        targetCtx.stroke();
    }
}

/* --- SWAYING EGYPTIAN PALM TREE (نخل العياط) --- */
function drawPalmTree(targetCtx, x, y, scale, isNight) {
    targetCtx.save();
    targetCtx.translate(x, y);
    targetCtx.scale(scale, scale);
    const wind = Math.sin(frame * 0.032 + x * 0.01) * (state.weatherIdx === 1 ? 7 : 3.5);

    // Curved segmented trunk
    targetCtx.strokeStyle = isNight ? '#451a03' : '#78350f';
    targetCtx.lineWidth = 9;
    targetCtx.lineCap = 'round';
    targetCtx.beginPath();
    targetCtx.moveTo(0, 0);
    targetCtx.quadraticCurveTo(wind * 0.4, -36, wind, -72);
    targetCtx.stroke();

    // Fronds
    targetCtx.translate(wind, -72);
    const frondAngles = [-2.6, -2.0, -1.4, -0.7, -0.15, 0.4];
    frondAngles.forEach((ang, idx) => {
        const sway = Math.sin(frame * 0.045 + idx) * 0.07;
        targetCtx.save();
        targetCtx.rotate(ang + sway);
        targetCtx.fillStyle = isNight ? '#14532d' : (idx % 2 === 0 ? '#15803d' : '#16a34a');
        targetCtx.beginPath();
        targetCtx.moveTo(0, 0);
        targetCtx.quadraticCurveTo(22, -11, 44, 5);
        targetCtx.quadraticCurveTo(22, -1, 0, 3);
        targetCtx.closePath();
        targetCtx.fill();
        targetCtx.restore();
    });
    // Dates cluster
    targetCtx.fillStyle = '#b45309';
    targetCtx.beginPath();
    targetCtx.arc(-4, 4, 4, 0, Math.PI * 2);
    targetCtx.arc(4, 5, 4, 0, Math.PI * 2);
    targetCtx.fill();
    targetCtx.restore();
}

/* --- HIGH-REALISM VECTOR HUMAN RENDERER WITH FULL ANIMATION POSES --- */
function drawHuman(c, x, y, scale, opts = {}) {
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);

    const seed = opts.seed || 0;
    const pose = opts.pose || (opts.walking ? 'walk' : (opts.scared ? 'scared' : 'idle'));
    const t = frame * 0.14 + seed;
    const walk = pose === 'walk' ? Math.sin(t) * 8 : 0;
    const breath = Math.sin(frame * 0.055 + seed) * 1.1;
    const bob = pose === 'walk' ? Math.abs(Math.cos(t)) * 2.6 : breath;
    const tremble = pose === 'scared' ? Math.sin(frame * 0.8) * 1.8 : 0;

    // Resolve Modest Heroine Wardrobe
    let hijabCol = opts.hijabColor || null;
    let topCol = opts.shirtColor || '#2563eb';
    let botCol = opts.pantsColor || '#334155';
    let accentCol = opts.accentColor || 'rgba(255,255,255,0.22)';
    let isKhimar = !!opts.khimar;
    let isWidePants = false;
    let isDress = !!opts.isDress;

    if (opts.isHeroine) {
        const o = getOutfit();
        hijabCol = o.hijab;
        topCol = o.top;
        botCol = o.bottom;
        accentCol = o.accent;
        isKhimar = o.cat === 'khimar';
        isWidePants = o.cat === 'pants';
        isDress = o.cat === 'dress' || o.cat === 'khimar';
    }

    // Soft Directional Ground Shadow
    c.fillStyle = 'rgba(15, 23, 42, 0.22)';
    c.beginPath();
    c.ellipse(opts.shadowOffset ? opts.shadowOffset * 0.25 : 0, 3, pose === 'pray_sujud' ? 22 : 15, 4.5, 0, 0, Math.PI * 2);
    c.fill();

    // --- SPECIAL PRAYER POSES: SUJUD (السجود) & RUKU (الركوع) ---
    if (pose === 'pray_sujud') {
        c.save();
        c.translate(0, -2);
        // Prostrating garment silhouette
        c.fillStyle = topCol;
        c.beginPath();
        c.moveTo(-18, 0);
        c.quadraticCurveTo(-16, -20, -2, -16);
        c.lineTo(14, -5);
        c.lineTo(16, 1);
        c.closePath();
        c.fill();
        // Head bowed to prayer mat
        c.fillStyle = hijabCol || opts.hairColor || '#1c1917';
        c.beginPath();
        c.arc(14, -6, 7.5, 0, Math.PI * 2);
        c.fill();
        if (isKhimar && hijabCol) {
            c.fillStyle = hijabCol;
            c.beginPath();
            c.moveTo(14, -12);
            c.quadraticCurveTo(0, -18, -10, -4);
            c.lineTo(10, -1);
            c.closePath();
            c.fill();
        }
        c.restore();
        drawNameTag(c, opts.name, 0, 8);
        c.restore();
        return;
    }

    if (pose === 'pray_ruku') {
        c.save();
        c.translate(0, -bob * 0.4);
        // Legs standing straight
        c.fillStyle = botCol;
        c.fillRect(-11, -24, 5, 24);
        c.fillRect(-4, -24, 5, 24);
        // Torso bowed horizontally
        c.fillStyle = topCol;
        c.beginPath();
        c.roundRect(-12, -32, 26, 13, 6);
        c.fill();
        // Hands on knees
        c.strokeStyle = topCol;
        c.lineWidth = 4;
        c.beginPath();
        c.moveTo(8, -24);
        c.lineTo(-2, -14);
        c.stroke();
        // Head bowed forward
        c.fillStyle = '#f3c6a0';
        c.beginPath();
        c.arc(18, -25, 8, 0, Math.PI * 2);
        c.fill();
        if (hijabCol) {
            c.fillStyle = hijabCol;
            c.beginPath();
            c.arc(17, -26, 9.2, 0, Math.PI * 2);
            c.fill();
        } else {
            c.fillStyle = opts.hairColor || '#1c1917';
            c.beginPath();
            c.arc(18, -28, 7.5, Math.PI, Math.PI * 2);
            c.fill();
        }
        c.restore();
        drawNameTag(c, opts.name, 0, 8);
        c.restore();
        return;
    }

    c.translate(tremble, -bob);

    // --- LEGS / WIDE PANTS / SEATED ---
    const isSeated = pose === 'sit' || pose === 'study' || pose === 'laptop';
    if (isSeated) {
        c.fillStyle = botCol;
        c.beginPath();
        c.roundRect(-11, -18, 22, 10, 4);
        c.fill();
        c.fillRect(-9, -11, 5, 11);
        c.fillRect(4, -11, 5, 11);
    } else if (isWidePants) {
        c.fillStyle = botCol;
        c.beginPath();
        c.moveTo(-9.5, -20); c.lineTo(-1.5, -20); c.lineTo(-0.5 + walk * 0.55, 1); c.lineTo(-11.5 + walk * 0.55, 1);
        c.closePath(); c.fill();
        c.beginPath();
        c.moveTo(1.5, -20); c.lineTo(9.5, -20); c.lineTo(11.5 - walk * 0.55, 1); c.lineTo(0.5 - walk * 0.55, 1);
        c.closePath(); c.fill();
        // Subtle fold shadow
        c.strokeStyle = 'rgba(0,0,0,0.12)';
        c.lineWidth = 1;
        c.beginPath();
        c.moveTo(-5.5, -18); c.lineTo(-6 + walk * 0.5, 0);
        c.moveTo(5.5, -18); c.lineTo(6 - walk * 0.5, 0);
        c.stroke();
    } else if (!isDress && !opts.isGalabeya) {
        c.strokeStyle = botCol;
        c.lineWidth = 5.2;
        c.lineCap = 'round';
        c.beginPath();
        c.moveTo(-4.5, -18); c.lineTo(-5 + walk, 0);
        c.moveTo(4.5, -18);  c.lineTo(5 - walk, 0);
        c.stroke();
        // Shoes
        c.fillStyle = '#1e293b';
        c.beginPath();
        c.ellipse(-5 + walk, 1.5, 4, 2, 0, 0, Math.PI * 2);
        c.ellipse(5 - walk, 1.5, 4, 2, 0, 0, Math.PI * 2);
        c.fill();
    }

    // --- TORSO / MODEST DRESS / LONG TUNIC / GALABEYA ---
    c.fillStyle = topCol;
    c.beginPath();
    if (isDress || opts.isGalabeya) {
        const sway = pose === 'walk' ? Math.sin(t) * 2.5 : 0;
        const hemY = isSeated ? -4 : -1;
        c.moveTo(-10, -41);
        c.lineTo(10, -41);
        c.lineTo(15 + sway, hemY);
        c.lineTo(-15 + sway, hemY);
        c.closePath();
    } else if (isWidePants) {
        c.roundRect(-11.5, -41, 23, 27, 6);
    } else {
        c.roundRect(-10.5, -41, 21, 24, 6);
    }
    c.fill();

    // Subtle fabric shading & accent waist/hem trim
    const shadeGrad = c.createLinearGradient(-12, -41, 12, -41);
    shadeGrad.addColorStop(0, 'rgba(0,0,0,0.14)');
    shadeGrad.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    shadeGrad.addColorStop(1, 'rgba(0,0,0,0.16)');
    c.fillStyle = shadeGrad;
    c.fill();

    if (opts.isHeroine) {
        c.fillStyle = accentCol;
        if (isWidePants) {
            c.fillRect(-10, -24, 20, 2.2); // Modest tunic belt trim
        } else if (isDress && !isKhimar) {
            c.fillRect(-13, -7, 26, 2.2);  // Dress hem border
        }
    }

    // Academic White Coat (TA / Doctor)
    if (opts.whiteCoat) {
        c.fillStyle = '#ffffff';
        c.beginPath();
        c.roundRect(-12.5, -41, 25, 30, 5);
        c.fill();
        c.strokeStyle = '#cbd5e1';
        c.lineWidth = 1;
        c.stroke();
        // Inner outfit peek & lapels
        c.fillStyle = topCol;
        c.fillRect(-3.2, -41, 6.4, 26);
        c.fillStyle = '#e2e8f0';
        c.beginPath();
        c.moveTo(-3.2, -41); c.lineTo(-8, -32); c.lineTo(-3.2, -30); c.fill();
        c.beginPath();
        c.moveTo(3.2, -41); c.lineTo(8, -32); c.lineTo(3.2, -30); c.fill();
        // Faculty ID Badge
        c.fillStyle = '#0284c7';
        c.fillRect(5, -34, 4, 5);
    }

    // --- ANIMATED ARMS BY POSE ---
    const armCol = opts.whiteCoat ? '#f8fafc' : topCol;
    c.strokeStyle = armCol;
    c.lineWidth = 4.6;
    c.lineCap = 'round';
    c.beginPath();
    if (pose === 'pray_qiyam') {
        // Hands folded serenely over chest
        c.moveTo(-10, -37); c.lineTo(-5, -28); c.lineTo(2, -29);
        c.moveTo(10, -37);  c.lineTo(5, -28);  c.lineTo(-2, -29);
    } else if (pose === 'scared') {
        // Hands raised in fright
        c.moveTo(-10, -37); c.lineTo(-16, -47);
        c.moveTo(10, -37);  c.lineTo(16, -47);
    } else if (pose === 'cook') {
        const stir = Math.sin(frame * 0.16) * 5;
        c.moveTo(-10, -37); c.lineTo(-14, -25);
        c.moveTo(10, -37);  c.lineTo(15 + stir, -29);
    } else if (pose === 'tidy') {
        const sweep = Math.sin(frame * 0.15) * 7;
        c.moveTo(-10, -37); c.lineTo(-4 + sweep, -23);
        c.moveTo(10, -37);  c.lineTo(6 + sweep, -25);
    } else if (pose === 'laptop') {
        const typeL = Math.sin(frame * 0.45) * 2;
        const typeR = Math.cos(frame * 0.45) * 2;
        c.moveTo(-10, -37); c.lineTo(-7, -25 + typeL);
        c.moveTo(10, -37);  c.lineTo(7, -25 + typeR);
    } else if (pose === 'study') {
        const write = Math.sin(frame * 0.25) * 2.5;
        c.moveTo(-10, -37); c.lineTo(-8, -24);
        c.moveTo(10, -37);  c.lineTo(6 + write, -24);
    } else if (pose === 'paint') {
        const brush = Math.sin(frame * 0.14) * 5;
        c.moveTo(-10, -37); c.lineTo(-15, -27);
        c.moveTo(10, -37);  c.lineTo(17, -36 + brush);
    } else {
        c.moveTo(-10, -37); c.lineTo(-15 - walk * 0.45, -21);
        c.moveTo(10, -37);  c.lineTo(15 + walk * 0.45, -21);
    }
    c.stroke();

    // Props held in hand (Broom / Paintbrush / Spoon)
    if (pose === 'tidy') {
        const sweep = Math.sin(frame * 0.15) * 7;
        c.strokeStyle = '#92400e';
        c.lineWidth = 2.4;
        c.beginPath();
        c.moveTo(5 + sweep, -30);
        c.lineTo(-4 + sweep * 1.4, 2);
        c.stroke();
        c.fillStyle = '#eab308';
        c.beginPath();
        c.moveTo(-11 + sweep * 1.4, 2);
        c.lineTo(3 + sweep * 1.4, 2);
        c.lineTo(0 + sweep * 1.4, -5);
        c.lineTo(-8 + sweep * 1.4, -5);
        c.closePath();
        c.fill();
    } else if (pose === 'paint') {
        const brush = Math.sin(frame * 0.14) * 5;
        c.strokeStyle = '#78350f';
        c.lineWidth = 1.8;
        c.beginPath();
        c.moveTo(17, -36 + brush);
        c.lineTo(24, -40 + brush);
        c.stroke();
        c.fillStyle = '#ec4899';
        c.beginPath();
        c.arc(25, -40.5 + brush, 2, 0, Math.PI * 2);
        c.fill();
    }

    // --- HEAD, NECK & MODEST HIJAB / KHIMAR ---
    c.fillStyle = '#eab892';
    c.fillRect(-2.5, -44, 5, 5);
    c.fillStyle = '#f5cba7';
    c.beginPath();
    c.arc(0, -51, 9.6, 0, Math.PI * 2);
    c.fill();

    if (hijabCol) {
        c.fillStyle = hijabCol;
        c.beginPath();
        c.arc(0, -52, 11.6, Math.PI * 0.80, Math.PI * 2.20);
        if (isKhimar) {
            // Long flowing French Khimar / Malhafa covering shoulders & chest
            c.lineTo(16.5, -18);
            c.quadraticCurveTo(0, -11, -16.5, -18);
        } else {
            c.lineTo(12, -35);
            c.quadraticCurveTo(0, -31, -12, -35);
        }
        c.closePath();
        c.fill();

        // Subtle hijab fold highlight
        c.strokeStyle = 'rgba(255,255,255,0.22)';
        c.lineWidth = 1.1;
        c.beginPath();
        c.arc(0, -52, 10.2, Math.PI * 1.15, Math.PI * 1.85);
        c.stroke();

        // Face opening
        c.fillStyle = '#f5cba7';
        c.beginPath();
        c.ellipse(0, -50.2, 6.7, 7.2, 0, 0, Math.PI * 2);
        c.fill();
    } else {
        c.fillStyle = opts.hairColor || '#1c1917';
        c.beginPath();
        c.arc(0, -54, 9.8, Math.PI * 0.95, Math.PI * 2.05);
        c.fill();
        if (opts.beard) {
            c.fillStyle = opts.beardColor || '#64748b';
            c.beginPath();
            c.arc(0, -47, 6.2, 0.05 * Math.PI, 0.95 * Math.PI);
            c.fill();
        }
    }

    // Glasses (Husband)
    if (opts.glasses) {
        c.strokeStyle = '#0f172a';
        c.lineWidth = 1.2;
        c.strokeRect(-5.6, -53, 4.6, 3.1);
        c.strokeRect(1.0, -53, 4.6, 3.1);
        c.beginPath();
        c.moveTo(-1, -51.5);
        c.lineTo(1, -51.5);
        c.stroke();
    }

    // Blinking Eyes & Expressive Mouth
    const blinking = ((frame + Math.floor(seed * 37)) % 175) < 5;
    c.fillStyle = '#1e293b';
    if (blinking && pose !== 'scared') {
        c.strokeStyle = '#1e293b';
        c.lineWidth = 1.2;
        c.beginPath();
        c.moveTo(-4.2, -51.5); c.lineTo(-1.5, -51.5);
        c.moveTo(1.5, -51.5);  c.lineTo(4.2, -51.5);
        c.stroke();
    } else {
        const er = pose === 'scared' ? 1.6 : 1.2;
        c.beginPath();
        c.arc(-2.8, -51.5, er, 0, Math.PI * 2);
        c.arc(2.8, -51.5, er, 0, Math.PI * 2);
        c.fill();
    }

    // Soft Blush
    c.fillStyle = 'rgba(244, 114, 182, 0.25)';
    c.beginPath();
    c.arc(-4.5, -48.8, 1.8, 0, Math.PI * 2);
    c.arc(4.5, -48.8, 1.8, 0, Math.PI * 2);
    c.fill();

    // Mouth
    c.strokeStyle = '#7c2d12';
    c.lineWidth = 1.25;
    c.beginPath();
    if (pose === 'scared') {
        c.arc(0, -46.8, 2.3, 0, Math.PI * 2);
    } else {
        c.arc(0, -48.5, 2.5, 0.12 * Math.PI, 0.88 * Math.PI);
    }
    c.stroke();

    // Scared Speech Bubble (Clean Arabic text, no emoji)
    if (pose === 'scared') {
        c.fillStyle = '#ffffff';
        c.strokeStyle = '#e11d48';
        c.lineWidth = 1.4;
        c.beginPath();
        c.roundRect(-36, -84, 72, 18, 7);
        c.fill();
        c.stroke();
        c.fillStyle = '#be123c';
        c.font = 'bold 9px Cairo';
        c.textAlign = 'center';
        c.fillText('يا ماما! الحقوني!', 0, -72);
    }

    drawNameTag(c, opts.name, 0, 6);
    c.restore();
}

function drawNameTag(c, name, x, y) {
    if (!name) return;
    c.font = 'bold 10px Cairo';
    c.textAlign = 'center';
    const tw = c.measureText(name).width + 12;
    c.fillStyle = 'rgba(255, 255, 255, 0.92)';
    c.beginPath();
    c.roundRect(x - tw / 2, y, tw, 15, 5);
    c.fill();
    c.strokeStyle = 'rgba(120, 53, 15, 0.2)';
    c.lineWidth = 0.8;
    c.stroke();
    c.fillStyle = '#1c1917';
    c.fillText(name, x, y + 11);
}

/* --- HIGH-REALISM VECTOR ANIMALS (NO EMOJIS) --- */
function drawAnimal(type, x, y, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    const t = frame * 0.08;

    if (type === 'cow') {
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath(); ctx.ellipse(0, 14, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
        // Legs & Hooves
        ctx.fillStyle = '#e2e8f0';
        [-16, -7, 6, 14].forEach(lx => {
            ctx.fillRect(lx, 2, 4.8, 12);
            ctx.fillStyle = '#1e293b'; ctx.fillRect(lx, 12, 4.8, 2.5);
            ctx.fillStyle = '#e2e8f0';
        });
        // Tail
        const swish = Math.sin(t * 1.4) * 5;
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 2.2;
        ctx.beginPath(); ctx.moveTo(-21, -8); ctx.quadraticCurveTo(-28, 0, -25 + swish, 9); ctx.stroke();
        // Body
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.roundRect(-23, -17, 45, 23, 10); ctx.fill();
        // Patches
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.ellipse(-7, -9, 9, 6.5, 0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(9, -4, 6.5, 5, -0.2, 0, Math.PI * 2); ctx.fill();
        // Head, Horns & Snout
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.roundRect(18, -23, 15, 14, 5); ctx.fill();
        ctx.strokeStyle = '#d6d3d1'; ctx.lineWidth = 2.4;
        ctx.beginPath(); ctx.moveTo(21, -22); ctx.lineTo(18, -28); ctx.moveTo(28, -22); ctx.lineTo(31, -28); ctx.stroke();
        ctx.fillStyle = '#fda4af';
        ctx.beginPath(); ctx.roundRect(24, -15, 10, 6.5, 3); ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.beginPath(); ctx.arc(26, -19, 1.3, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'sheep') {
        const graze = Math.sin(t * 0.9) > 0.4 ? 3 : 0;
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath(); ctx.ellipse(0, 11, 16, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#1e293b';
        ctx.fillRect(-10, 2, 3.2, 9); ctx.fillRect(-4, 2, 3.2, 9); ctx.fillRect(5, 2, 3.2, 9);
        ctx.fillStyle = '#f8fafc';
        [[-9, -4], [0, -9], [8, -4], [-4, 2], [5, 2], [0, -2]].forEach(([cx, cy]) => {
            ctx.beginPath(); ctx.arc(cx, cy, 8, 0, Math.PI * 2); ctx.fill();
        });
        ctx.fillStyle = '#334155';
        ctx.beginPath(); ctx.ellipse(14, -4 + graze, 6.5, 5, 0.15, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffffff';
        ctx.beginPath(); ctx.arc(16, -5 + graze, 1.2, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'chicken') {
        const peck = Math.sin(t * 2.2) > 0.65 ? 4 : 0;
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath(); ctx.ellipse(0, 8, 9, 3, 0, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 1.8;
        ctx.beginPath(); ctx.moveTo(-2, 4); ctx.lineTo(-3, 9); ctx.moveTo(2, 4); ctx.lineTo(3, 9); ctx.stroke();
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.ellipse(0, 0, 10, 7.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.ellipse(-2, 1, 6, 4, 0.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#d97706';
        ctx.beginPath(); ctx.arc(8, -6 + peck, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#dc2626';
        ctx.beginPath(); ctx.arc(8, -11.5 + peck, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.moveTo(12, -6 + peck); ctx.lineTo(16, -4.5 + peck); ctx.lineTo(12, -3.5 + peck); ctx.fill();
    } else if (type === 'duck') {
        // Water ripple
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 4, 14 + Math.sin(t) * 2, 4, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 6.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -7.5, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.roundRect(12, -8.5, 6.5, 3, 1.5); ctx.fill();
        ctx.fillStyle = '#0f172a';
        ctx.beginPath(); ctx.arc(10.5, -8.5, 1, 0, Math.PI * 2); ctx.fill();
    } else if (type === 'pigeon') {
        const flap = Math.sin(t * 3.4) * 7;
        ctx.fillStyle = '#cbd5e1';
        ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(-10, -8 + flap); ctx.lineTo(-4, 1); ctx.fill();
        ctx.beginPath(); ctx.moveTo(2, -1); ctx.lineTo(10, -8 + flap); ctx.lineTo(4, 1); ctx.fill();
    } else if (type === 'dog') {
        const wag = Math.sin(t * 3.5) * 6;
        const step = Math.sin(t * 2.2) * 2.5;
        ctx.fillStyle = 'rgba(0,0,0,0.24)';
        ctx.beginPath(); ctx.ellipse(0, 12, 19, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#92400e';
        ctx.fillRect(-13 + step, 2, 4, 10); ctx.fillRect(-6 - step, 2, 4, 10);
        ctx.fillRect(6 + step, 2, 4, 10); ctx.fillRect(11 - step, 2, 4, 10);
        ctx.fillStyle = '#b45309';
        ctx.beginPath(); ctx.roundRect(-17, -9, 32, 13.5, 6.5); ctx.fill();
        // Tail
        ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3.2; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-16, -5); ctx.quadraticCurveTo(-23, -12, -21 + wag * 0.5, -15 + wag); ctx.stroke();
        // Head, Snout & Floppy Ear
        ctx.fillStyle = '#92400e';
        ctx.beginPath(); ctx.arc(16, -11, 7.5, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.roundRect(19, -11, 8.5, 5.5, 2.5); ctx.fill();
        ctx.fillStyle = '#1c1917';
        ctx.beginPath(); ctx.arc(26.5, -9.5, 1.8, 0, Math.PI * 2); ctx.fill(); // Nose
        ctx.beginPath(); ctx.arc(18, -13, 1.3, 0, Math.PI * 2); ctx.fill();   // Eye
        ctx.fillStyle = '#78350f';
        ctx.beginPath(); ctx.ellipse(12, -9, 3, 5.5, 0.25, 0, Math.PI * 2); ctx.fill(); // Ear
    } else if (type === 'cat') {
        const tailSway = Math.sin(t * 2.2) * 4;
        ctx.fillStyle = 'rgba(0,0,0,0.22)';
        ctx.beginPath(); ctx.ellipse(0, 10, 14, 3.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#475569';
        ctx.fillRect(-9, 3, 3.2, 7.5); ctx.fillRect(-4, 3, 3.2, 7.5);
        ctx.fillRect(5, 3, 3.2, 7.5); ctx.fillRect(9, 3, 3.2, 7.5);
        ctx.beginPath(); ctx.roundRect(-12, -6.5, 23, 11.5, 5.5); ctx.fill();
        // Curved Tail
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 2.8; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-11, -2); ctx.quadraticCurveTo(-21, -13, -15 + tailSway, -21); ctx.stroke();
        // Head & Pointed Ears
        ctx.beginPath(); ctx.arc(12, -9, 6.2, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath();
        ctx.moveTo(8, -14); ctx.lineTo(9.5, -20); ctx.lineTo(12, -15);
        ctx.moveTo(12, -15); ctx.lineTo(15, -20); ctx.lineTo(16.5, -14);
        ctx.fill();
        // Glowing Cat Eyes
        ctx.fillStyle = '#fde047';
        ctx.beginPath(); ctx.arc(10.5, -9.5, 1.2, 0, Math.PI * 2); ctx.arc(14.2, -9.5, 1.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
}

/* --- PRAYER CYCLE HELPER (QIYAM -> RUKU -> SUJUD) --- */
function getPrayerPose(timer) {
    const cycle = Math.floor(timer / 45) % 3;
    if (cycle === 2) return 'pray_qiyam';
    if (cycle === 1) return 'pray_ruku';
    return 'pray_sujud';
}

/* =========================================================================
   8. THE 6 FULL INTERACTIVE VECTOR SCENES
   ========================================================================= */
function renderStreetScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;

    // Distant El-Ayyat green horizon & palms
    ctx.fillStyle = isNight ? '#0f3d21' : '#22c55e';
    ctx.fillRect(0, ch * 0.47, cw, ch * 0.20);
    drawPalmTree(ctx, cw * 0.22, ch * 0.64, 0.85, isNight);
    drawPalmTree(ctx, cw * 0.72, ch * 0.64, 0.92, isNight);
    drawPalmTree(ctx, cw * 0.96, ch * 0.64, 0.78, isNight);

    // Neighbor House (Left)
    ctx.fillStyle = isNight ? '#5c2d16' : '#fde68a';
    ctx.fillRect(cw * 0.02, ch * 0.30, cw * 0.16, ch * 0.35);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5;
    ctx.strokeRect(cw * 0.02, ch * 0.30, cw * 0.16, ch * 0.35);
    ctx.fillStyle = isNight ? '#fde047' : '#7dd3fc';
    ctx.fillRect(cw * 0.05, ch * 0.36, cw * 0.04, ch * 0.08);
    ctx.fillRect(cw * 0.11, ch * 0.36, cw * 0.04, ch * 0.08);

    // El-Ayyat Grocery Shop (Right)
    ctx.fillStyle = isNight ? '#451a03' : '#f97316';
    ctx.fillRect(cw * 0.77, ch * 0.41, cw * 0.19, ch * 0.24);
    // Striped Awning
    for (let s = 0; s < 6; s++) {
        ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#ffffff';
        ctx.fillRect(cw * 0.77 + s * (cw * 0.19 / 6), ch * 0.41, cw * 0.19 / 6, 10);
    }
    ctx.fillStyle = isNight ? '#fef08a' : '#fffbeb';
    ctx.fillRect(cw * 0.79, ch * 0.49, cw * 0.15, ch * 0.12);
    ctx.fillStyle = '#9a3412'; ctx.font = 'bold 12px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('بقالة العياط', cw * 0.865, ch * 0.475);

    // Family House (1 to 3 Floors)
    const floors = state.house.floor3 ? 3 : (state.house.floor2 ? 2 : 1);
    const fh = ch * 0.145, hx = cw * 0.27, hw = cw * 0.40, baseY = ch * 0.65;
    for (let f = 0; f < floors; f++) {
        const fy = baseY - (f + 1) * fh;
        ctx.fillStyle = isNight ? '#7c3f18' : '#fffbeb';
        ctx.fillRect(hx, fy, hw, fh);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2;
        ctx.strokeRect(hx, fy, hw, fh);

        // Windows with warm glow at night
        const winCol = isNight ? '#fde047' : '#7dd3fc';
        [0.10, 0.72].forEach(wx => {
            ctx.fillStyle = winCol;
            ctx.fillRect(hx + hw * wx, fy + fh * 0.24, hw * 0.18, fh * 0.46);
            ctx.strokeStyle = '#78350f'; ctx.lineWidth = 1.5;
            ctx.strokeRect(hx + hw * wx, fy + fh * 0.24, hw * 0.18, fh * 0.46);
        });
        // Balcony on upper floors
        if (f > 0) {
            ctx.fillStyle = '#92400e';
            ctx.fillRect(hx + hw * 0.36, fy + fh * 0.56, hw * 0.28, fh * 0.44);
        }
    }
    // Arched Main Door
    ctx.fillStyle = '#78350f';
    ctx.beginPath();
    ctx.roundRect(hx + hw * 0.43, baseY - fh * 0.68, hw * 0.14, fh * 0.68, [12, 12, 0, 0]);
    ctx.fill();

    // Wrought-Iron Fence & Gate Upgrade
    if (state.house.fence) {
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.6;
        ctx.strokeRect(hx - 14, baseY - 16, hw + 28, 22);
        for (let b = hx - 10; b <= hx + hw + 10; b += 12) {
            ctx.beginPath(); ctx.moveTo(b, baseY - 16); ctx.lineTo(b, baseY + 6); ctx.stroke();
        }
    }

    // Streetlamp (Lights up at Night / Maghrib)
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(cw * 0.73, ch * 0.66); ctx.lineTo(cw * 0.73, ch * 0.36); ctx.lineTo(cw * 0.70, ch * 0.36); ctx.stroke();
    if (light.nightAlpha > 0.1) {
        const lampGlow = ctx.createRadialGradient(cw * 0.70, ch * 0.37, 2, cw * 0.70, ch * 0.46, 56);
        lampGlow.addColorStop(0, 'rgba(254, 240, 138, 0.75)');
        lampGlow.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = lampGlow;
        ctx.beginPath(); ctx.arc(cw * 0.70, ch * 0.46, 56, 0, Math.PI * 2); ctx.fill();
    }

    // Sidewalk & Asphalt Road
    ctx.fillStyle = isNight ? '#78716c' : '#d6d3d1';
    ctx.fillRect(0, ch * 0.65, cw, ch * 0.08);
    ctx.fillStyle = isNight ? '#1e293b' : '#475569';
    ctx.fillRect(0, ch * 0.73, cw, ch * 0.27);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.setLineDash([20, 16]);
    ctx.beginPath(); ctx.moveTo(0, ch * 0.87); ctx.lineTo(cw, ch * 0.87); ctx.stroke(); ctx.setLineDash([]);

    // Occasional Passing Car on Street
    const carX = ((frame * 1.4) % (cw + 220)) - 110;
    ctx.fillStyle = '#0ea5e9';
    ctx.beginPath(); ctx.roundRect(carX, ch * 0.84, 58, 20, 6); ctx.fill();
    ctx.fillStyle = '#e0f2fe';
    ctx.fillRect(carX + 12, ch * 0.84 + 3, 28, 8);
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(carX + 13, ch * 0.84 + 20, 5.5, 0, Math.PI * 2); ctx.arc(carX + 45, ch * 0.84 + 20, 5.5, 0, Math.PI * 2); ctx.fill();

    // Characters
    const sibX = ((frame * 0.55) % (cw * 0.58)) + cw * 0.20;
    const isScared = !!(state.strayAnimal && !state.strayAnimal.fleeing);
    drawHuman(ctx, cw * 0.36, ch * 0.72, 0.96, {
        name: state.names.heroine,
        isHeroine: true,
        whiteCoat: hasAcademicCoat(),
        pose: isScared ? 'scared' : 'idle',
        shadowOffset: light.shadowOffset
    });
    drawHuman(ctx, sibX, ch * 0.76, 0.82, {
        name: state.names.siblings,
        shirtColor: '#f59e0b',
        pose: 'walk',
        seed: 2,
        shadowOffset: light.shadowOffset
    });

    if (activeActivity.type === 'rescue' && activeActivity.timer > 0) {
        drawHuman(ctx, cw * 0.44, ch * 0.73, 0.96, {
            name: state.names.husband,
            shirtColor: '#4338ca',
            glasses: true,
            pose: 'walk',
            seed: 4
        });
    }

    if (state.strayAnimal) {
        if (state.strayAnimal.fleeing) state.strayAnimal.x += 0.012;
        drawAnimal(state.strayAnimal.type, cw * state.strayAnimal.x, ch * 0.80, 1.15);
    }

    drawWeatherRain(ctx, cw, ch);
}

function renderHouseInteriorScene() {
    const midY = ch * 0.50;
    const isNight = getLightingState(state.timeMinutes).isNight;

    // 5 Rooms Backgrounds
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(cw * 0.45, 0, cw * 0.55, midY);     // Living & Dining
    ctx.fillStyle = '#ecfdf5'; ctx.fillRect(cw * 0.25, 0, cw * 0.20, midY);     // Worship Corner
    ctx.fillStyle = '#ffedd5'; ctx.fillRect(0, 0, cw * 0.25, midY);             // Egyptian Kitchen
    ctx.fillStyle = '#e0e7ff'; ctx.fillRect(cw * 0.50, midY, cw * 0.50, midY);  // Husband AI Office
    ctx.fillStyle = '#fce7f3'; ctx.fillRect(0, midY, cw * 0.50, midY);          // Study & Art Room

    // Warm Floorboards
    ctx.fillStyle = 'rgba(180, 83, 9, 0.12)';
    ctx.fillRect(0, midY - 14, cw, 14);
    ctx.fillRect(0, ch - 14, cw, 14);

    // Structural Walls
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, midY); ctx.lineTo(cw, midY);
    ctx.moveTo(cw * 0.25, 0); ctx.lineTo(cw * 0.25, midY);
    ctx.moveTo(cw * 0.45, 0); ctx.lineTo(cw * 0.45, midY);
    ctx.moveTo(cw * 0.50, midY); ctx.lineTo(cw * 0.50, ch);
    ctx.stroke();

    // Room Labels (positioned below floating top overlay badges)
    ctx.fillStyle = '#78350f'; ctx.font = 'bold 11px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('الصالة والسفرة وصلاة الجماعة', cw * 0.72, 42);
    ctx.fillText('ركن العبادة (انقري)', cw * 0.35, 42);
    ctx.fillText('المطبخ المصري', cw * 0.125, 42);
    ctx.fillText('ركن البرمجة والذكاء الاصطناعي', cw * 0.75, midY + 18);
    ctx.fillText('غرفة المذاكرة ومرسم البنت', cw * 0.25, midY + 18);

    // AC Unit when upgraded
    if (state.house.acFurniture) {
        ctx.fillStyle = '#f8fafc';
        ctx.beginPath(); ctx.roundRect(cw * 0.82, 26, cw * 0.12, 14, 4); ctx.fill();
        ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1; ctx.stroke();
    }

    // Mini Worship Corner
    ctx.fillStyle = '#0d9488';
    ctx.beginPath(); ctx.roundRect(cw * 0.30, ch * 0.28, cw * 0.10, ch * 0.16, 4); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.stroke();
    const glow = ctx.createRadialGradient(cw * 0.35, ch * 0.16, 2, cw * 0.35, ch * 0.16, 22);
    glow.addColorStop(0, 'rgba(253,224,71,0.55)'); glow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(cw * 0.35, ch * 0.16, 22, 0, Math.PI * 2); ctx.fill();

    // Kitchen Stove + Animated Steam when Cooking
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(cw * 0.03, ch * 0.32, cw * 0.09, ch * 0.14);
    ctx.fillStyle = '#334155';
    ctx.fillRect(cw * 0.045, ch * 0.27, cw * 0.055, ch * 0.05); // Cooking pot
    const act = activeActivity.timer > 0 ? activeActivity.type : null;
    if (act === 'cooking' || state.cookedDish) {
        // Rising steam particles
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.78)'; ctx.lineWidth = 2;
        for (let s = 0; s < 3; s++) {
            const sy = ch * 0.26 - ((frame * 0.5 + s * 10) % 24);
            ctx.beginPath();
            ctx.moveTo(cw * 0.06 + s * 7, sy);
            ctx.quadraticCurveTo(cw * 0.06 + s * 7 + 4, sy - 5, cw * 0.06 + s * 7, sy - 10);
            ctx.stroke();
        }
    }

    // Dining Table in Living Room
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cw * 0.53, ch * 0.35, cw * 0.20, 10);
    ctx.fillRect(cw * 0.55, ch * 0.35, 4, ch * 0.11);
    ctx.fillRect(cw * 0.70, ch * 0.35, 4, ch * 0.11);
    if (state.cookedDish) {
        ctx.fillStyle = '#f97316';
        ctx.beginPath(); ctx.ellipse(cw * 0.63, ch * 0.34, 14, 5, 0, 0, Math.PI * 2); ctx.fill();
    }

    // Living Room Activities (Congregational Prayer, Eating, Tidying, Visitors)
    if (act === 'praying_cong') {
        const pPose = getPrayerPose(activeActivity.timer);
        ctx.fillStyle = '#059669';
        ctx.beginPath(); ctx.roundRect(cw * 0.54, ch * 0.22, cw * 0.36, ch * 0.24, 6); ctx.fill();
        ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 1.5; ctx.stroke();
        drawHuman(ctx, cw * 0.72, ch * 0.32, 0.72, { name: state.names.father, isGalabeya: true, shirtColor: '#f8fafc', beard: true, pose: pPose });
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.68, { isHeroine: true, pose: pPose });
        drawHuman(ctx, cw * 0.72, ch * 0.44, 0.68, { shirtColor: '#4338ca', glasses: true, pose: pPose });
        drawHuman(ctx, cw * 0.82, ch * 0.44, 0.66, { hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: pPose });
    } else if (act === 'eating') {
        drawHuman(ctx, cw * 0.57, ch * 0.44, 0.74, { name: state.names.husband, shirtColor: '#4338ca', glasses: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.68, ch * 0.44, 0.74, { name: state.names.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.80, ch * 0.44, 0.76, { name: state.names.heroine, isHeroine: true, pose: 'idle' });
    } else if (act === 'tidying') {
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.75, { name: state.names.heroine, isHeroine: true, pose: 'tidy' });
        drawHuman(ctx, cw * 0.76, ch * 0.44, 0.75, { name: state.names.mother, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'tidy', seed: 3 });
        // Sparkle particles
        ctx.fillStyle = '#facc15';
        const sp = Math.sin(frame * 0.2) * 3;
        ctx.beginPath(); ctx.arc(cw * 0.69, ch * 0.34 + sp, 2.5, 0, Math.PI * 2); ctx.fill();
    } else {
        drawHuman(ctx, cw * 0.80, ch * 0.44, 0.75, { name: state.names.father, isGalabeya: true, shirtColor: '#d97706', beard: true });
        if (state.visitors.sister) {
            drawHuman(ctx, cw * 0.54, ch * 0.44, 0.72, { name: state.names.sister, hijabColor: '#7e22ce', khimar: true, isDress: true, shirtColor: '#a855f7' });
            // Sister's 2 Kids!
            drawHuman(ctx, cw * 0.61, ch * 0.45, 0.48, { shirtColor: '#0ea5e9', pose: 'walk', seed: 5 });
            drawHuman(ctx, cw * 0.66, ch * 0.45, 0.46, { shirtColor: '#ec4899', isDress: true, seed: 7 });
        }
        if (state.visitors.brother) {
            drawHuman(ctx, cw * 0.90, ch * 0.44, 0.74, { name: state.names.brother, shirtColor: '#0284c7', pose: 'sit' });
        }
    }

    // Kitchen Characters
    if (act === 'cooking') {
        drawHuman(ctx, cw * 0.11, ch * 0.44, 0.74, { name: state.names.heroine, isHeroine: true, pose: 'cook' });
        drawHuman(ctx, cw * 0.19, ch * 0.44, 0.73, { name: state.names.mother, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'cook', seed: 2 });
    } else if (act !== 'tidying' && act !== 'praying_cong') {
        drawHuman(ctx, cw * 0.16, ch * 0.44, 0.74, { name: state.names.mother, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'cook' });
    }

    // Husband AI Office & Animated Scrolling Code Monitors
    ctx.fillStyle = '#475569';
    ctx.fillRect(cw * 0.62, ch * 0.78, cw * 0.26, 9);
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(cw * 0.65, ch * 0.63, cw * 0.09, ch * 0.14);
    if (state.house.aiOffice) ctx.fillRect(cw * 0.76, ch * 0.63, cw * 0.09, ch * 0.14);
    // Animated Glowing Code Lines
    ctx.fillStyle = '#22c55e';
    for (let ln = 0; ln < 4; ln++) {
        const lw = cw * (0.03 + ((ln * 17 + Math.floor(frame / 12)) % 5) * 0.01);
        ctx.fillRect(cw * 0.66, ch * 0.65 + ln * 7, lw, 2);
        if (state.house.aiOffice) {
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(cw * 0.77, ch * 0.65 + ln * 7, lw, 2);
            ctx.fillStyle = '#22c55e';
        }
    }
    if (act !== 'eating' && act !== 'praying_cong') {
        drawHuman(ctx, cw * 0.59, ch * 0.90, 0.78, { name: state.names.husband, shirtColor: '#4338ca', glasses: true, pose: 'laptop' });
    }
    if (act === 'working_husband') {
        drawHuman(ctx, cw * 0.73, ch * 0.90, 0.78, { name: state.names.heroine, isHeroine: true, pose: 'laptop' });
    }

    // Kids Room: Daughter's Easel + Study Desk
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cw * 0.07, ch * 0.90); ctx.lineTo(cw * 0.105, ch * 0.65); ctx.lineTo(cw * 0.14, ch * 0.90);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cw * 0.065, ch * 0.67, cw * 0.08, ch * 0.14);
    // Colorful painted landscape on daughter's canvas
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(cw * 0.07, ch * 0.68, cw * 0.07, ch * 0.06);
    ctx.fillStyle = state.house.artStudio ? '#22c55e' : '#86efac'; ctx.fillRect(cw * 0.07, ch * 0.74, cw * 0.07, ch * 0.06);
    ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(cw * 0.12, ch * 0.70, 4, 0, Math.PI * 2); ctx.fill();

    // Study Desk
    ctx.fillStyle = '#92400e';
    ctx.fillRect(cw * 0.36, ch * 0.79, cw * 0.11, 8);
    ctx.fillStyle = '#f8fafc';
    ctx.fillRect(cw * 0.38, ch * 0.76, 16, 4); // Open book

    drawHuman(ctx, cw * 0.18, ch * 0.90, 0.68, { name: state.names.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', pose: 'paint' });
    drawHuman(ctx, cw * 0.30, ch * 0.90, 0.68, { name: state.names.son, shirtColor: '#16a34a', pose: 'study', seed: 5 });
    if (act === 'studying') {
        drawHuman(ctx, cw * 0.42, ch * 0.90, 0.76, { name: state.names.heroine, isHeroine: true, pose: 'study' });
    }

    // Subtle warm indoor night lighting tint
    if (isNight) {
        ctx.fillStyle = 'rgba(254, 243, 199, 0.08)';
        ctx.fillRect(0, 0, cw, ch);
    }
}

function renderFarmScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;

    // Lush El-Ayyat Fields
    const grassGrad = ctx.createLinearGradient(0, ch * 0.40, 0, ch);
    grassGrad.addColorStop(0, isNight ? '#14532d' : '#22c55e');
    grassGrad.addColorStop(1, isNight ? '#052e16' : '#4ade80');
    ctx.fillStyle = grassGrad;
    ctx.fillRect(0, ch * 0.40, cw, ch * 0.60);

    // Swaying Date Palms
    drawPalmTree(ctx, cw * 0.24, ch * 0.46, 0.85, isNight);
    drawPalmTree(ctx, cw * 0.66, ch * 0.45, 0.92, isNight);
    drawPalmTree(ctx, cw * 0.89, ch * 0.46, 0.82, isNight);

    // Red-Brick Farm Barn
    ctx.fillStyle = isNight ? '#7f1d1d' : '#b91c1c';
    ctx.fillRect(cw * 0.03, ch * 0.28, cw * 0.17, ch * 0.22);
    ctx.fillStyle = '#450a0a';
    ctx.beginPath(); ctx.moveTo(cw * 0.01, ch * 0.28); ctx.lineTo(cw * 0.115, ch * 0.18); ctx.lineTo(cw * 0.22, ch * 0.28); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cw * 0.085, ch * 0.37, cw * 0.06, ch * 0.13);

    // Iconic Egyptian Pigeon Tower (برج الحمام العياطي)
    if (state.animals.pigeons) {
        ctx.fillStyle = isNight ? '#78716c' : '#d6d3d1';
        ctx.beginPath();
        ctx.moveTo(cw * 0.26, ch * 0.50); ctx.lineTo(cw * 0.28, ch * 0.22);
        ctx.lineTo(cw * 0.34, ch * 0.22); ctx.lineTo(cw * 0.36, ch * 0.50);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#44403c';
        for (let h = 0; h < 3; h++) {
            ctx.beginPath(); ctx.arc(cw * 0.31, ch * (0.28 + h * 0.06), 3.5, 0, Math.PI * 2); ctx.fill();
        }
        drawAnimal('pigeon', cw * 0.31 + Math.sin(frame * 0.04) * 38, ch * 0.17, 0.95);
        drawAnimal('pigeon', cw * 0.31 + Math.cos(frame * 0.035) * 44, ch * 0.13, 0.85);
    }

    // Duck Pond
    if (state.animals.ducks) {
        ctx.fillStyle = isNight ? '#0369a1' : '#38bdf8';
        ctx.beginPath(); ctx.ellipse(cw * 0.15, ch * 0.79, cw * 0.105, ch * 0.085, 0, 0, Math.PI * 2); ctx.fill();
        drawAnimal('duck', cw * 0.14 + Math.sin(frame * 0.03) * 14, ch * 0.78, 1.0);
        drawAnimal('duck', cw * 0.18 - Math.sin(frame * 0.025) * 10, ch * 0.81, 0.82);
    }

    if (state.animals.cows) drawAnimal('cow', cw * 0.11, ch * 0.60, 1.02);
    if (state.animals.sheep) drawAnimal('sheep', cw * 0.28, ch * 0.64, 0.95);
    if (state.animals.chickens) {
        drawAnimal('chicken', cw * 0.33, ch * 0.82, 0.95);
        drawAnimal('chicken', cw * 0.38, ch * 0.86, 0.82);
    }

    // 6 Interactive Farm Plots with Multi-Stage Vector Crops
    const fx = cw * 0.44, fy = ch * 0.53, fw = cw * 0.52, fh = ch * 0.41;
    const pw = fw / 3 - 8, ph = fh / 2 - 8;
    state.plots.forEach((p, i) => {
        const px = fx + (i % 3) * (fw / 3) + 4;
        const py = fy + Math.floor(i / 3) * (fh / 2) + 4;
        ctx.fillStyle = isNight ? '#451a03' : '#78350f';
        ctx.beginPath(); ctx.roundRect(px, py, pw, ph, 10); ctx.fill();

        // Soil furrows
        ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 2;
        for (let r = 1; r <= 3; r++) {
            ctx.beginPath(); ctx.moveTo(px + 8, py + ph * (r / 4)); ctx.lineTo(px + pw - 8, py + ph * (r / 4)); ctx.stroke();
        }

        if (p.crop) {
            const c = CROPS[p.crop];
            const sway = Math.sin(frame * 0.05 + i) * 2.5;
            for (let k = 0; k < 4; k++) {
                const cx = px + pw * (0.18 + k * 0.21);
                const cy = py + ph * 0.65;
                ctx.strokeStyle = '#15803d'; ctx.lineWidth = 2.5;
                ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + sway, cy - (p.ready ? 18 : 10)); ctx.stroke();
                ctx.fillStyle = p.ready ? c.color : '#4ade80';
                ctx.beginPath(); ctx.arc(cx + sway, cy - (p.ready ? 20 : 11), p.ready ? 6.5 : 4, 0, Math.PI * 2); ctx.fill();
            }
            if (p.ready) {
                ctx.strokeStyle = '#facc15'; ctx.lineWidth = 2.5;
                ctx.strokeRect(px + 1, py + 1, pw - 2, ph - 2);
            }
        }
    });

    // Family tending the farm
    drawHuman(ctx, cw * 0.38, ch * 0.56, 0.86, { name: state.names.heroine, isHeroine: true, pose: 'walk', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.50, ch * 0.49, 0.86, { name: state.names.father, isGalabeya: true, shirtColor: '#d97706', beard: true, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.60, ch * 0.49, 0.68, { name: state.names.son, shirtColor: '#16a34a', seed: 3, shadowOffset: light.shadowOffset });

    drawWeatherRain(ctx, cw, ch);
}

function renderTravelScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const speed = travelState.active ? 5.2 : 1.6;
    const scroll = (frame * speed) % cw;

    // Distant Giza Pyramids Silhouette (Parallax Layer 1)
    ctx.fillStyle = isNight ? 'rgba(30, 41, 59, 0.7)' : 'rgba(217, 119, 6, 0.35)';
    ctx.beginPath();
    ctx.moveTo(cw * 0.62, ch * 0.52); ctx.lineTo(cw * 0.72, ch * 0.33); ctx.lineTo(cw * 0.82, ch * 0.52);
    ctx.moveTo(cw * 0.78, ch * 0.52); ctx.lineTo(cw * 0.85, ch * 0.38); ctx.lineTo(cw * 0.92, ch * 0.52);
    ctx.fill();

    // Mid-ground Countryside -> Cairo Skyline (Parallax Layer 2)
    ctx.fillStyle = isNight ? '#14532d' : '#16a34a';
    ctx.fillRect(0, ch * 0.52, cw, ch * 0.16);
    for (let i = 0; i < 6; i++) {
        const bx = ((i * (cw / 5) - scroll + cw) % cw);
        if (travelState.progress < 52) {
            drawPalmTree(ctx, bx, ch * 0.60, 0.8, isNight);
        } else {
            ctx.fillStyle = isNight ? '#334155' : '#94a3b8';
            ctx.fillRect(bx, ch * 0.28, 42, ch * 0.32);
            ctx.fillStyle = isNight ? '#fde047' : '#e2e8f0';
            for (let wy = 0; wy < 3; wy++) ctx.fillRect(bx + 8, ch * 0.32 + wy * 20, 24, 9);
        }
    }

    // Highway Asphalt
    ctx.fillStyle = isNight ? '#0f172a' : '#334155';
    ctx.fillRect(0, ch * 0.65, cw, ch * 0.35);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 4; ctx.setLineDash([30, 24]);
    ctx.lineDashOffset = frame * speed;
    ctx.beginPath(); ctx.moveTo(0, ch * 0.82); ctx.lineTo(cw, ch * 0.82); ctx.stroke(); ctx.setLineDash([]);

    // Opposing Passing Car
    const oppX = cw - ((frame * (speed * 1.4)) % (cw + 160));
    ctx.fillStyle = '#ef4444';
    ctx.beginPath(); ctx.roundRect(oppX, ch * 0.68, 64, 22, 6); ctx.fill();
    ctx.fillStyle = '#cbd5e1'; ctx.fillRect(oppX + 12, ch * 0.68 + 3, 34, 8);

    // Egyptian Microbus (العياط - جامعة القاهرة)
    const busX = cw * 0.40, busY = ch * 0.72 + Math.sin(frame * 0.45) * 1.5;
    if (isNight) {
        // Headlight Beam
        const beam = ctx.createLinearGradient(busX + 132, busY + 26, busX + 240, busY + 34);
        beam.addColorStop(0, 'rgba(254, 240, 138, 0.55)');
        beam.addColorStop(1, 'rgba(254, 240, 138, 0)');
        ctx.fillStyle = beam;
        ctx.beginPath();
        ctx.moveTo(busX + 132, busY + 24); ctx.lineTo(busX + 240, busY + 10); ctx.lineTo(busX + 240, busY + 52); ctx.lineTo(busX + 132, busY + 36);
        ctx.fill();
    }
    ctx.fillStyle = '#f8fafc';
    ctx.beginPath(); ctx.roundRect(busX, busY, 134, 50, 12); ctx.fill();
    ctx.fillStyle = '#0284c7';
    ctx.fillRect(busX, busY + 27, 134, 11);
    ctx.fillStyle = '#7dd3fc';
    ctx.fillRect(busX + 12, busY + 8, 26, 15);
    ctx.fillRect(busX + 46, busY + 8, 26, 15);
    ctx.fillRect(busX + 80, busY + 8, 38, 15);
    // Heroine's hijab visible inside window
    ctx.fillStyle = getOutfit().hijab;
    ctx.beginPath(); ctx.arc(busX + 59, busY + 18, 6, 0, Math.PI * 2); ctx.fill();
    // Wheels
    ctx.fillStyle = '#0f172a';
    ctx.beginPath(); ctx.arc(busX + 28, busY + 50, 11, 0, Math.PI * 2); ctx.arc(busX + 104, busY + 50, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#94a3b8';
    ctx.beginPath(); ctx.arc(busX + 28, busY + 50, 5, 0, Math.PI * 2); ctx.arc(busX + 104, busY + 50, 5, 0, Math.PI * 2); ctx.fill();

    if (travelState.active) {
        travelState.progress += 0.8;
        ctx.fillStyle = 'rgba(15, 23, 42, 0.65)';
        ctx.beginPath(); ctx.roundRect(cw * 0.25, ch * 0.12, cw * 0.50, 18, 9); ctx.fill();
        ctx.fillStyle = '#22c55e';
        ctx.beginPath(); ctx.roundRect(cw * 0.25, ch * 0.12, (cw * 0.50) * (travelState.progress / 100), 18, 9); ctx.fill();
        if (travelState.progress >= 100) {
            travelState.active = false;
            state.uniSubView = 'campus';
            switchScene('uni');
            showToast('وصلتِ بالسلامة إلى جامعة القاهرة! 🎓');
        }
    }
    drawWeatherRain(ctx, cw, ch);
}

function renderUniScene() {
    if (state.uniSubView === 'hall') {
        renderHallSubScene();
        return;
    }
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;

    // Campus Courtyard
    ctx.fillStyle = isNight ? '#44403c' : '#e7e5e4';
    ctx.fillRect(0, ch * 0.58, cw, ch * 0.42);
    ctx.fillStyle = isNight ? '#14532d' : '#22c55e';
    ctx.fillRect(0, ch * 0.58, cw * 0.18, ch * 0.14);
    drawPalmTree(ctx, cw * 0.08, ch * 0.64, 0.9, isNight);

    // Iconic Cairo University Dome (القبة)
    ctx.fillStyle = isNight ? '#78716c' : '#fef3c7';
    ctx.fillRect(cw * 0.16, ch * 0.34, cw * 0.52, ch * 0.26);
    ctx.fillStyle = isNight ? '#115e59' : '#0f766e';
    ctx.beginPath(); ctx.arc(cw * 0.42, ch * 0.34, cw * 0.115, Math.PI, Math.PI * 2); ctx.fill();
    // Dome Finial
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cw * 0.42, ch * 0.34 - cw * 0.115); ctx.lineTo(cw * 0.42, ch * 0.34 - cw * 0.115 - 14); ctx.stroke();
    // Classical Columns
    ctx.fillStyle = isNight ? '#a8a29e' : '#d6d3d1';
    for (let i = 0; i < 6; i++) {
        ctx.fillRect(cw * (0.21 + i * 0.082), ch * 0.38, 10, ch * 0.22);
    }

    // Lecture Print Shop (مكتبة المحاضرات)
    ctx.fillStyle = isNight ? '#451a03' : '#92400e';
    ctx.fillRect(cw * 0.72, ch * 0.36, cw * 0.25, ch * 0.24);
    ctx.fillStyle = isNight ? '#fde047' : '#fffbeb';
    ctx.fillRect(cw * 0.75, ch * 0.46, cw * 0.19, ch * 0.11);
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 12px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('مكتبة المحاضرات', cw * 0.845, ch * 0.43);

    // Heroine & Friend Sara
    drawHuman(ctx, cw * 0.44, ch * 0.82, 0.94, {
        name: state.names.heroine,
        isHeroine: true,
        whiteCoat: hasAcademicCoat(),
        pose: 'walk',
        shadowOffset: light.shadowOffset
    });
    drawHuman(ctx, cw * 0.63, ch * 0.80, 0.88, {
        name: 'سارة',
        hijabColor: '#f3e8ff',
        isDress: true,
        shirtColor: '#7e22ce',
        shadowOffset: light.shadowOffset
    });
    drawWeatherRain(ctx, cw, ch);
}

function renderHallSubScene() {
    ctx.fillStyle = '#f1f5f9';
    ctx.fillRect(0, 0, cw, ch);
    // Acoustic Wall Panels
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(0, 0, cw, ch * 0.56);

    // Whiteboard / Screen
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(cw * 0.18, ch * 0.08, cw * 0.64, ch * 0.28);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 4;
    ctx.strokeRect(cw * 0.18, ch * 0.08, cw * 0.64, ch * 0.28);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 14px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('مدرج جامعة القاهرة — المحاضرة اليومية والبحث العلمي', cw * 0.50, ch * 0.21);
    ctx.fillStyle = '#0284c7'; ctx.font = 'bold 11px Cairo';
    ctx.fillText(hasAcademicCoat() ? `محاضرة ${getCareerRank().short} ${state.names.heroine}` : 'مادة البحث العلمي والتطبيقات الحديثة', cw * 0.50, ch * 0.29);

    // Wooden Podium
    ctx.fillStyle = '#78350f';
    ctx.fillRect(cw * 0.45, ch * 0.43, cw * 0.10, ch * 0.15);

    if (state.stage === 'doctor') {
        drawHuman(ctx, cw * 0.50, ch * 0.46, 0.92, { name: 'د. ' + state.names.heroine, isHeroine: true, whiteCoat: true });
        drawHuman(ctx, cw * 0.34, ch * 0.82, 0.84, { name: 'طالبة', hijabColor: '#e0f2fe', isDress: true, shirtColor: '#0284c7', pose: 'study' });
        drawHuman(ctx, cw * 0.64, ch * 0.82, 0.84, { name: 'نورهان', hijabColor: '#fce7f3', khimar: true, isDress: true, shirtColor: '#be185d', pose: 'study' });
    } else {
        drawHuman(ctx, cw * 0.50, ch * 0.46, 0.90, { name: 'أستاذ المادة', shirtColor: '#1e293b', beard: true });
        drawHuman(ctx, cw * 0.34, ch * 0.82, 0.86, { name: state.names.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'study' });
        drawHuman(ctx, cw * 0.64, ch * 0.82, 0.84, { name: 'نورهان', hijabColor: '#fce7f3', khimar: true, isDress: true, shirtColor: '#be185d', pose: 'study' });
    }

    // Tiered Lecture Desks
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cw * 0.14, ch * 0.72, cw * 0.72, 12);
    ctx.fillRect(cw * 0.08, ch * 0.86, cw * 0.84, 12);
}

function renderWorshipCornerScene() {
    // Tranquil Sanctuary Room
    const wallGrad = ctx.createLinearGradient(0, 0, 0, ch);
    wallGrad.addColorStop(0, '#134e4a');
    wallGrad.addColorStop(0.62, '#115e59');
    wallGrad.addColorStop(0.62, '#78350f');
    wallGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = wallGrad;
    ctx.fillRect(0, 0, cw, ch);

    // Arched Islamic Window revealing live Sky!
    ctx.save();
    ctx.beginPath();
    ctx.arc(cw * 0.50, ch * 0.28, cw * 0.13, Math.PI, 0);
    ctx.lineTo(cw * 0.63, ch * 0.54);
    ctx.lineTo(cw * 0.37, ch * 0.54);
    ctx.closePath();
    ctx.clip();
    drawDynamicSky(ctx, cw, ch * 0.9, state.timeMinutes);
    ctx.restore();

    // Golden Arch Frame
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cw * 0.50, ch * 0.28, cw * 0.13, Math.PI, 0);
    ctx.lineTo(cw * 0.63, ch * 0.54);
    ctx.lineTo(cw * 0.37, ch * 0.54);
    ctx.closePath();
    ctx.stroke();

    // Hanging Brass Egyptian Lantern (فانوس) with soft warm aura
    const lx = cw * 0.24, ly = ch * 0.28;
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 16); ctx.stroke();
    const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 78);
    lGlow.addColorStop(0, 'rgba(253, 224, 71, 0.55)');
    lGlow.addColorStop(1, 'rgba(253, 224, 71, 0)');
    ctx.fillStyle = lGlow;
    ctx.beginPath(); ctx.arc(lx, ly, 78, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath(); ctx.roundRect(lx - 10, ly - 14, 20, 28, 6); ctx.fill();
    ctx.fillStyle = '#fef08a';
    ctx.fillRect(lx - 6, ly - 8, 12, 16);

    // Ornate Prayer Rug (سجادة الصلاة)
    ctx.fillStyle = '#0d9488';
    ctx.beginPath(); ctx.roundRect(cw * 0.34, ch * 0.66, cw * 0.32, ch * 0.24, 8); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5;
    ctx.strokeRect(cw * 0.36, ch * 0.68, cw * 0.28, ch * 0.20);

    // Wooden Quran Stand (رحل المصحف)
    ctx.strokeStyle = '#d97706'; ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(cw * 0.72, ch * 0.78); ctx.lineTo(cw * 0.78, ch * 0.66);
    ctx.moveTo(cw * 0.78, ch * 0.78); ctx.lineTo(cw * 0.72, ch * 0.66);
    ctx.stroke();
    ctx.fillStyle = '#fef3c7';
    ctx.fillRect(cw * 0.71, ch * 0.62, cw * 0.08, 10);

    // Heroine Praying (Qiyam -> Ruku -> Sujud) or Seated in Peaceful Dhikr
    const isPraying = activeActivity.type === 'worship' && activeActivity.timer > 0;
    const pose = isPraying ? getPrayerPose(activeActivity.timer) : 'sit';
    drawHuman(ctx, cw * 0.50, ch * 0.78, 1.15, {
        name: state.names.heroine,
        isHeroine: true,
        pose
    });

    // Gentle Floating Light Motes (Baraka)
    ctx.fillStyle = 'rgba(254, 240, 138, 0.5)';
    for (let m = 0; m < 10; m++) {
        const mx = cw * (0.15 + (m * 73 % 70) / 100);
        const my = ch * 0.65 - ((frame * 0.3 + m * 35) % (ch * 0.55));
        ctx.beginPath(); ctx.arc(mx, my, 2, 0, Math.PI * 2); ctx.fill();
    }
}

/* =========================================================================
   9. MAIN 60FPS GAME LOOP & INITIALIZATION
   ========================================================================= */
function gameLoop(ts) {
    frame++;
    if (activeActivity.timer > 0) activeActivity.timer--;

    // Live Clock Progression (1x, 1.5x, 3x, 6x)
    if (!lastClockTick) lastClockTick = ts;
    const dt = Math.min(1.5, (ts - lastClockTick) / 1000);
    if (dt >= 0.4) {
        lastClockTick = ts;
        state.timeMinutes += dt * 4.5 * state.speed;
        if (state.timeMinutes >= 1410) {
            startNewDay(false);
        } else {
            const clk = document.getElementById('hud-clock');
            const ph = document.getElementById('hud-phase-badge');
            if (clk) clk.textContent = formatClock(state.timeMinutes);
            if (ph) ph.textContent = getDayPhaseLabel(state.timeMinutes);
        }
    }

    const isDaytime = state.timeMinutes >= 360 && state.timeMinutes < 1100;
    AudioEngine.ambientChirp(ts, isDaytime, state.activeScene);

    if (state.activeScene === 'street')       renderStreetScene();
    else if (state.activeScene === 'house')   renderHouseInteriorScene();
    else if (state.activeScene === 'farm')    renderFarmScene();
    else if (state.activeScene === 'travel')  renderTravelScene();
    else if (state.activeScene === 'uni')     renderUniScene();
    else if (state.activeScene === 'worship') renderWorshipCornerScene();

    requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('DOMContentLoaded', () => {
    loadState();
    resizeCanvas();
    setGameSpeed(state.speed || 1);
    switchScene(state.activeScene || 'street');
    if (!state.setupDone) openNamesModal();
    requestAnimationFrame(gameLoop);
});
