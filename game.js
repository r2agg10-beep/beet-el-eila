/* =========================================================================
   بيت العيلة ومزرعة العياط — حبيبه مجدي (الإصدار الواقعي 5.0)
   High-Realism 60fps 2D Vector Simulation Engine
   ========================================================================= */

'use strict';

/* =========================================================================
   1. FIXED FAMILY & FRIENDS CAST (PERMANENT — NO RENAMING)
   ========================================================================= */
const FAMILY = {
    heroine: 'حبيبه مجدي',
    heroineShort: 'حبيبه',
    father: 'مجدي شعبان',
    mother: 'ماما حبيبتي (منى)',
    motherShort: 'ماما منى',
    motherInLaw: 'ماما بسمه',
    husband: 'مدحت محمد',
    husbandShort: 'مدحت',
    son: 'عمر',
    daughter: 'سلمى',
    siblings: 'مصطفى وعبد الرحمن',
    brother: 'كريم',
    sister: 'منه',
    sisterKids: 'أحمد وأنس',
    friends: [
        { name: 'روضه', hijab: '#f3e8ff', dress: '#7e22ce', khimar: false },
        { name: 'ساره', hijab: '#e0f2fe', dress: '#0284c7', khimar: false },
        { name: 'حنين', hijab: '#fce7f3', dress: '#be185d', khimar: true  },
        { name: 'نور',  hijab: '#ecfdf5', dress: '#059669', khimar: false }
    ]
};

const AUNTS_AND_UNCLES = [
    { name: 'خالتو سعاد',   gender: 'f', hijab: '#7c2d12', outfit: '#c2410c', greeting: 'إزيك يا حبيبه يا قلب خالتك! جاية أسلم عليكي وعلى منى ومجدي وأشرب معاكم فنجان قهوة.' },
    { name: 'عمو حسن',      gender: 'm', outfit: '#475569', greeting: 'أهلاً يا بنت أخويا يا دكتورة المستقبل! عامل إيه يا مجدي وإزاي المزرعة والعيال؟' },
    { name: 'خالتو نادية',  gender: 'f', hijab: '#1e3a8a', outfit: '#3b82f6', greeting: 'وحشتيني يا حبيبه! جبتلك شوية فطير وجبنة قديمة لمدحت وللولاد عمر وسلمى.' },
    { name: 'عمو إبراهيم',  gender: 'm', outfit: '#78350f', greeting: 'السلام عليكم يا أهل البيت! قولت أعدي أسلم على أخويا مجدي وأطمن على صحته وضغطه.' },
    { name: 'خالتو هدى',    gender: 'f', hijab: '#065f46', outfit: '#10b981', greeting: 'ما شاء الله عليكي يا حبيبه منورة بيت العيلة! فرحانة بنجاحك في جامعة القاهرة أوي.' },
    { name: 'عمو طارق',     gender: 'm', outfit: '#334155', greeting: 'يا أهلاً بالست الدكتورة! مدحت بيقولي إنك أشطر واحدة في المزرعة والجامعة سوا!' }
];

/* =========================================================================
   2. PROCEDURAL WEB AUDIO ENGINE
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

    click()     { this.tone(540, 'sine', 0.06, 0.045); },
    tasbih()    { this.tone(660, 'sine', 0.05, 0.035); },
    sparkle()   { this.tone(920, 'sine', 0.08, 0.045, 0); this.tone(1280, 'sine', 0.12, 0.045, 0.07); },
    coin()      { this.tone(880, 'triangle', 0.09, 0.07, 0); this.tone(1320, 'triangle', 0.15, 0.07, 0.065); },
    prayer()    { this.tone(440, 'sine', 0.32, 0.055, 0); this.tone(554.37, 'sine', 0.35, 0.055, 0.18); this.tone(659.25, 'sine', 0.55, 0.055, 0.38); },
    celebrate() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => this.tone(f, 'triangle', 0.17, 0.065, i * 0.085)); },
    msg()       { this.tone(760, 'sine', 0.07, 0.055, 0); this.tone(1020, 'sine', 0.1, 0.055, 0.07); },
    bark()      { this.tone(190, 'sawtooth', 0.085, 0.055, 0); this.tone(145, 'sawtooth', 0.11, 0.055, 0.11); },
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
            o.connect(g); g.connect(this.ctx.destination);
            o.start(now); o.stop(now + 0.26);
        } catch (e) {}
    },
    ambientChirp(nowMs, isDaytime, scene) {
        if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
        if (!isDaytime || (scene !== 'farm' && scene !== 'street' && scene !== 'outing')) return;
        if (nowMs - this.lastAmbientAt < 6800) return;
        this.lastAmbientAt = nowMs;
        const base = 1850 + Math.random() * 450;
        this.tone(base, 'sine', 0.06, 0.014, 0);
        this.tone(base * 1.18, 'sine', 0.07, 0.014, 0.08);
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

// 15 Modest Outfits (5 Pants+Tunic, 5 Dresses, 5 Khimar+Malhafa)
const WARDROBE = [
    { id: 'p1', cat: 'pants',  name: 'كحلي وبيج أنيق',   hijab: '#dfd0b8', top: '#1e3a8a', bottom: '#d8c3a5', accent: '#93c5fd', desc: 'تونيك كحلي طويل وبنطلون واسع بيج' },
    { id: 'p2', cat: 'pants',  name: 'زيتي وأوف وايت',   hijab: '#f5f2e8', top: '#3f6212', bottom: '#ebe3d5', accent: '#bef264', desc: 'تونيك زيتي هادي وبنطلون أوف وايت' },
    { id: 'p3', cat: 'pants',  name: 'نبيتي ورمادي',     hijab: '#e2e8f0', top: '#881337', bottom: '#475569', accent: '#fda4af', desc: 'تونيك نبيتي أنيق وبنطلون رمادي واسع' },
    { id: 'p4', cat: 'pants',  name: 'كشمير وأبيض',      hijab: '#f8fafc', top: '#be6a7a', bottom: '#e2e8f0', accent: '#fbcfe8', desc: 'تونيك كشمير ناعم وبنطلون فضفاض' },
    { id: 'p5', cat: 'pants',  name: 'أسود وكافيه',      hijab: '#c8a27c', top: '#1c1917', bottom: '#9c734e', accent: '#d6b892', desc: 'تونيك أسود كلاسيكي وبنطلون كافيه' },

    { id: 'd1', cat: 'dress',  name: 'دريس سماوي وأبيض', hijab: '#f8fafc', top: '#0284c7', bottom: '#0284c7', accent: '#bae6fd', desc: 'دريس واسع سماوي بطرحة بيضاء ناعمة' },
    { id: 'd2', cat: 'dress',  name: 'دريس موف هادي',    hijab: '#f3e8ff', top: '#7e22ce', bottom: '#7e22ce', accent: '#d8b4fe', desc: 'دريس موف رقيق بكسرات محتشمة' },
    { id: 'd3', cat: 'dress',  name: 'دريس بيج وبني',    hijab: '#78350f', top: '#d6b892', bottom: '#d6b892', accent: '#92400e', desc: 'دريس بيج دافئ بطرحة بني شيك' },
    { id: 'd4', cat: 'dress',  name: 'دريس أخضر نعناعي', hijab: '#ecfdf5', top: '#059669', bottom: '#059669', accent: '#a7f3d0', desc: 'دريس نعناعي منعش مناسب للجامعة' },
    { id: 'd5', cat: 'dress',  name: 'دريس وردي غامق',   hijab: '#fce7f3', top: '#be185d', bottom: '#be185d', accent: '#f9a8d4', desc: 'دريس وردي غامق بطرحة فاتحة' },

    { id: 'k1', cat: 'khimar', name: 'خمار عنابي وبيج',  hijab: '#7f1d1d', top: '#d6c3a5', bottom: '#d6c3a5', accent: '#fca5a5', desc: 'خمار فرنسي عنابي طويل فوق عباية بيج' },
    { id: 'k2', cat: 'khimar', name: 'خمار كحلي كامل',   hijab: '#172554', top: '#1e3a8a', bottom: '#1e3a8a', accent: '#60a5fa', desc: 'طقم خمار وملحفة كحلي ملكي' },
    { id: 'k3', cat: 'khimar', name: 'خمار زيتي غامق',   hijab: '#1a2e05', top: '#365314', bottom: '#365314', accent: '#a3e635', desc: 'خمار زيتي ساتر وملحفة واسعة' },
    { id: 'k4', cat: 'khimar', name: 'خمار كافيه وبني',  hijab: '#5c3a21', top: '#8c5e3c', bottom: '#8c5e3c', accent: '#e7d5b8', desc: 'خمار كافيه هادئ وملحفة بني' },
    { id: 'k5', cat: 'khimar', name: 'خمار وردي ورمادي', hijab: '#9f1239', top: '#64748b', bottom: '#64748b', accent: '#fda4af', desc: 'خمار وردي غامق مع ملحفة رمادية' }
];

// 15 Authentic El-Ayyat Outing Places (حبيبه مجدي & مدحت محمد)
const AYYAT_OUTINGS = [
    { id: 1,  name: 'كورنيش النيل بالعياط',                            theme: 'nile',   cost: 40,  hap: 16, eng: 12, quote: 'مدحت: الهوا على كورنيش النيل بالعياط معاكي يا حبيبه يرد الروح!' },
    { id: 2,  name: 'كافيه على النيل بالعياط',                         theme: 'cafe',   cost: 120, hap: 18, eng: 15, quote: 'مدحت: أحلى فنجان قهوة على النيل مع حبيبه قلبي ودكتورة المستقبل!' },
    { id: 3,  name: 'شارع الجمهورية الرئيسي',                          theme: 'street', cost: 60,  hap: 13, eng: 8,  quote: 'حبيبه: شارع الجمهورية منور والناس كلها بتسلم علينا يا مدحت!' },
    { id: 4,  name: 'ميدان العياط',                                    theme: 'street', cost: 50,  hap: 12, eng: 8,  quote: 'مدحت: لفة حلوة في ميدان العياط ونجيب حاجة حلوة لعمر وسلمى.' },
    { id: 5,  name: 'كوبري العياط العلوي (تمشية وقت الغروب)',          theme: 'bridge', cost: 20,  hap: 18, eng: 10, quote: 'مدحت: منظر الغروب من فوق كوبري العياط العلوي وأنتِ جنبي لا يُقدر بثمن!' },
    { id: 6,  name: 'حديقة العياط العامة',                             theme: 'park',   cost: 30,  hap: 15, eng: 14, quote: 'حبيبه: الشجر والهدوء في حديقة العياط العامة بيجددوا طاقتي للمذاكرة!' },
    { id: 7,  name: 'مركز شباب العياط',                                theme: 'park',   cost: 25,  hap: 13, eng: 12, quote: 'مدحت: جو رياضي لطيف في مركز شباب العياط، المرة الجاية نجيب عمر وسلمى!' },
    { id: 8,  name: 'مطعم مشويات وكبابجي في العياط',                   theme: 'food',   cost: 240, hap: 20, eng: 28, quote: 'مدحت: النهاردة معزومة على أحلى مشويات وكفتة في العياط، مفيش مطبخ النهاردة!' },
    { id: 9,  name: 'محل عصير قصب وعصائر فريش بشارع السوق',           theme: 'food',   cost: 45,  hap: 14, eng: 18, quote: 'حبيبه: كوباية عصير قصب ساقع فريش من شارع السوق تعدل المزاج!' },
    { id: 10, name: 'محل حلويات شرقية وآيس كريم بالعياط',              theme: 'food',   cost: 110, hap: 17, eng: 16, quote: 'مدحت: بسبوسة وآيس كريم لحبيبه، وعلبة لماما منى وبابا مجدي وماما بسمه!' },
    { id: 11, name: 'سوق العياط لشراء مستلزمات البيت والهدايا',        theme: 'market', cost: 160, hap: 15, eng: 8,  quote: 'حبيبه: جبنا خضار طازة ومستلزمات البيت وهدايا حلوة لمصطفى وعبد الرحمن!' },
    { id: 12, name: 'مكتبة وقرطاسية العياط (أدوات رسم لسلمى وكتب)',    theme: 'market', cost: 130, hap: 18, eng: 10, quote: 'مدحت: جبنا ألوان وكراسات رسم لسلمى وكتب مراجعة لعمر وحبيبه (+6% أكاديمي)!', acadBonus: 6 },
    { id: 13, name: 'محمصة ومقلة تسالي ولب بالعياط',                   theme: 'market', cost: 65,  hap: 14, eng: 12, quote: 'حبيبه: ريحة اللب السوبر والسوداني السخن من المحمصة للسهرة مع العيلة!' },
    { id: 14, name: 'مطعم كشري وفطير مشلتت بالعياط',                   theme: 'food',   cost: 140, hap: 17, eng: 25, quote: 'مدحت: طبق كشري بالدقة وفطير مشلتت بالعسل عشان نرجع مبسوطين!' },
    { id: 15, name: 'تمشية وسط الأراضي الزراعية الخضراء بأطراف العياط', theme: 'fields', cost: 0,   hap: 19, eng: 18, quote: 'حبيبه: وسط الخضرة والنخل بأطراف العياط بحس بالبركة والسكينة معاك يا مدحت!' }
];

const SKINCARE_STEPS = [
    { id: 'cleanser',    name: '1. غسول لطيف',      desc: 'تنظيف عميق ونضارة' },
    { id: 'serum',       name: '2. سيروم مغذي',     desc: 'إشراقة وحيوية للبشرة' },
    { id: 'moisturizer', name: '3. مرطب ليلي',      desc: 'ترطيب ناعم قبل النوم' },
    { id: 'mask',        name: '4. ماسك الاسترخاء', desc: 'هدوء ومزاج رائع لليوم التالي' }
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
    { id: 'aiOffice',    name: 'تجهيز ركن الذكاء الاصطناعي',  cost: 1100, desc: 'شاشات مزدوجة لمدحت محمد (+260 ج.م دخل AI)' },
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
    'لما تبقى الصبح في مدرج جامعة القاهرة وسط 200 طالب وبليل بتسقي البرسيم في العياط 😂🌾🎓',
    'أخويا كريم بيجي يزورنا الساعة 3 بالظبط أول ما المحشي يطلع من الفرن ياكل ويمشي 😂🍗',
    'كل ما أشوف قطة في الشارع أفتكر إن سرعتي في الجري أسرع من الميكروباص 😂🏃‍♀️',
    'لما مدحت المبرمج يحاول يحسب وقت تسوية القهوة المظبوط بخوارزمية ذكاء اصطناعي 😂☕💻',
    'بابا مجدي شعبان بيشرح معادلات رياضيات في الصالة وأنا بذاكر في الأوضة التانية 😂📐',
    'مصطفى وعبد الرحمن راحوا البقالة ورجعوا نسوا أهم حاجة بس جابولي قهوة 😂🛍️☕'
];

const QURAN_STORIES = [
    '﴿وَمَن يَتَّقِ اللَّهَ يَجْعَل لَّهُ مَخْرَجًا ۝ وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ﴾ 📖✨',
    '﴿أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ﴾ — اللهم بارك لنا في بيوتنا وأهلنا 🤲💚',
    'سبحان الله وبحمده، سبحان الله العظيم — أذكار الصباح والمساء حصن المسلم 📿✨',
    '﴿رَبِّ زِدْنِي عِلْمًا﴾ — اللهم وفقنا في دراستنا واجعل علمنا نافعاً 📖🎓',
    'اللهم احفظ والدي مجدي شعبان وأمي منى وبارك في صحتهم وعمرهم 🤲❤️',
    'اللهم صلِّ وسلم وبارك على سيدنا محمد وعلى آله وصحبه أجمعين 🌸📿'
];

const DEFAULT_CHAT_CONTACTS = {
    rawda: {
        name: 'روضه 💕',
        msgs: [{ from: 'them', text: 'يا حبيبه وحشتيني! هتيجي محاضرة بكرة في مدرج جامعة القاهرة؟ 💕' }],
        replies: [
            { text: 'أيوه يا روضه إن شاء الله وهشتري الملازم من المكتبة 📚', reply: 'تمام أنا وساره وحنين ونور هنحجزلك مكان جنبنا في الصف الأول! 🥰' },
            { text: 'جهزت طقم محتشم جديد من الدولاب وهقابلكم عند القبة ✨', reply: 'أكيد هتطلعي قمر كالعادة يا دكتورة حبيبه! 💕' }
        ]
    },
    sara: {
        name: 'ساره 🌸',
        msgs: [{ from: 'them', text: 'حبيبه! شوفتي الكورسات المجانية اللي نزلتها جامعة القاهرة النهاردة؟ 🎓' }],
        replies: [
            { text: 'أيوه يا ساره سجلت فيها عشان الشهادات والخبرة! ✨', reply: 'شاطرة أوي يا حبيبه! دايماً سابقة الكل ما شاء الله 👏' },
            { text: 'ابعتيلي اللينك حالاً يا ساره!', reply: 'بعتهولك أهو، افتحي زر الكورسات المجانية فوق 👆' }
        ]
    },
    haneen: {
        name: 'حنين 🎀',
        msgs: [{ from: 'them', text: 'يا حبيبه عاملة إيه؟ إزاي عمر وسلمى وبابا مجدي؟ ❤️' }],
        replies: [
            { text: 'الحمد لله يا حنين! بابا بيدي مراجعة رياضيات وسلمى بترسم 🎨', reply: 'ربنا يبارك فيهم ويحفظلك بابا أستاذ مجدي يا رب! 🤲❤️' },
            { text: 'الحمد لله، عملت روتين السكين كير وشربت قهوة مظبوط ☕', reply: 'يا سلام على الدلع والروقان! تستاهلي كل خير يا حبيبتي 💕' }
        ]
    },
    nour: {
        name: 'نور ✨',
        msgs: [{ from: 'them', text: 'حبيبه، هنراجع سوا قبل امتحان الميدتيرم في المدرج؟ 📝' }],
        replies: [
            { text: 'أكيد يا نور! معايا الملخصات وبنك الأسئلة وهنراجع مع روضه وساره وحنين 📚', reply: 'أحلى شلة في جامعة القاهرة كلها! ربنا يوفقنا يا رب 🎓✨' },
            { text: 'مدحت ساعدني في تلخيص الجزء الصعب وهبعتهولك 💻', reply: 'تسلم إيدك وإيد أستاذ مدحت! ❤️' }
        ]
    },
    husband: {
        name: 'مدحت محمد ❤️',
        msgs: [{ from: 'them', text: 'عاملة إيه يا حبيبه قلبي؟ نخرج النهاردة فسحة في العياط ولا أعملك فنجان قهوة الأول؟ ☕❤️' }],
        replies: [
            { text: 'تسلملي يا مدحت، عملتلك الأكلة اللي بتحبها في المطبخ 🍲', reply: 'يا سلام! أحلى دكتورة وست بيت في الدنيا كلها يا حبيبه ❤️' },
            { text: 'عايزة أخرج معاك على كورنيش النيل بالعياط النهاردة! 🚗', reply: 'من عيوني يا حبيبه! افتحي زر فسحة العياط واختاري المكان اللي تحبيه ❤️' },
            { text: 'خلي بالك مني بس عشان القطط والكلاب اللي في الشارع 😂', reply: 'ما تقلقيش طول ما مدحت معاكي مفيش كلب ولا قطة يقربوا منك! 🛡️❤️' }
        ]
    },
    motherInLaw: {
        name: 'ماما بسمه 💐',
        msgs: [{ from: 'them', text: 'إزيك يا حبيبه يا بنتي الغالية؟ عاملة إيه وإزاي مدحت وعمر وسلمى؟ 💐❤️' }],
        replies: [
            { text: 'الحمد لله يا ماما بسمه، بنسلم عليكي كلنا ووحشتينا أوي ❤️', reply: 'ربنا يسعدكم ويبارك في بيتكم يا حبيبه، دايماً مشرفانا في العياط وفي الجامعة! 🤲💕' },
            { text: 'مدحت بيسلم عليكي وهنجيبلك حلويات وإحنا خارجين النهاردة 🍰', reply: 'يا حبيبتي كفاية سؤالك عليا، ربنا يوفقك وتبقي أكبر دكتورة يا رب! 💐' }
        ]
    }
};

/* =========================================================================
   4. GAME STATE & AUTO-SAVE PERSISTENCE
   ========================================================================= */
const SAVE_KEY = 'ayyat_habiba_v5';

const DEFAULT_STATE = {
    activeScene: 'street', // street | house | farm | school | travel | uni | worship | outing
    uniSubView: 'campus',  // campus | hall
    activeOutingId: 1,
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

    // Father (مجدي شعبان) Care & Math Teacher State
    fatherBpMedDone: false,
    fatherMealReminderDone: false,
    fatherBackAche: false,
    fatherMassagedToday: false,
    fatherMode: 'home_math', // 'home_math' | 'school' | 'farm'
    visitedSchoolToday: false,

    // Coffee & Skincare
    selectedCoffeeStyle: 'مظبوط',
    coffeeServedToday: false,
    coffeeRequestedToday: false,
    skincareStepsDone: [],
    skincareDoneToday: false,
    skincareBonusNextDay: false,

    // Outing & Daily Activities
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
    visitors: { brother: false, sister: false, relative: null }, // relative: AUNTS_AND_UNCLES item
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
    logs: ['بدأت حكاية حبيبه مجدي في بيت العيلة ومزرعة العياط مع والدها مجدي شعبان وماما منى ومدحت محمد عام 2026!']
};

let state = JSON.parse(JSON.stringify(DEFAULT_STATE));
let activeActivity = { type: null, timer: 0, maxTimer: 260, label: '' };
// types: praying_cong | worship | cooking | eating | tidying | studying | working_husband | rescue | coffee | massage | skincare
let travelState = { active: false, progress: 0 };
let pendingUniOuting = false;
let currentWardrobeTab = 'pants';
let currentChatContact = 'rawda';
let chatHistory = JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS));

function saveState() {
    try {
        localStorage.setItem(SAVE_KEY, JSON.stringify({ state, chatHistory }));
    } catch (e) {}
}

function loadState() {
    try {
        const raw = localStorage.getItem(SAVE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw);
        const savedState = parsed.state || parsed;
        state = Object.assign(JSON.parse(JSON.stringify(DEFAULT_STATE)), savedState);
        state.animals = Object.assign({}, DEFAULT_STATE.animals, savedState.animals || {});
        state.house = Object.assign({}, DEFAULT_STATE.house, savedState.house || {});
        state.prayersDone = Object.assign({}, DEFAULT_STATE.prayersDone, savedState.prayersDone || {});
        state.visitors = Object.assign({}, DEFAULT_STATE.visitors, savedState.visitors || {});
        if (!Array.isArray(state.skincareStepsDone)) state.skincareStepsDone = [];
        if (parsed.chatHistory) {
            chatHistory = Object.assign(JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS)), parsed.chatHistory);
        }
    } catch (e) {}
}

function addLog(msg) {
    const stamp = `[${DAYS_AR[state.dayIndex]} ${state.dayOfMonth} ${MONTHS_AR[state.month]} ${state.year}]`;
    state.logs.unshift(`${stamp} ${msg}`);
    if (state.logs.length > 75) state.logs.pop();
}

function showToast(msg) {
    const el = document.getElementById('canvas-toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.remove('hidden', 'toast-visible');
    void el.offsetWidth;
    el.classList.add('toast-visible');
    clearTimeout(window._toastT);
    window._toastT = setTimeout(() => el.classList.add('hidden'), 3200);
}

function getOutfit() { return WARDROBE.find(o => o.id === state.outfitId) || WARDROBE[0]; }
function hasAcademicCoat() { return state.stage === 'ta' || state.stage === 'doctor'; }
function isUniDay() { return state.dayIndex === 1 || state.dayIndex === 4; } // الأحد والأربعاء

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
   5. TIME ENGINE, 5 SPEED CONTROLS & NON-REPETITIVE DAILY EVENTS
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

    state.timeMinutes = 285; // 04:45 AM (Fajr)
    state.totalDays++;
    state.dayIndex = (state.dayIndex + 1) % 7;
    state.dayOfMonth += 10;
    if (state.dayOfMonth > 30) {
        state.dayOfMonth -= 30;
        state.month++;
        if (state.month >= 12) { state.month = 0; state.year++; }
    }
    state.weatherIdx = (state.weatherIdx + 1 + Math.floor(Math.random() * (WEATHERS.length - 1))) % WEATHERS.length;

    // Reset daily flags
    state.prayersDone = { fajr: false, dhuhr: false, asr: false, maghrib: false, isha: false };
    state.duhaDone = false;
    state.qiyamDone = false;
    state.fatherBpMedDone = false;
    state.fatherMealReminderDone = false;
    state.fatherMassagedToday = false;
    state.fatherBackAche = Math.random() < 0.38;
    state.fatherMode = (state.dayIndex === 6) ? 'farm' : (state.totalDays % 2 === 0 ? 'school' : 'home_math');
    state.visitedSchoolToday = false;
    state.coffeeServedToday = false;
    state.coffeeRequestedToday = false;
    state.skincareStepsDone = [];
    state.skincareDoneToday = false;
    state.outingDoneToday = false;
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
    state.visitors = { brother: false, sister: false, relative: null };

    // Apply Skincare morning bonus!
    const energyGain = state.skincareBonusNextDay ? 65 : 45;
    if (state.skincareBonusNextDay) {
        state.happiness = Math.min(100, state.happiness + 6);
        state.skincareBonusNextDay = false;
    }
    state.energy = Math.min(100, state.energy + energyGain);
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
    // Friday: Older sister منه + husband + 2 kids (أحمد وأنس) weekly visit!
    if (state.dayIndex === 6) {
        state.visitors.sister = true;
        openEventModal(
            'زيارة الجمعة الأسبوعية',
            'أختكِ منه وجوزها وأحمد وأنس منورين البيت!',
            'النهاردة الجمعة، وأختكِ الكبيرة منه جت تزوركم ومعاها جوزها وولادها الاتنين أحمد وأنس بيلعبوا في الصالة!',
            [
                {
                    text: 'ضيافة فطير مشلتت وشاي وقهوة (-80 ج.م، +12 سعادة)',
                    action: () => {
                        state.money = Math.max(0, state.money - 80);
                        state.happiness = Math.min(100, state.happiness + 12);
                        state.baraka = Math.min(100, state.baraka + 5);
                        AudioEngine.celebrate();
                        closeModal('event-modal');
                    }
                },
                {
                    text: 'قعدة عائلية دافئة ولعب مع أحمد وأنس (+8 سعادة)',
                    action: () => {
                        state.happiness = Math.min(100, state.happiness + 8);
                        closeModal('event-modal');
                    }
                }
            ]
        );
        return;
    }

    // Twice a week (Monday = 2, Thursday = 5): ONE different aunt or uncle visits!
    if (state.dayIndex === 2 || state.dayIndex === 5) {
        const rel = AUNTS_AND_UNCLES[state.relativeRotationIdx % AUNTS_AND_UNCLES.length];
        state.relativeRotationIdx++;
        state.visitors.relative = rel;
        openEventModal(
            'زيارة عائلية (خالات وأعمام)',
            `${rel.name} في زيارة لبيت العيلة!`,
            `${rel.name}: "${rel.greeting}"`,
            [
                {
                    text: `ضيافة قهوة وحلويات لـ ${rel.name} (-50 ج.م، +10 سعادة، +6 بركة)`,
                    action: () => {
                        state.money = Math.max(0, state.money - 50);
                        state.happiness = Math.min(100, state.happiness + 10);
                        state.baraka = Math.min(100, state.baraka + 6);
                        AudioEngine.celebrate();
                        addLog(`زيارة ${rel.name} لبيت العيلة والضيافة الكريمة.`);
                        closeModal('event-modal');
                    }
                },
                {
                    text: 'قعدة دافئة وكوباية شاي بالنعناع (+7 سعادة)',
                    action: () => {
                        state.happiness = Math.min(100, state.happiness + 7);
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
                'زيارة الأخ الكبير كريم',
                'كريم جه ياكل ويمشي!',
                'أخوكِ كريم دخل بيضحك: "شميت ريحة أكل ماما منى من أول شارع العياط! هاكل لقمة سريعة وأمشي على طول!"',
                [{
                    text: 'أحلى صينية غداء لكريم (-90 ج.م، +10 سعادة)',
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
                'العيلة كلها معزومة النهاردة على فرح عند قرايبكِ، والكل مستني يشوف طقم حبيبه المحتشم الجميل!',
                [
                    {
                        text: 'نحضر الفرح ونقدم نقوط (-200 ج.م، +15 سعادة)',
                        action: () => {
                            state.money = Math.max(0, state.money - 200);
                            state.happiness = Math.min(100, state.happiness + 15);
                            AudioEngine.celebrate();
                            closeModal('event-modal');
                            if (Math.random() < 0.65) setTimeout(() => triggerJealousyEvent('wedding'), 320);
                        }
                    },
                    {
                        text: 'نبارك لهم ونرجع نتابع المزرعة (+6 سعادة)',
                        action: () => { state.happiness = Math.min(100, state.happiness + 6); closeModal('event-modal'); }
                    }
                ]
            );
        },
        () => {
            openEventModal(
                'فرح قرايب مدحت 🎉',
                'فرح عند قرايب مدحت محمد وماما بسمه!',
                'فيه فرح كبير عند قرايب جوزكِ مدحت محمد، وماما بسمه فرحانة بيكِ جداً وطالبة تختاري أشيك طقم من الدولاب!',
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
                        action: () => { state.academic = Math.min(100, state.academic + 5); closeModal('event-modal'); }
                    }
                ]
            );
        },
        () => {
            openEventModal(
                'يوم الفسحة في العياط 🚗',
                'مدحت محمد عازمكِ على فسحة النهاردة!',
                'مدحت: "يا حبيبه، إيه رأيك نخرج النهاردة نتمشى في العياط؟ عندك 15 مكان حلو تختاري منهم!"',
                [
                    {
                        text: 'يلا بينا! افتح قائمة 15 مكان في العياط 🚗',
                        action: () => { closeModal('event-modal'); openOutingModal(); }
                    },
                    {
                        text: 'نخليها بعد ما نخلص مشاوير البيت (+5 سعادة)',
                        action: () => { state.happiness = Math.min(100, state.happiness + 5); closeModal('event-modal'); }
                    }
                ]
            );
        },
        () => {
            openEventModal(
                'درس رياضيات في البيت 📐',
                'الأستاذ مجدي شعبان يشرح رياضيات للطلاب!',
                'والدكِ مجدي شعبان النهاردة عامل مراجعة رياضيات لطلابه على السبورة! ما تنسيش تذكريه بدواء الضغط والأكل وتعمليله فنجان قهوة.',
                [{
                    text: 'ربنا يبارك في بابا (+120 ج.م بركة الدرس)',
                    action: () => { state.money += 120; AudioEngine.coin(); closeModal('event-modal'); }
                }]
            );
        },
        () => {
            openEventModal(
                'مفاجأة رسم من سلمى 🎨',
                'سلمى رسمت لوحة لبيت العيلة!',
                'بنتكِ سلمى خلصت مذاكرتها ورسمت لوحة جميلة لبيت العيلة والنخل والمزرعة وقالتلك: "نفسي أطلع رسامة كبيرة يا ماما حبيبه!"',
                [{
                    text: 'أحلى رسامة في الدنيا يا سلمى! (+12 سعادة)',
                    action: () => { state.happiness = Math.min(100, state.happiness + 12); AudioEngine.celebrate(); closeModal('event-modal'); }
                }]
            );
        },
        () => {
            openEventModal(
                'مشروع زراعي مع عمر 🌱',
                'عمر يذاكر ويبتكر في المزرعة',
                'ابنكِ عمر خلص مذاكرته وجابلك خطة ذكية لري الزرع خلت المحاصيل تنضج أسرع!',
                [{
                    text: 'ربنا يبارك فيك يا عمر (نضج كل المحاصيل!)',
                    action: () => {
                        state.happiness = Math.min(100, state.happiness + 9);
                        state.plots.forEach(p => { if (p.crop) p.ready = true; });
                        AudioEngine.celebrate();
                        closeModal('event-modal');
                    }
                }]
            );
        },
        () => { triggerJealousyEvent('daily'); },
        () => {
            openEventModal(
                'فرصة كورس مجاني 🎓',
                'إعلان كورس مجاني جديد من جامعة القاهرة!',
                'نزلت جامعة القاهرة النهاردة فرصة كورس مجاني بشهادة معتمدة! روضه وساره وحنين ونور سجلوا فيه.',
                [{ text: 'فتح الكورسات المجانية الآن', action: () => { closeModal('event-modal'); openCoursesModal(); } }]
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
        ? 'مدحت محمد لاحظ إن الكل في الفرح بيشيد بشياكتكِ المحتشمة ونجاحكِ في جامعة القاهرة فبانت عليه غيرة لطيفة!'
        : 'مدحت محمد اتصل يطمن عليكِ في طريق جامعة القاهرة وقالك بهزار وغيرة لطيفة: "ما تتأخريش عليا يا دكتورة حبيبه!"';
    openEventModal('غيرة لطيفة ❤️', 'غيرة مدحت محمد عليكِ', msg, [
        {
            text: 'أطمنه بكلام حلو وأقوله إنت سندي الأول (+12 سعادة)',
            action: () => { state.happiness = Math.min(100, state.happiness + 12); AudioEngine.celebrate(); closeModal('event-modal'); }
        },
        {
            text: 'أعزمه على فنجان قهوة مظبوط في البيت (+9 سعادة)',
            action: () => { state.happiness = Math.min(100, state.happiness + 9); closeModal('event-modal'); }
        }
    ]);
}

function maybeSpawnStray() {
    const chance = state.house.fence ? 0.08 : 0.30;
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
            'ألف مبروك التخرج من جامعة القاهرة بتفوق وسط فرحة بابا مجدي وماما منى ومدحت وماما بسمه وروضه وساره وحنين ونور! أمامكِ سنة دراسة لتصبحي معيدة.',
            [{ text: 'الحمد لله! نكمل مشوار المعيدة', action: () => closeModal('event-modal') }]);
        addLog(`تخرجت حبيبه مجدي من جامعة القاهرة عام ${state.year}!`);
    } else if (state.stage === 'grad2028' && state.year >= state.stageStartYear + 1 && state.academic >= 85) {
        state.stage = 'ta'; state.stageStartYear = state.year; state.academic = 15; state.money += 1200;
        AudioEngine.celebrate();
        openEventModal('🎓 معيدة بجامعة القاهرة', 'تعيين حبيبه مجدي معيدة بالبالطو الأبيض!',
            'بعد سنة من الدراسة والامتحانات والكورسات، أصبحتِ رسمياً "معيدة" بجامعة القاهرة وارتديتِ البالطو الأبيض الأكاديمي! أمامكِ سنتان للدكتوراه.',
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
    ['street', 'house', 'farm', 'school', 'travel', 'uni', 'worship', 'outing'].forEach(sc => {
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

    // Phone badge
    const badge = document.getElementById('phone-badge');
    if (badge) {
        if (state.unreadMsgs > 0) { badge.textContent = state.unreadMsgs; badge.classList.remove('hidden'); }
        else badge.classList.add('hidden');
    }

    // Father Care Reminder Buttons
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
    if (backBtn) {
        if (state.fatherBackAche && !state.fatherMassagedToday) backBtn.classList.remove('hidden');
        else backBtn.classList.add('hidden');
    }

    const catNames = { pants: 'حجاب وبنطلون فضفاض', dress: 'دريس واسع وطرحة', khimar: 'خمار طويل وملحفة' };
    const coatTag = hasAcademicCoat() ? ' + البالطو الأبيض' : '';
    document.getElementById('canvas-outfit-label').textContent = `👗 ${outfit.name} (${catNames[outfit.cat]})${coatTag}`;

    const activeOuting = AYYAT_OUTINGS.find(o => o.id === state.activeOutingId) || AYYAT_OUTINGS[0];
    const sceneLabels = {
        street:  'الشارع وبيت العيلة — مركز العياط',
        house:   'داخل بيت العيلة — مجدي شعبان، ماما منى، مدحت، عمر وسلمى',
        farm:    'المزرعة الكبيرة — حقول وحيوانات وطيور العياط',
        school:  'مدرسة الأستاذ مجدي شعبان — حصة الرياضيات',
        travel:  'طريق السفر — من العياط إلى جامعة القاهرة',
        uni:     state.uniSubView === 'hall' ? 'مدرج جامعة القاهرة الكبير (200 طالب) — مع روضه وساره وحنين ونور' : 'حرم جامعة القاهرة بالقبة ومكتبة شراء المحاضرات',
        worship: 'ركن العبادة الخاص بحبيبه — الضحى، قيام الليل، والسبحة',
        outing:  `فسحة العياط مع مدحت: ${activeOuting.name}`
    };
    document.getElementById('canvas-scene-label').textContent = sceneLabels[state.activeScene] || '';

    // 5 Obligatory Prayers Bar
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
    } else btnCommute.classList.add('hidden');

    const btnStray = document.getElementById('btn-shoo-stray');
    if (state.strayAnimal && !state.strayAnimal.fleeing) {
        btnStray.classList.remove('hidden');
        btnStray.textContent = `😱 الحقوني! ${state.strayAnimal.type === 'dog' ? 'كلب' : 'قطة'} في الشارع!`;
    } else btnStray.classList.add('hidden');

    // Status Banner
    const banner = document.getElementById('status-banner-text');
    if (state.strayAnimal && !state.strayAnimal.fleeing) {
        banner.innerHTML = `<span class="text-rose-700">😱 فيه ${state.strayAnimal.type === 'dog' ? 'كلب' : 'قطة'} في الشارع! نادي مدحت محمد أو بابا مجدي لإبعاده فوراً!</span>`;
    } else if (state.fatherBackAche && !state.fatherMassagedToday) {
        banner.innerHTML = `<span class="text-rose-700">💆‍♂️ ضهر بابا مجدي شعبان تاعبه شوية النهاردة! خلي ماما منى تدلّك ضهره بحنية.</span>`;
    } else if (!state.fatherBpMedDone && state.timeMinutes >= 480) {
        banner.innerHTML = `<span class="text-teal-800">💊 تذكير مهم: فكّري بابا مجدي شعبان بميعاد دواء الضغط الآن!</span>`;
    } else if (!state.skincareDoneToday && state.timeMinutes >= 1140) {
        banner.innerHTML = `<span class="text-fuchsia-800">🧴 وقت المساء! اعملي روتين السكين كير قبل النوم عشان تصحي بنشاط بكرة!</span>`;
    } else if (isUniDay() && !state.commutedToday && state.timeMinutes < 960) {
        banner.textContent = `🎓 النهاردة ${DAYS_AR[state.dayIndex]}! اختاري طقمكِ من الدولاب وسافري لجامعة القاهرة لروضه وساره وحنين ونور.`;
    } else {
        banner.textContent = `🏡 يوم مبارك في العياط (${WEATHERS[state.weatherIdx].label}) — حافظي على الصلوات ورعاية بابا مجدي!`;
    }

    renderScenePanel();
    saveState();
}

function renderScenePanel() {
    const panel = document.getElementById('scene-panel-content');
    const title = document.getElementById('panel-title');

    if (state.activeScene === 'street') {
        title.textContent = '🏘️ الشارع والعياط — مصطفى وعبد الرحمن، المدرسة، الفسحة، وجامعة القاهرة';
        panel.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-4 gap-2.5">
                <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-sm text-amber-950">🛍️ مصطفى وعبد الرحمن</div>
                    <div class="text-xs text-gray-600 mt-0.5">أخواتك الصغيرين يجيبوا طلبات البيت من بقالة العياط.</div></div>
                    <button onclick="sendSiblingsErrand()" ${state.errandDoneToday ? 'disabled' : ''} class="game-btn bg-amber-600 text-white py-1.5 rounded-xl text-xs font-extrabold">${state.errandDoneToday ? '✅ أحضروا الطلبات اليوم' : 'ابعتيهم البقالة (+10 طاقة)'}</button>
                </div>
                <div class="bg-teal-50 border-2 border-teal-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-sm text-teal-950">🏫 مدرسة أ. مجدي شعبان</div>
                    <div class="text-xs text-gray-600 mt-0.5">زوري والدكِ في المدرسة وهو بيشرح رياضيات لطلابه!</div></div>
                    <button onclick="switchScene('school')" class="game-btn bg-teal-600 text-white py-1.5 rounded-xl text-xs font-extrabold">زيارة بابا في المدرسة 🏫</button>
                </div>
                <div class="bg-rose-50 border-2 border-rose-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-sm text-rose-950">🚗 فسحة مع مدحت محمد</div>
                    <div class="text-xs text-gray-600 mt-0.5">اختاري من 15 مكاناً واقعياً في مركز العياط للخروج سوياً.</div></div>
                    <button onclick="openOutingModal()" class="game-btn bg-rose-600 text-white py-1.5 rounded-xl text-xs font-extrabold">اختاري مكان الفسحة (15) 🚗</button>
                </div>
                <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-sm text-indigo-950">🚌 السفر لجامعة القاهرة</div>
                    <div class="text-xs text-gray-600 mt-0.5">اختاري طقمكِ المحتشم وانطلقي لمدرج الـ 200 طالب.</div></div>
                    <button onclick="prepareOutingForUni()" class="game-btn bg-indigo-600 text-white py-1.5 rounded-xl text-xs font-extrabold">👗 اختاري لبسك وسافري 🚌</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'house') {
        title.textContent = '🏠 داخل بيت العيلة — الحياة اليومية، القهوة، السكين كير، وتطوير الشقة';
        const upgradesHtml = HOUSE_UPGRADES.map(u => {
            const owned = state.house[u.id];
            return `<div class="bg-amber-50/75 border ${owned ? 'border-emerald-400' : 'border-amber-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div><div class="font-extrabold text-xs text-amber-950">${u.name}</div><div class="text-[11px] text-gray-600">${u.desc}</div></div>
                ${owned ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ مكتمل</span>` : `<button onclick="buyHouseUpgrade('${u.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">${u.cost} ج.م</button>`}
            </div>`;
        }).join('');

        panel.innerHTML = `
            <div class="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-1.5 mb-3">
                <button onclick="openCoffeeModal()" class="game-btn bg-amber-800 text-white p-2 rounded-xl text-xs font-extrabold">☕ القهوة<br><span class="font-normal opacity-90">اعملي أو اطلبي</span></button>
                <button onclick="openSkincareModal()" class="game-btn bg-fuchsia-600 text-white p-2 rounded-xl text-xs font-extrabold">🧴 سكين كير<br><span class="font-normal opacity-90">روتين المساء</span></button>
                <button onclick="openKitchenModal()" class="game-btn bg-orange-600 text-white p-2 rounded-xl text-xs font-extrabold">🍲 المطبخ<br><span class="font-normal opacity-90">34 أكلة مصرية</span></button>
                <button onclick="tidyHouseWithMom()" ${state.tidiedToday ? 'disabled' : ''} class="game-btn bg-amber-600 text-white p-2 rounded-xl text-xs font-extrabold">🧹 ترويق الشقة<br><span class="font-normal opacity-90">مع ماما منى</span></button>
                <button onclick="studyAtDesk()" ${state.studiedToday ? 'disabled' : ''} class="game-btn bg-sky-600 text-white p-2 rounded-xl text-xs font-extrabold">📖 مذاكرة<br><span class="font-normal opacity-90">+10% أكاديمي</span></button>
                <button onclick="workWithHusband()" ${state.workedWithHusbandToday ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white p-2 rounded-xl text-xs font-extrabold">💻 مع مدحت<br><span class="font-normal opacity-90">ذكاء اصطناعي</span></button>
                <button onclick="massageFatherBack()" ${state.fatherMassagedToday ? 'disabled' : ''} class="game-btn bg-rose-600 text-white p-2 rounded-xl text-xs font-extrabold">💆‍♂️ تدليك بابا<br><span class="font-normal opacity-90">ماما منى</span></button>
                <button onclick="sellDaughterArt()" ${(!state.house.artStudio || state.artSoldToday) ? 'disabled' : ''} class="game-btn bg-pink-600 text-white p-2 rounded-xl text-xs font-extrabold">🎨 لوحة سلمى<br><span class="font-normal opacity-90">${state.house.artStudio ? '+220 ج.م' : 'ابني المرسم'}</span></button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">${upgradesHtml}</div>`;
    } else if (state.activeScene === 'school') {
        title.textContent = '🏫 مدرسة الأستاذ مجدي شعبان — حصة الرياضيات ورعاية الوالد';
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 bg-teal-50 border-2 border-teal-200 rounded-2xl p-3">
                <div>
                    <div class="font-black text-sm text-teal-950">أستاذ مجدي شعبان يشرح الرياضيات للطلاب على السبورة</div>
                    <div class="text-xs text-gray-700 mt-0.5">حبيبه جت تزور والدها في المدرسة وتطمن على صحته وميعاد دواء الضغط والأكل!</div>
                </div>
                <div class="flex flex-wrap gap-2">
                    <button onclick="visitFatherAtSchool()" ${state.visitedSchoolToday ? 'disabled' : ''} class="game-btn bg-teal-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">${state.visitedSchoolToday ? '✅ سلمتِ على بابا اليوم' : '☕ قدمي لبابا قهوة وسندوتش في المدرسة (+12 سعادة، +8 بركة)'}</button>
                    <button onclick="remindFatherBpMed()" ${state.fatherBpMedDone ? 'disabled' : ''} class="game-btn bg-emerald-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">${state.fatherBpMedDone ? '✅ أخذ دواء الضغط' : '💊 فكّريه بدواء الضغط'}</button>
                    <button onclick="switchScene('house')" class="game-btn bg-amber-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">🏠 العودة لبيت العيلة</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'farm') {
        title.textContent = '🌾 المزرعة الكبيرة — حبيبه، مجدي شعبان، مدحت محمد، وعمر';
        const cropBtns = Object.values(CROPS).map(c => `
            <button onclick="selectCrop('${c.id}')" class="game-btn px-2.5 py-1 rounded-xl text-xs font-bold border-2 ${state.selectedCrop === c.id ? 'bg-amber-600 text-white border-amber-800' : 'bg-amber-50 text-amber-950 border-amber-200'}">
                ${c.name} (${c.cost} ⬅️ ${c.sell})
            </button>`).join('');
        const animalCards = FARM_ANIMALS.map(a => {
            const owned = state.animals[a.id];
            return `<div class="bg-amber-50/80 border ${owned ? 'border-emerald-400' : 'border-amber-200'} rounded-xl p-2 flex items-center justify-between gap-2">
                <div><div class="font-extrabold text-xs text-amber-950">${a.name}</div><div class="text-[11px] text-gray-600">${a.desc} (${a.income} ج.م/يوم)</div></div>
                ${owned ? `<span class="text-[11px] font-black text-emerald-700 bg-emerald-100 px-2 py-1 rounded-lg shrink-0">✅ متوفر</span>` : `<button onclick="buyAnimal('${a.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1 rounded-lg text-xs font-extrabold shrink-0">${a.cost} ج.م</button>`}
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
                <div><div class="font-black text-sm text-indigo-950">رحلة الطريق الزراعي نحو الجيزة وجامعة القاهرة</div>
                <div class="text-xs text-gray-700 mt-0.5">${travelState.active ? 'الميكروباص في الطريق الآن... روضه وساره وحنين ونور مستنيينك في المدرج!' : 'ابدئي رحلة السفر أو ارجعي للعياط.'}</div></div>
                <div class="flex gap-2">
                    <button onclick="startCommute()" ${travelState.active ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🚌 السفر لجامعة القاهرة</button>
                    <button onclick="switchScene('street')" class="game-btn bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🏘️ العودة للعياط</button>
                </div>
            </div>`;
    } else if (state.activeScene === 'uni') {
        title.textContent = state.uniSubView === 'hall'
            ? '🎓 مدرج جامعة القاهرة الكبير (200 طالب) — حبيبه مع روضه وساره وحنين ونور'
            : '🏛️ جامعة القاهرة بالقبة — مكتبة شراء المحاضرات والكورسات المجانية';
        const toggleBar = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-2.5 pb-2 border-b border-amber-200">
                <div class="flex gap-1.5">
                    <button onclick="setUniSubView('campus')" class="game-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${state.uniSubView === 'campus' ? 'bg-amber-600 text-white' : 'bg-amber-100 text-amber-950'}">🏛️ الحرم ومكتبة المحاضرات</button>
                    <button onclick="setUniSubView('hall')" class="game-btn px-3 py-1.5 rounded-xl text-xs font-extrabold ${state.uniSubView === 'hall' ? 'bg-indigo-600 text-white' : 'bg-indigo-100 text-indigo-950'}">🎓 مدرج المحاضرات (200 طالب)</button>
                </div>
                <div class="flex items-center gap-2 text-xs font-bold text-indigo-950">
                    <span>الملازم: <b>${state.lectureNotesCount}</b></span><span>•</span>
                    <span>الشهادات: <b>${state.completedCourses.length}/${FREE_COURSES.length}</b></span>
                    <button onclick="openCoursesModal()" class="game-btn bg-purple-600 text-white px-3 py-1.5 rounded-xl text-xs font-extrabold">📜 الكورسات المجانية</button>
                </div>
            </div>`;

        if (state.uniSubView === 'campus') {
            const shopHtml = PRINT_SHOP_ITEMS.map(item => `
                <div class="bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div><div class="font-extrabold text-xs text-amber-950">📚 ${item.name}</div><div class="text-[11px] text-gray-600">${item.desc}</div></div>
                    <button onclick="buyLectureItem('${item.id}')" class="game-btn bg-amber-600 text-white px-2.5 py-1.5 rounded-lg text-xs font-extrabold shrink-0">${item.cost} ج.م</button>
                </div>`).join('');
            panel.innerHTML = `${toggleBar}<div class="grid grid-cols-1 sm:grid-cols-3 gap-2">${shopHtml}</div>`;
        } else {
            panel.innerHTML = `${toggleBar}
                <div class="flex flex-wrap items-center justify-between gap-2 bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3">
                    <div>
                        <div class="font-black text-sm text-indigo-950">${state.stage === 'doctor' ? 'د. حبيبه مجدي تلقي المحاضرة أمام 200 طالب!' : 'حبيبه تجلس وسط 200 طالب مع صحابها المحجبات: روضه، ساره، حنين، ونور'}</div>
                        <div class="text-xs text-gray-700 mt-0.5">المرحلة: ${getCareerRank().full} — التقدم الأكاديمي: ${state.academic}%</div>
                    </div>
                    <div class="flex flex-wrap gap-1.5">
                        <button onclick="attendLecture()" ${state.attendedLectureToday ? 'disabled' : ''} class="game-btn bg-indigo-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">${state.stage === 'doctor' ? '🎓 إلقاء المحاضرة (+650 ج.م)' : '✍️ حضور وتدوين المحاضرة'}</button>
                        <button onclick="triggerExamEvent()" class="game-btn bg-purple-600 text-white px-3.5 py-2 rounded-xl text-xs font-extrabold">📝 دخول امتحان (ميد/فاينال)</button>
                    </div>
                </div>`;
        }
    } else if (state.activeScene === 'worship') {
        title.textContent = '📿 ركن العبادة الخاص بحبيبه مجدي — الضحى، قيام الليل، والسبحة الإلكترونية';
        panel.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                <div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-sm text-amber-950">☀️ صلاة الضحى</div>
                    <div class="text-xs text-gray-600">صلاة الأوابين في ركن العبادة (+12 بركة، +6 سعادة).</div></div>
                    <button onclick="doWorship('duha')" ${state.duhaDone ? 'disabled' : ''} class="game-btn bg-amber-500 text-white py-2 rounded-xl text-xs font-black">${state.duhaDone ? '✅ تمت صلاة الضحى اليوم' : 'أداء صلاة الضحى الآن'}</button>
                </div>
                <div class="bg-indigo-50 border-2 border-indigo-200 rounded-2xl p-3 flex flex-col justify-between gap-2">
                    <div><div class="font-black text-sm text-indigo-950">🌙 قيام الليل</div>
                    <div class="text-xs text-gray-600">سكينة ودعاء في جوف الليل (+18 بركة، +8 سعادة).</div></div>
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
    } else if (state.activeScene === 'outing') {
        const place = AYYAT_OUTINGS.find(o => o.id === state.activeOutingId) || AYYAT_OUTINGS[0];
        title.textContent = `🚗 فسحة حبيبه مجدي ومدحت محمد — ${place.name}`;
        panel.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-3 bg-rose-50 border-2 border-rose-200 rounded-2xl p-3">
                <div>
                    <div class="font-black text-sm text-rose-950">${place.name}</div>
                    <div class="text-xs text-gray-700 mt-0.5">${place.quote}</div>
                </div>
                <div class="flex gap-2">
                    <button onclick="openOutingModal()" class="game-btn bg-rose-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🚗 تغيير مكان الفسحة (15 مكان)</button>
                    <button onclick="switchScene('house')" class="game-btn bg-amber-600 text-white px-4 py-2 rounded-xl text-xs font-extrabold">🏠 العودة لبيت العيلة</button>
                </div>
            </div>`;
    }
}

/* =========================================================================
   7. GAMEPLAY ACTIONS (FATHER CARE, COFFEE, SKINCARE, 15 OUTINGS, ETC.)
   ========================================================================= */
function setActivity(type, duration = 260, label = '') {
    activeActivity = { type, timer: duration, maxTimer: duration, label };
}

// Father Care (مجدي شعبان)
function remindFatherBpMed() {
    if (state.fatherBpMedDone) return;
    state.fatherBpMedDone = true;
    state.happiness = Math.min(100, state.happiness + 8);
    state.baraka = Math.min(100, state.baraka + 8);
    AudioEngine.celebrate();
    showToast('ربنا يبارك فيكِ يا حبيبه! بابا مجدي أخذ دواء الضغط في ميعاده 💊❤️');
    addLog('تذكير الوالد مجدي شعبان بميعاد دواء الضغط.');
    updateUI();
}

function remindFatherMeal() {
    if (state.fatherMealReminderDone) return;
    state.fatherMealReminderDone = true;
    state.happiness = Math.min(100, state.happiness + 7);
    state.baraka = Math.min(100, state.baraka + 6);
    AudioEngine.click();
    showToast('تمام يا حبيبه! بابا مجدي أكل وجبته الصحية في ميعادها 🍽️❤️');
    addLog('الاهتمام بميعاد أكل الوالد مجدي شعبان.');
    updateUI();
}

function massageFatherBack() {
    if (state.fatherMassagedToday) return;
    state.fatherMassagedToday = true;
    state.fatherBackAche = false;
    state.happiness = Math.min(100, state.happiness + 10);
    state.baraka = Math.min(100, state.baraka + 8);
    setActivity('massage', 280);
    switchScene('house');
    AudioEngine.celebrate();
    showToast('ماما حبيبتي (منى) دلّكت ضهر بابا مجدي بحنية وبقى زي الفل! 💆‍♂️❤️');
    addLog('ماما منى دلّكت ضهر مجدي شعبان حتى ارتاح.');
    updateUI();
}

function visitFatherAtSchool() {
    if (state.visitedSchoolToday) return;
    state.visitedSchoolToday = true;
    state.happiness = Math.min(100, state.happiness + 12);
    state.baraka = Math.min(100, state.baraka + 8);
    AudioEngine.celebrate();
    showToast('أستاذ مجدي فرح أوي بزيارتك في المدرسة قدام طلابه! 🏫❤️');
    addLog('زيارة حبيبه لوالدها الأستاذ مجدي شعبان في المدرسة.');
    updateUI();
}

// Coffee System (سادة / مظبوط / زيادة + Request from family)
function openCoffeeModal() {
    selectCoffeeStyle(state.selectedCoffeeStyle || 'مظبوط', true);
    document.getElementById('coffee-modal').classList.remove('hidden');
}

function selectCoffeeStyle(style, silent = false) {
    state.selectedCoffeeStyle = style;
    ['سادة', 'مظبوط', 'زيادة'].forEach(s => {
        const b = document.getElementById(`cstyle-${s}`);
        if (b) b.className = s === style
            ? 'game-btn bg-amber-800 text-white py-1.5 rounded-xl text-xs font-extrabold'
            : 'game-btn bg-amber-100 text-amber-950 py-1.5 rounded-xl text-xs font-extrabold';
    });
    if (!silent) AudioEngine.click();
}

function serveCoffeeTo(person) {
    state.coffeeServedToday = true;
    state.happiness = Math.min(100, state.happiness + 8);
    state.baraka = Math.min(100, state.baraka + 5);
    setActivity('coffee', 260, `قهوة ${state.selectedCoffeeStyle} لـ ${person}`);
    closeModal('coffee-modal');
    switchScene('house');
    AudioEngine.celebrate();
    showToast(`عملتِ أحلى قهوة ${state.selectedCoffeeStyle} بوشّ وقدمتيها لـ ${person}! ☕❤️`);
    addLog(`عمل وتقديم قهوة ${state.selectedCoffeeStyle} لـ ${person}.`);
    updateUI();
}

function requestCoffeeFrom(maker) {
    state.coffeeRequestedToday = true;
    state.energy = Math.min(100, state.energy + 18);
    state.happiness = Math.min(100, state.happiness + 8);
    setActivity('coffee', 260, `${maker} جاب قهوة لحبيبه`);
    closeModal('coffee-modal');
    switchScene('house');
    AudioEngine.sparkle();
    showToast(`${maker} عملكِ فنجان قهوة ${state.selectedCoffeeStyle} وجابهولكِ لحد عندك! ☕💕`);
    addLog(`${maker} أحضر فنجان قهوة ${state.selectedCoffeeStyle} لحبيبه.`);
    updateUI();
}

// Evening Skincare Routine (غسول، سيروم، مرطب، ماسك)
function openSkincareModal() {
    renderSkincareSteps();
    document.getElementById('skincare-modal').classList.remove('hidden');
}

function renderSkincareSteps() {
    const grid = document.getElementById('skincare-steps-grid');
    grid.innerHTML = SKINCARE_STEPS.map(st => {
        const done = state.skincareStepsDone.includes(st.id);
        return `<button onclick="doSkincareStep('${st.id}')" ${done ? 'disabled' : ''} class="game-btn p-2.5 rounded-2xl border-2 text-right ${done ? 'bg-emerald-50 border-emerald-400 text-emerald-900' : 'bg-fuchsia-50 border-fuchsia-200 text-fuchsia-950'}">
            <div class="font-black text-xs">${done ? '✅' : '✨'} ${st.name}</div>
            <div class="text-[10px] opacity-80 mt-0.5">${st.desc}</div>
        </button>`;
    }).join('');
    const finBtn = document.getElementById('btn-finish-skincare');
    if (finBtn) finBtn.disabled = state.skincareDoneToday;
}

function doSkincareStep(id) {
    if (!state.skincareStepsDone.includes(id)) {
        state.skincareStepsDone.push(id);
        AudioEngine.sparkle();
    }
    if (state.skincareStepsDone.length === SKINCARE_STEPS.length) {
        completeFullSkincare();
    } else {
        renderSkincareSteps();
        saveState();
    }
}

function completeFullSkincare() {
    if (state.skincareDoneToday) return;
    state.skincareDoneToday = true;
    state.skincareBonusNextDay = true;
    state.skincareStepsDone = SKINCARE_STEPS.map(s => s.id);
    state.energy = Math.min(100, state.energy + 25);
    state.happiness = Math.min(100, state.happiness + 14);
    setActivity('skincare', 300);
    closeModal('skincare-modal');
    switchScene('house');
    AudioEngine.celebrate();
    showToast('روتين السكين كير اكتمل! بشرة نضرة ومزاج رائع وطاقة إضافية لبكرة ✨🧴');
    addLog('تنفيذ روتين السكين كير الليلي (غسول، سيروم، مرطب، ماسك).');
    updateUI();
}

// 15 Authentic El-Ayyat Outings (حبيبه ومدحت)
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
    const place = AYYAT_OUTINGS.find(o => o.id === id);
    if (!place) return;
    if (state.money < place.cost) return showToast('الرصيد لا يكفي لهذه الفسحة الآن!');
    state.money -= place.cost;
    state.happiness = Math.min(100, state.happiness + place.hap);
    state.energy = Math.min(100, state.energy + place.eng);
    if (place.acadBonus) state.academic = Math.min(100, state.academic + place.acadBonus);
    state.activeOutingId = id;
    state.outingDoneToday = true;
    closeModal('outing-modal');
    switchScene('outing');
    AudioEngine.celebrate();
    showToast(place.quote);
    addLog(`فسحة جميلة مع مدحت محمد في: ${place.name}.`);
    updateUI();
}

// Prayers & Worship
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
    showToast(`تقبل الله! صليتم ${p.name} جماعة بإمامة مجدي شعبان 🕌`);
    addLog(`أداء صلاة ${p.name} جماعة بإمامة مجدي شعبان.`);
    updateUI();
}

function doWorship(type) {
    if (type === 'duha' && !state.duhaDone) {
        state.duhaDone = true; state.baraka = Math.min(100, state.baraka + 12); state.happiness = Math.min(100, state.happiness + 6);
        showToast('تقبل الله صلاة الضحى في ركن العبادة! ☀️✨');
        addLog('أداء صلاة الضحى في ركن العبادة الخاص بحبيبه.');
    } else if (type === 'qiyam' && !state.qiyamDone) {
        state.qiyamDone = true; state.baraka = Math.min(100, state.baraka + 18); state.happiness = Math.min(100, state.happiness + 8);
        showToast('تقبل الله قيام الليل والدعاء! 🌙✨');
        addLog('أداء صلاة قيام الليل في ركن العبادة.');
    } else return;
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
    } else saveState();
}

// Wardrobe (15 Outfits)
function openWardrobeModal(forOuting = false) {
    pendingUniOuting = forOuting;
    document.getElementById('wardrobe-outing-bar').classList.toggle('hidden', !forOuting);
    document.getElementById('wardrobe-subtitle').textContent = forOuting
        ? 'اختاري الطقم المحتشم الذي ستخرجين به الآن إلى جامعة القاهرة:'
        : 'اختاري الطقم المحتشم — يتغير مظهر حبيبه فوراً في كل المشاهد!';
    switchWardrobeTab(getOutfit().cat || currentWardrobeTab);
    document.getElementById('wardrobe-modal').classList.remove('hidden');
    renderWardrobePreview();
}

function switchWardrobeTab(cat) {
    currentWardrobeTab = cat;
    ['pants', 'dress', 'khimar'].forEach(c => {
        const b = document.getElementById(`wtab-${c}`);
        if (b) b.className = c === cat
            ? 'game-btn flex-1 bg-pink-600 text-white py-2 rounded-xl text-[11px] sm:text-xs font-extrabold'
            : 'game-btn flex-1 bg-pink-100 text-pink-950 py-2 rounded-xl text-[11px] sm:text-xs font-extrabold';
    });
    const list = WARDROBE.filter(o => o.cat === cat);
    document.getElementById('wardrobe-grid').innerHTML = list.map(o => {
        const active = state.outfitId === o.id;
        return `<button onclick="selectOutfit('${o.id}')" class="outfit-card game-btn text-right p-2.5 rounded-2xl border-2 flex items-center justify-between gap-2 ${active ? 'bg-pink-50 border-pink-600' : 'bg-white border-amber-200'}">
            <div><div class="font-black text-xs text-amber-950">${o.name}</div><div class="text-[10px] text-gray-500 mt-0.5">${active ? '✅ ترتدينه الآن' : o.desc}</div></div>
            <div class="flex gap-1 shrink-0">
                <span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.hijab}"></span>
                <span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.top}"></span>
                <span class="w-4 h-4 rounded-full border border-black/20" style="background:${o.bottom}"></span>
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
    const bg = pCtx.createLinearGradient(0, 0, 0, h);
    bg.addColorStop(0, '#fff7ed'); bg.addColorStop(1, '#fce7f3');
    pCtx.fillStyle = bg; pCtx.fillRect(0, 0, w, h);
    pCtx.fillStyle = 'rgba(180, 83, 9, 0.12)';
    pCtx.beginPath(); pCtx.ellipse(w / 2, h - 28, 46, 12, 0, 0, Math.PI * 2); pCtx.fill();
    drawHuman(pCtx, w / 2, h - 30, 2.05, { isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'idle' });
    document.getElementById('wardrobe-preview-name').textContent = getOutfit().name;
    document.getElementById('wardrobe-preview-coat').textContent = hasAcademicCoat() ? 'مع البالطو الأبيض الأكاديمي' : 'محتشم ومناسب لكل المشاهد';
}

function selectOutfit(id) {
    state.outfitId = id; AudioEngine.click();
    switchWardrobeTab(currentWardrobeTab); renderWardrobePreview();
    showToast(`تألقتِ بطقم "${getOutfit().name}" المحتشم! 👗`);
    updateUI();
}
function prepareOutingForUni() { openWardrobeModal(true); }
function confirmOutingAfterWardrobe() { closeModal('wardrobe-modal'); pendingUniOuting = false; startCommute(); }

// Kitchen (34 Dishes)
function openKitchenModal() {
    const banner = document.getElementById('cooked-dish-banner');
    if (state.cookedDish) {
        banner.classList.remove('hidden');
        document.getElementById('cooked-dish-text').textContent = `🍲 جاهز للتقديم: ${state.cookedDish}`;
    } else banner.classList.add('hidden');
    document.getElementById('kitchen-grid').innerHTML = EGYPTIAN_DISHES.map(dish => `
        <button onclick="cookDish('${dish}')" class="game-btn bg-orange-50 hover:bg-orange-100 border border-orange-200 rounded-xl p-2 text-xs font-extrabold text-amber-950 text-center">🍲 ${dish}</button>`).join('');
    document.getElementById('kitchen-modal').classList.remove('hidden');
}

function cookDish(dish) {
    state.cookedDish = dish;
    state.energy = Math.min(100, state.energy + (state.house.kitchen ? 35 : 22));
    setActivity('cooking', 240);
    AudioEngine.click();
    showToast(`طبختِ ${dish} مع ماما حبيبتي (منى) في المطبخ! 🍲`);
    openKitchenModal();
    updateUI();
}

function serveMealToFamily() {
    if (!state.cookedDish) return;
    const dish = state.cookedDish;
    state.servedMealToday = true;
    state.fatherMealReminderDone = true;
    state.happiness = Math.min(100, state.happiness + 12);
    state.baraka = Math.min(100, state.baraka + 6);
    setActivity('eating', 280);
    closeModal('kitchen-modal');
    switchScene('house');
    AudioEngine.celebrate();
    showToast(`قدمتِ ${dish} لمدحت محمد وبابا مجدي شعبان على السفرة: تسلم إيدك يا حبيبه! ❤️🍽️`);
    addLog(`طبخ وتقديم ${dish} لمدحت محمد ومجدي شعبان.`);
    updateUI();
}

function tidyHouseWithMom() {
    if (state.tidiedToday) return;
    state.tidiedToday = true; state.energy = Math.max(5, state.energy - 8);
    state.happiness = Math.min(100, state.happiness + 10); state.baraka = Math.min(100, state.baraka + 5);
    setActivity('tidying', 260); AudioEngine.click();
    showToast('روقتي الشقة مع ماما حبيبتي (منى) وبقت بتلمع! 🧹✨');
    addLog('ترويق الشقة مع ماما منى.'); updateUI();
}

function studyAtDesk() {
    if (state.studiedToday) return;
    state.studiedToday = true; state.energy = Math.max(5, state.energy - 10);
    state.academic = Math.min(100, state.academic + 10);
    setActivity('studying', 260); AudioEngine.click();
    showToast('ذاكرتي بتركيز في غرفة المذاكرة (+10% أكاديمي) 📖');
    checkAcademicMilestones(); updateUI();
}

function workWithHusband() {
    if (state.workedWithHusbandToday) return;
    state.workedWithHusbandToday = true;
    const inc = state.house.aiOffice ? 590 : 330;
    state.money += inc; state.exp += 8; state.happiness = Math.min(100, state.happiness + 8);
    setActivity('working_husband', 260); AudioEngine.coin();
    showToast(`اشتغلتِ ومعاكِ مدحت محمد بيساعدكِ (+${inc} ج.م، +8 خبرة) 💻❤️`);
    addLog(`عمل مشترك مع مدحت محمد في الذكاء الاصطناعي (+${inc} ج.م).`); updateUI();
}

// WhatsApp & Stories
function openPhoneModal() {
    state.unreadMsgs = 0;
    switchPhoneTab('chats');
    document.getElementById('phone-modal').classList.remove('hidden');
    updateUI();
}

function switchPhoneTab(tab) {
    document.getElementById('phone-chats-view').classList.toggle('hidden', tab !== 'chats');
    document.getElementById('phone-stories-view').classList.toggle('hidden', tab !== 'stories');
    document.getElementById('ptab-chats').className = tab === 'chats' ? 'flex-1 py-2 border-b-4 border-white' : 'flex-1 py-2 opacity-75';
    document.getElementById('ptab-stories').className = tab === 'stories' ? 'flex-1 py-2 border-b-4 border-white' : 'flex-1 py-2 opacity-75';
    if (tab === 'chats') renderChats(); else renderStories();
}

function renderChats() {
    const bar = document.getElementById('chat-contacts-bar');
    bar.innerHTML = Object.keys(chatHistory).map(k => `
        <button onclick="selectContact('${k}')" class="shrink-0 px-2.5 py-1 rounded-full text-xs font-extrabold ${currentChatContact === k ? 'bg-emerald-600 text-white' : 'bg-white text-emerald-950 border border-emerald-200'}">
            ${chatHistory[k].name}
        </button>`).join('');
    const c = chatHistory[currentChatContact];
    const box = document.getElementById('chat-messages-box');
    box.innerHTML = c.msgs.map(m => `
        <div class="flex ${m.from === 'me' ? 'justify-start' : 'justify-end'}">
            <div class="max-w-[84%] px-3 py-1.5 rounded-2xl text-xs font-semibold shadow-sm ${m.from === 'me' ? 'bg-emerald-200 text-stone-900 rounded-tr-none' : 'bg-white text-stone-900 rounded-tl-none'}">${m.text}</div>
        </div>`).join('');
    box.scrollTop = box.scrollHeight;
    document.getElementById('chat-reply-options').innerHTML = c.replies.map((r, i) => `
        <button onclick="sendChatReply(${i})" class="game-btn bg-emerald-600 text-white px-2.5 py-1.5 rounded-xl text-[11px] font-bold">${r.text}</button>`).join('');
}

function selectContact(k) { currentChatContact = k; AudioEngine.click(); renderChats(); }
function sendChatReply(idx) {
    const c = chatHistory[currentChatContact]; const r = c.replies[idx];
    c.msgs.push({ from: 'me', text: r.text });
    if (c.msgs.length > 30) c.msgs.shift();
    AudioEngine.msg(); renderChats(); saveState();
    setTimeout(() => {
        c.msgs.push({ from: 'them', text: r.reply });
        state.happiness = Math.min(100, state.happiness + 3);
        AudioEngine.msg(); renderChats(); updateUI();
    }, 580);
}

function postStory(type) {
    const text = type === 'funny'
        ? FUNNY_STORIES[Math.floor(Math.random() * FUNNY_STORIES.length)]
        : QURAN_STORIES[Math.floor(Math.random() * QURAN_STORIES.length)];
    const reactions = type === 'funny'
        ? ['روضه 😂: متت من الضحك يا حبيبه!', 'ساره وحنين ❤️😂: حرفياً إحنا كل يوم!', 'مدحت محمد 😂❤️: دمك شربات يا دكتورة!']
        : ['روضه ونور 🤲: اللهم آمين يا رب العالمين', 'ماما بسمه 💐: ربنا يبارك فيكِ يا حبيبه يا بنتي', 'مدحت محمد ❤️: في ميزان حسناتك يا حبيبتي'];
    state.stories.unshift({ type, text, views: 26 + Math.floor(Math.random() * 25), reactions, time: formatClock(state.timeMinutes) });
    if (state.stories.length > 10) state.stories.pop();
    if (type === 'quran') state.baraka = Math.min(100, state.baraka + 5);
    state.happiness = Math.min(100, state.happiness + 5);
    AudioEngine.celebrate(); renderStories(); updateUI();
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
                <span>👁️ ${st.views} مشاهدة</span><span>${st.time}</span>
            </div>
            <div class="space-y-1">${st.reactions.map(r => `<div class="bg-black/25 rounded-lg px-2 py-1 text-[11px] font-bold">${r}</div>`).join('')}</div>
        </div>`).join('');
}

// Courses, Farm, Uni & Modals
function openCoursesModal() {
    document.getElementById('courses-grid').innerHTML = FREE_COURSES.map(c => {
        const done = state.completedCourses.includes(c.id);
        return `<div class="p-3 rounded-2xl border-2 ${done ? 'bg-emerald-50 border-emerald-400' : 'bg-purple-50/70 border-purple-200'} flex flex-col justify-between gap-2">
            <div><div class="font-black text-xs text-purple-950">🎓 ${c.name}</div>
            <div class="text-[11px] text-gray-600 mt-0.5">${c.desc}</div>
            <div class="text-[11px] font-bold text-purple-800 mt-1">+${c.exp} خبرة | +${c.acad}% أكاديمي (مجاني)</div></div>
            ${done ? '<span class="text-xs font-black text-emerald-700">✅ تم الحصول على الشهادة</span>'
                   : `<button onclick="takeFreeCourse('${c.id}')" class="game-btn bg-purple-600 text-white py-1.5 rounded-xl text-xs font-extrabold">التسجيل والحصول على الشهادة</button>`}
        </div>`;
    }).join('');
    document.getElementById('courses-modal').classList.remove('hidden');
}

function takeFreeCourse(id) {
    if (state.completedCourses.includes(id)) return;
    const c = FREE_COURSES.find(x => x.id === id);
    if (state.energy < 10) return showToast('تحتاجين 10 طاقة لإنهاء الكورس!');
    state.energy -= 10; state.completedCourses.push(id); state.exp += c.exp;
    state.academic = Math.min(100, state.academic + c.acad);
    AudioEngine.celebrate(); showToast(`مبروك! حصلتِ على شهادة "${c.name}" المجانية! 📜🎓`);
    addLog(`إتمام كورس مجاني من جامعة القاهرة: ${c.name}.`);
    openCoursesModal(); checkAcademicMilestones(); updateUI();
}

function selectCrop(id) { state.selectedCrop = id; AudioEngine.click(); renderScenePanel(); }
function interactPlot(idx) {
    const p = state.plots[idx]; if (!p) return;
    if (!p.crop) {
        const c = CROPS[state.selectedCrop];
        if (state.money < c.cost) return showToast('الرصيد لا يكفي لشراء البذور!');
        state.money -= c.cost; state.energy = Math.max(0, state.energy - 6);
        p.crop = c.id; p.progress = 0; p.ready = false;
        AudioEngine.click(); showToast(`تمت زراعة ${c.name} 🌱`); updateUI();
    } else if (p.ready) {
        const c = CROPS[p.crop];
        const earned = Math.round(c.sell * (state.completedCourses.includes('c3') ? 1.25 : 1.1));
        state.money += earned; p.crop = null; p.progress = 0; p.ready = false;
        AudioEngine.coin(); showToast(`حصاد مبارك! +${earned} ج.م 🌾`); updateUI();
    } else showToast(`المحصول ينمو (${p.progress}/${CROPS[p.crop].growDays} يوم).`);
}
function harvestAllReady() {
    let tot = 0, cnt = 0;
    const mult = state.completedCourses.includes('c3') ? 1.25 : 1.15;
    state.plots.forEach(p => { if (p.crop && p.ready) { tot += Math.round(CROPS[p.crop].sell * mult); cnt++; p.crop = null; p.progress = 0; p.ready = false; } });
    if (cnt) { state.money += tot; AudioEngine.coin(); showToast(`حصاد ${cnt} أراضي بمبلغ ${tot} ج.م! 🌾`); updateUI(); }
    else showToast('لا توجد محاصيل جاهزة للحصاد حالياً.');
}
function buyAnimal(id) {
    const a = FARM_ANIMALS.find(x => x.id === id);
    if (!a || state.animals[id] || state.money < a.cost) return showToast('الرصيد لا يكفي!');
    state.money -= a.cost; state.animals[id] = true; AudioEngine.celebrate();
    showToast(`تم إضافة ${a.name} للمزرعة 🎉`); updateUI();
}
function collectAnimalProducts() {
    if (state.animalCollectedToday) return;
    let tot = 0; FARM_ANIMALS.forEach(a => { if (state.animals[a.id]) tot += a.income; });
    state.money += tot; state.animalCollectedToday = true; AudioEngine.coin();
    showToast(`بيع إنتاج الحيوانات والطيور (+${tot} ج.م)`); updateUI();
}
function buyHouseUpgrade(id) {
    const u = HOUSE_UPGRADES.find(x => x.id === id);
    if (!u || state.house[id] || state.money < u.cost) return showToast('الرصيد لا يكفي!');
    state.money -= u.cost; state.house[id] = true; state.happiness = Math.min(100, state.happiness + 10);
    AudioEngine.celebrate(); showToast(`تم إنجاز "${u.name}" في بيت العيلة! 🏠`); updateUI();
}
function sendSiblingsErrand() {
    if (state.errandDoneToday) return;
    state.errandDoneToday = true; state.energy = Math.min(100, state.energy + 10);
    AudioEngine.click(); showToast('مصطفى وعبد الرحمن جابولكِ طلبات البقالة! 🛍️'); updateUI();
}
function sellDaughterArt() {
    if (!state.house.artStudio || state.artSoldToday) return;
    state.artSoldToday = true; state.money += 220; state.happiness = Math.min(100, state.happiness + 8);
    AudioEngine.coin(); showToast('سلمى باعت لوحة فنية رائعة (+220 ج.م) 🎨'); updateUI();
}
function buyLectureItem(id) {
    const item = PRINT_SHOP_ITEMS.find(x => x.id === id);
    if (!item || state.money < item.cost) return showToast('الرصيد لا يكفي!');
    state.money -= item.cost; state.lectureNotesCount++; state.academic = Math.min(100, state.academic + item.boost);
    AudioEngine.coin(); showToast(`اشتريتِ ${item.name} (+${item.boost}% أكاديمي) 📚`);
    checkAcademicMilestones(); updateUI();
}
function attendLecture() {
    if (state.attendedLectureToday) return;
    if (state.energy < 12) return showToast('تحتاجين 12 طاقة لحضور المحاضرة!');
    state.attendedLectureToday = true; state.commutedToday = true; state.energy -= 12;
    if (state.stage === 'doctor') {
        state.money += 650; AudioEngine.coin();
        showToast('د. حبيبه مجدي ألقت المحاضرة أمام 200 طالب (+650 ج.م) 🎓');
    } else {
        const gain = state.stage === 'ta' ? 16 : 14;
        state.academic = Math.min(100, state.academic + gain);
        if (state.stage === 'ta') state.money += 350;
        AudioEngine.click(); showToast(`حضرتِ المحاضرة مع روضه وساره وحنين ونور (+${gain}% أكاديمي) 🎓`);
    }
    checkAcademicMilestones(); updateUI();
}
function triggerExamEvent() {
    const examType = state.academic >= 55 ? 'امتحان الفاينال' : 'امتحان الميدتيرم';
    const qObj = EXAM_QUESTIONS[state.examQuestionIdx % EXAM_QUESTIONS.length];
    state.examQuestionIdx++;
    openEventModal('امتحان جامعة القاهرة', `${examType} في المدرج`, qObj.q, [
        { text: qObj.good, action: () => { state.academic = Math.min(100, state.academic + 20); AudioEngine.celebrate(); showToast(`نجحتِ في ${examType} بتفوق! (+20%)`); closeModal('event-modal'); checkAcademicMilestones(); } },
        { text: qObj.bad,  action: () => { state.academic = Math.min(100, state.academic + 8); showToast('نجحتِ! اشتري ملازم أكتر المرة الجاية (+8%)'); closeModal('event-modal'); } }
    ]);
}
function startCommute() {
    if (travelState.active) return;
    state.commutedToday = true; travelState = { active: true, progress: 0 };
    switchScene('travel'); showToast('انطلقت الرحلة من العياط إلى جامعة القاهرة... 🚌');
}
function shooStrayAnimal() {
    if (!state.strayAnimal || state.strayAnimal.fleeing) return;
    const a = state.strayAnimal.type === 'dog' ? 'الكلب' : 'القطة';
    state.strayAnimal.fleeing = true; setActivity('rescue', 110); AudioEngine.click();
    showToast(`مدحت محمد وبابا مجدي خرجوا بسرعة وأبعدوا ${a} وطمنوكِ يا حبيبه! ❤️`);
    setTimeout(() => { state.strayAnimal = null; state.happiness = Math.min(100, state.happiness + 4); updateUI(); }, 1100);
    updateUI();
}

function closeModal(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); updateUI(); }
function openEventModal(badge, title, desc, choices) {
    document.getElementById('event-badge').textContent = badge;
    document.getElementById('event-title').textContent = title;
    document.getElementById('event-desc').textContent = desc;
    const box = document.getElementById('event-choices'); box.innerHTML = '';
    choices.forEach(c => {
        const b = document.createElement('button');
        b.className = 'game-btn w-full bg-amber-600 text-white py-2.5 px-4 rounded-xl font-extrabold text-sm';
        b.textContent = c.text; b.onclick = c.action; box.appendChild(b);
    });
    document.getElementById('event-modal').classList.remove('hidden');
}
function toggleLogDrawer() {
    const m = document.getElementById('logs-modal'); m.classList.toggle('hidden');
    if (!m.classList.contains('hidden')) {
        document.getElementById('logs-list').innerHTML = state.logs.map(l => `<div class="text-xs bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 font-semibold text-amber-950">${l}</div>`).join('');
    }
}
function openResetModal() { document.getElementById('reset-modal').classList.remove('hidden'); }
function confirmReset() {
    localStorage.removeItem(SAVE_KEY);
    state = JSON.parse(JSON.stringify(DEFAULT_STATE));
    chatHistory = JSON.parse(JSON.stringify(DEFAULT_CHAT_CONTACTS));
    activeActivity = { type: null, timer: 0, maxTimer: 260, label: '' };
    travelState = { active: false, progress: 0 };
    closeModal('reset-modal');
    switchScene('street');
}
function toggleSound() { AudioEngine.muted = !AudioEngine.muted; document.getElementById('btn-sound').textContent = AudioEngine.muted ? '🔇' : '🔊'; if (!AudioEngine.muted) AudioEngine.click(); }

/* =========================================================================
   8. HIGH-REALISM 60FPS VECTOR CANVAS ENGINE
   ========================================================================= */
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
let cw = 900, ch = 440, dpr = 1, frame = 0, lastClockTick = 0;

function resizeCanvas() {
    const r = canvas.parentElement.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    cw = Math.max(320, r.width); ch = Math.max(280, r.height);
    canvas.width = Math.round(cw * dpr); canvas.height = Math.round(ch * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

canvas.addEventListener('click', (e) => {
    AudioEngine.init();
    const r = canvas.getBoundingClientRect();
    const mx = (e.clientX - r.left) / cw, my = (e.clientY - r.top) / ch;
    if (state.activeScene === 'street' && state.strayAnimal && !state.strayAnimal.fleeing) {
        if (Math.hypot(mx - state.strayAnimal.x, my - 0.80) < 0.09) { shooStrayAnimal(); return; }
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
    const isNight = mins < 330 || mins >= 1140;
    const sunProgress = Math.max(0, Math.min(1, (mins - 330) / 810));
    return {
        top: lerpRGB(s1[1], s2[1], t), mid: lerpRGB(s1[2], s2[2], t), bot: lerpRGB(s1[3], s2[3], t),
        nightAlpha: lerp(s1[4], s2[4], t), warmAlpha: lerp(s1[5], s2[5], t),
        isNight, sunProgress, shadowOffset: isNight ? 0 : (sunProgress - 0.5) * 18
    };
}

function drawDynamicSky(targetCtx, w, h, mins) {
    const light = getLightingState(mins);
    const grad = targetCtx.createLinearGradient(0, 0, 0, h * 0.65);
    grad.addColorStop(0, light.top); grad.addColorStop(0.55, light.mid); grad.addColorStop(1, light.bot);
    targetCtx.fillStyle = grad; targetCtx.fillRect(0, 0, w, h);

    if (light.nightAlpha > 0.14) {
        const starOp = Math.min(1, (light.nightAlpha - 0.12) * 3.2);
        for (let i = 0; i < 34; i++) {
            const sx = ((i * 97 + 19) % 100) / 100 * w, sy = ((i * 43 + 7) % 42) / 100 * h + 8;
            const tw = 0.45 + 0.55 * Math.sin(frame * 0.05 + i * 1.7);
            targetCtx.fillStyle = `rgba(255,252,230,${(starOp * tw).toFixed(2)})`;
            targetCtx.beginPath(); targetCtx.arc(sx, sy, (i % 4 === 0 ? 1.7 : 1.1), 0, Math.PI * 2); targetCtx.fill();
        }
        const mx = w * 0.84, my = h * 0.16;
        targetCtx.fillStyle = `rgba(254,243,199,${starOp.toFixed(2)})`;
        targetCtx.beginPath(); targetCtx.arc(mx, my, 17, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.fillStyle = light.top;
        targetCtx.beginPath(); targetCtx.arc(mx - 6, my - 3, 15, 0, Math.PI * 2); targetCtx.fill();
    } else {
        const sunX = w * (0.88 - light.sunProgress * 0.76);
        const sunY = h * (0.34 - Math.sin(light.sunProgress * Math.PI) * 0.24);
        const halo = targetCtx.createRadialGradient(sunX, sunY, 6, sunX, sunY, 64);
        halo.addColorStop(0, 'rgba(254,240,138,0.9)'); halo.addColorStop(1, 'rgba(253,186,116,0)');
        targetCtx.fillStyle = halo; targetCtx.beginPath(); targetCtx.arc(sunX, sunY, 64, 0, Math.PI * 2); targetCtx.fill();
        targetCtx.fillStyle = light.warmAlpha > 0.16 ? '#fdba74' : '#fef08a';
        targetCtx.beginPath(); targetCtx.arc(sunX, sunY, 18, 0, Math.PI * 2); targetCtx.fill();
    }

    const cloudCount = state.weatherIdx >= 2 ? 6 : 3;
    targetCtx.fillStyle = light.isNight ? 'rgba(148,163,184,0.18)' : 'rgba(255,255,255,0.75)';
    for (let i = 0; i < cloudCount; i++) {
        const cx = ((i * 210 + frame * (0.18 + (i % 3) * 0.07)) % (w + 160)) - 80;
        const cy = h * (0.10 + (i % 3) * 0.08), sc = 0.8 + (i % 3) * 0.25;
        targetCtx.beginPath();
        targetCtx.arc(cx, cy, 18 * sc, 0, Math.PI * 2);
        targetCtx.arc(cx + 18 * sc, cy - 6 * sc, 22 * sc, 0, Math.PI * 2);
        targetCtx.arc(cx + 38 * sc, cy, 16 * sc, 0, Math.PI * 2);
        targetCtx.fill();
    }

    if (!light.isNight && state.weatherIdx !== 3) {
        targetCtx.strokeStyle = 'rgba(30,41,59,0.58)'; targetCtx.lineWidth = 1.6;
        for (let b = 0; b < 4; b++) {
            const bx = ((frame * 0.65 + b * 165) % (w + 90)) - 45;
            const by = h * (0.13 + (b % 2) * 0.06) + Math.sin(frame * 0.04 + b) * 7;
            const fl = Math.sin(frame * 0.22 + b * 1.4) * 5;
            targetCtx.beginPath();
            targetCtx.moveTo(bx - 7, by + fl); targetCtx.quadraticCurveTo(bx - 3, by - 4, bx, by);
            targetCtx.quadraticCurveTo(bx + 3, by - 4, bx + 7, by + fl); targetCtx.stroke();
        }
    }
    return light;
}

function drawWeatherRain(targetCtx, w, h) {
    if (state.weatherIdx !== 3) return;
    targetCtx.strokeStyle = 'rgba(224,242,254,0.52)'; targetCtx.lineWidth = 1.3;
    for (let i = 0; i < 48; i++) {
        const rx = ((i * 67 + frame * 2.4) % (w + 30)) - 10, ry = ((i * 53 + frame * 8.5) % h);
        targetCtx.beginPath(); targetCtx.moveTo(rx, ry); targetCtx.lineTo(rx - 3.5, ry + 12); targetCtx.stroke();
    }
}

function drawPalmTree(targetCtx, x, y, scale, isNight) {
    targetCtx.save(); targetCtx.translate(x, y); targetCtx.scale(scale, scale);
    const wind = Math.sin(frame * 0.032 + x * 0.01) * (state.weatherIdx === 1 ? 7 : 3.5);
    targetCtx.strokeStyle = isNight ? '#451a03' : '#78350f'; targetCtx.lineWidth = 9; targetCtx.lineCap = 'round';
    targetCtx.beginPath(); targetCtx.moveTo(0, 0); targetCtx.quadraticCurveTo(wind * 0.4, -36, wind, -72); targetCtx.stroke();
    targetCtx.translate(wind, -72);
    [-2.6, -2.0, -1.4, -0.7, -0.15, 0.4].forEach((ang, idx) => {
        targetCtx.save(); targetCtx.rotate(ang + Math.sin(frame * 0.045 + idx) * 0.07);
        targetCtx.fillStyle = isNight ? '#14532d' : (idx % 2 === 0 ? '#15803d' : '#16a34a');
        targetCtx.beginPath(); targetCtx.moveTo(0, 0); targetCtx.quadraticCurveTo(22, -11, 44, 5); targetCtx.quadraticCurveTo(22, -1, 0, 3); targetCtx.closePath(); targetCtx.fill();
        targetCtx.restore();
    });
    targetCtx.restore();
}

/* --- HIGH-REALISM VECTOR HUMAN RENDERER WITH ALL POSES --- */
function drawHuman(c, x, y, scale, opts = {}) {
    c.save(); c.translate(x, y); c.scale(scale, scale);
    const seed = opts.seed || 0;
    const pose = opts.pose || (opts.walking ? 'walk' : (opts.scared ? 'scared' : 'idle'));
    const t = frame * 0.14 + seed;
    const walk = pose === 'walk' ? Math.sin(t) * 8 : 0;
    const breath = Math.sin(frame * 0.055 + seed) * 1.1;
    const bob = pose === 'walk' ? Math.abs(Math.cos(t)) * 2.6 : breath;
    const tremble = pose === 'scared' ? Math.sin(frame * 0.8) * 1.8 : 0;

    let hijabCol = opts.hijabColor || null, topCol = opts.shirtColor || '#2563eb', botCol = opts.pantsColor || '#334155';
    let accentCol = opts.accentColor || 'rgba(255,255,255,0.22)';
    let isKhimar = !!opts.khimar, isWidePants = false, isDress = !!opts.isDress;
    if (opts.isHeroine) {
        const o = getOutfit();
        hijabCol = o.hijab; topCol = o.top; botCol = o.bottom; accentCol = o.accent;
        isKhimar = o.cat === 'khimar'; isWidePants = o.cat === 'pants'; isDress = o.cat === 'dress' || o.cat === 'khimar';
    }

    c.fillStyle = 'rgba(15,23,42,0.22)';
    c.beginPath(); c.ellipse(opts.shadowOffset ? opts.shadowOffset * 0.25 : 0, 3, pose === 'pray_sujud' ? 22 : 15, 4.5, 0, 0, Math.PI * 2); c.fill();

    if (pose === 'pray_sujud') {
        c.fillStyle = topCol;
        c.beginPath(); c.moveTo(-18, -2); c.quadraticCurveTo(-16, -22, -2, -18); c.lineTo(14, -7); c.lineTo(16, -1); c.closePath(); c.fill();
        c.fillStyle = hijabCol || opts.hairColor || '#1c1917';
        c.beginPath(); c.arc(14, -8, 7.5, 0, Math.PI * 2); c.fill();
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
    if (isSeated) {
        c.fillStyle = botCol; c.beginPath(); c.roundRect(-11, -18, 22, 10, 4); c.fill();
        c.fillRect(-9, -11, 5, 11); c.fillRect(4, -11, 5, 11);
    } else if (isWidePants) {
        c.fillStyle = botCol;
        c.beginPath(); c.moveTo(-9.5, -20); c.lineTo(-1.5, -20); c.lineTo(-0.5 + walk * 0.55, 1); c.lineTo(-11.5 + walk * 0.55, 1); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(1.5, -20); c.lineTo(9.5, -20); c.lineTo(11.5 - walk * 0.55, 1); c.lineTo(0.5 - walk * 0.55, 1); c.closePath(); c.fill();
    } else if (!isDress && !opts.isGalabeya) {
        c.strokeStyle = botCol; c.lineWidth = 5.2; c.lineCap = 'round';
        c.beginPath(); c.moveTo(-4.5, -18); c.lineTo(-5 + walk, 0); c.moveTo(4.5, -18); c.lineTo(5 - walk, 0); c.stroke();
    }

    // Torso
    c.fillStyle = topCol; c.beginPath();
    if (isDress || opts.isGalabeya) {
        const sw = pose === 'walk' ? Math.sin(t) * 2.5 : 0;
        c.moveTo(-10, -41); c.lineTo(10, -41); c.lineTo(15 + sw, isSeated ? -4 : -1); c.lineTo(-15 + sw, isSeated ? -4 : -1); c.closePath();
    } else if (isWidePants) { c.roundRect(-11.5, -41, 23, 27, 6); }
    else { c.roundRect(-10.5, -41, 21, 24, 6); }
    c.fill();

    if (opts.isHeroine) {
        c.fillStyle = accentCol;
        if (isWidePants) c.fillRect(-10, -24, 20, 2.2);
        else if (isDress && !isKhimar) c.fillRect(-13, -7, 26, 2.2);
    }

    if (opts.whiteCoat) {
        c.fillStyle = '#ffffff'; c.beginPath(); c.roundRect(-12.5, -41, 25, 30, 5); c.fill();
        c.fillStyle = topCol; c.fillRect(-3.2, -41, 6.4, 26);
        c.fillStyle = '#0284c7'; c.fillRect(5, -34, 4, 5);
    }

    // Arms by Pose
    c.strokeStyle = opts.whiteCoat ? '#f8fafc' : topCol; c.lineWidth = 4.6; c.lineCap = 'round';
    c.beginPath();
    if (pose === 'pray_qiyam') {
        c.moveTo(-10, -37); c.lineTo(-5, -28); c.lineTo(2, -29); c.moveTo(10, -37); c.lineTo(5, -28); c.lineTo(-2, -29);
    } else if (pose === 'scared') {
        c.moveTo(-10, -37); c.lineTo(-16, -47); c.moveTo(10, -37); c.lineTo(16, -47);
    } else if (pose === 'cook') {
        const stir = Math.sin(frame * 0.16) * 5;
        c.moveTo(-10, -37); c.lineTo(-14, -25); c.moveTo(10, -37); c.lineTo(15 + stir, -29);
    } else if (pose === 'coffee') {
        c.moveTo(-10, -37); c.lineTo(-15, -28); c.moveTo(10, -37); c.lineTo(16, -28);
    } else if (pose === 'massage') {
        const rub = Math.sin(frame * 0.18) * 4;
        c.moveTo(-10, -37); c.lineTo(-18, -32 + rub); c.moveTo(10, -37); c.lineTo(-14, -26 - rub);
    } else if (pose === 'teach') {
        const ptr = Math.sin(frame * 0.12) * 5;
        c.moveTo(-10, -37); c.lineTo(-14, -24); c.moveTo(10, -37); c.lineTo(19, -46 + ptr);
    } else if (pose === 'skincare') {
        const pat = Math.sin(frame * 0.18) * 2.5;
        c.moveTo(-10, -37); c.lineTo(-6, -47 + pat); c.moveTo(10, -37); c.lineTo(6, -47 - pat);
    } else if (pose === 'tidy') {
        const sw = Math.sin(frame * 0.15) * 7;
        c.moveTo(-10, -37); c.lineTo(-4 + sw, -23); c.moveTo(10, -37); c.lineTo(6 + sw, -25);
    } else if (pose === 'laptop') {
        c.moveTo(-10, -37); c.lineTo(-7, -25 + Math.sin(frame * 0.45) * 2); c.moveTo(10, -37); c.lineTo(7, -25 + Math.cos(frame * 0.45) * 2);
    } else if (pose === 'study') {
        c.moveTo(-10, -37); c.lineTo(-8, -24); c.moveTo(10, -37); c.lineTo(6 + Math.sin(frame * 0.25) * 2.5, -24);
    } else if (pose === 'paint') {
        c.moveTo(-10, -37); c.lineTo(-15, -27); c.moveTo(10, -37); c.lineTo(17, -36 + Math.sin(frame * 0.14) * 5);
    } else {
        c.moveTo(-10, -37); c.lineTo(-15 - walk * 0.45, -21); c.moveTo(10, -37); c.lineTo(15 + walk * 0.45, -21);
    }
    c.stroke();

    // Props
    if (pose === 'coffee') {
        // Steaming Egyptian Finjan on Tray
        c.fillStyle = '#92400e'; c.fillRect(10, -28, 16, 2.5);
        c.fillStyle = '#ffffff'; c.fillRect(14, -34, 7, 6);
        c.strokeStyle = 'rgba(255,255,255,0.8)'; c.lineWidth = 1.2;
        c.beginPath(); c.moveTo(17, -35); c.lineTo(17 + Math.sin(frame * 0.15) * 2, -41); c.stroke();
    } else if (pose === 'tidy') {
        const sw = Math.sin(frame * 0.15) * 7;
        c.strokeStyle = '#92400e'; c.lineWidth = 2.4;
        c.beginPath(); c.moveTo(5 + sw, -30); c.lineTo(-4 + sw * 1.4, 2); c.stroke();
        c.fillStyle = '#eab308'; c.fillRect(-10 + sw * 1.4, -3, 12, 5);
    }

    // Head & Modest Hijab/Khimar
    c.fillStyle = '#f5cba7'; c.beginPath(); c.arc(0, -51, 9.6, 0, Math.PI * 2); c.fill();
    if (hijabCol) {
        c.fillStyle = hijabCol; c.beginPath(); c.arc(0, -52, 11.6, Math.PI * 0.80, Math.PI * 2.20);
        if (isKhimar) { c.lineTo(16.5, -18); c.quadraticCurveTo(0, -11, -16.5, -18); }
        else { c.lineTo(12, -35); c.quadraticCurveTo(0, -31, -12, -35); }
        c.closePath(); c.fill();
        c.fillStyle = '#f5cba7'; c.beginPath(); c.ellipse(0, -50.2, 6.7, 7.2, 0, 0, Math.PI * 2); c.fill();
    } else {
        c.fillStyle = opts.hairColor || '#1c1917'; c.beginPath(); c.arc(0, -54, 9.8, Math.PI * 0.95, Math.PI * 2.05); c.fill();
        if (opts.beard) { c.fillStyle = opts.beardColor || '#64748b'; c.beginPath(); c.arc(0, -47, 6.2, 0.05 * Math.PI, 0.95 * Math.PI); c.fill(); }
    }

    // Skincare Sheet Mask Glow!
    if (pose === 'skincare') {
        c.fillStyle = 'rgba(244, 114, 182, 0.42)';
        c.beginPath(); c.ellipse(0, -50, 6.2, 6.6, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = '#facc15';
        const sp = Math.sin(frame * 0.2) * 3;
        c.beginPath(); c.arc(-13, -55 + sp, 2, 0, Math.PI * 2); c.arc(13, -52 - sp, 2, 0, Math.PI * 2); c.fill();
    }

    if (opts.glasses) {
        c.strokeStyle = '#0f172a'; c.lineWidth = 1.2;
        c.strokeRect(-5.6, -53, 4.6, 3.1); c.strokeRect(1.0, -53, 4.6, 3.1);
    }

    // Eyes & Mouth
    c.fillStyle = '#1e293b';
    c.beginPath(); c.arc(-2.8, -51.5, pose === 'scared' ? 1.6 : 1.2, 0, Math.PI * 2); c.arc(2.8, -51.5, pose === 'scared' ? 1.6 : 1.2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = '#7c2d12'; c.lineWidth = 1.25; c.beginPath();
    if (pose === 'scared') c.arc(0, -46.8, 2.3, 0, Math.PI * 2);
    else c.arc(0, -48.5, 2.5, 0.12 * Math.PI, 0.88 * Math.PI);
    c.stroke();

    if (pose === 'scared') {
        c.fillStyle = '#ffffff'; c.strokeStyle = '#e11d48'; c.lineWidth = 1.4;
        c.beginPath(); c.roundRect(-36, -84, 72, 18, 7); c.fill(); c.stroke();
        c.fillStyle = '#be123c'; c.font = 'bold 9px Cairo'; c.textAlign = 'center'; c.fillText('يا ماما! الحقوني!', 0, -72);
    }

    drawNameTag(c, opts.name, 0, 6);
    c.restore();
}

function drawNameTag(c, name, x, y) {
    if (!name) return;
    c.font = 'bold 10px Cairo'; c.textAlign = 'center';
    const tw = c.measureText(name).width + 12;
    c.fillStyle = 'rgba(255,255,255,0.92)';
    c.beginPath(); c.roundRect(x - tw / 2, y, tw, 15, 5); c.fill();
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
        ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.ellipse(0, 4, 14 + Math.sin(t) * 2, 4, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = '#f8fafc'; ctx.beginPath(); ctx.ellipse(0, 0, 11.5, 6.2, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(9, -7.5, 4.8, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.roundRect(12, -8.5, 6.5, 3, 1.5); ctx.fill();
    } else if (type === 'pigeon') {
        const fl = Math.sin(t * 3.4) * 7;
        ctx.fillStyle = '#cbd5e1'; ctx.beginPath(); ctx.ellipse(0, 0, 8.5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#94a3b8';
        ctx.beginPath(); ctx.moveTo(-2, -1); ctx.lineTo(-10, -8 + fl); ctx.lineTo(-4, 1); ctx.fill();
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

function getPrayerPose(timer) {
    const c = Math.floor(timer / 45) % 3;
    return c === 2 ? 'pray_qiyam' : (c === 1 ? 'pray_ruku' : 'pray_sujud');
}

/* =========================================================================
   9. ALL INTERACTIVE CANVAS SCENES
   ========================================================================= */
function renderStreetScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;

    ctx.fillStyle = isNight ? '#0f3d21' : '#22c55e'; ctx.fillRect(0, ch * 0.47, cw, ch * 0.20);
    drawPalmTree(ctx, cw * 0.22, ch * 0.64, 0.85, isNight);
    drawPalmTree(ctx, cw * 0.72, ch * 0.64, 0.92, isNight);

    // Neighbor & Grocery
    ctx.fillStyle = isNight ? '#5c2d16' : '#fde68a'; ctx.fillRect(cw * 0.02, ch * 0.30, cw * 0.16, ch * 0.35);
    ctx.fillStyle = isNight ? '#451a03' : '#f97316'; ctx.fillRect(cw * 0.77, ch * 0.41, cw * 0.19, ch * 0.24);
    for (let s = 0; s < 6; s++) { ctx.fillStyle = s % 2 === 0 ? '#dc2626' : '#ffffff'; ctx.fillRect(cw * 0.77 + s * (cw * 0.19 / 6), ch * 0.41, cw * 0.19 / 6, 10); }
    ctx.fillStyle = isNight ? '#fef08a' : '#fffbeb'; ctx.fillRect(cw * 0.79, ch * 0.49, cw * 0.15, ch * 0.12);
    ctx.fillStyle = '#9a3412'; ctx.font = 'bold 12px Cairo'; ctx.textAlign = 'center'; ctx.fillText('بقالة العياط', cw * 0.865, ch * 0.475);

    // Family House
    const floors = state.house.floor3 ? 3 : (state.house.floor2 ? 2 : 1);
    const fh = ch * 0.145, hx = cw * 0.27, hw = cw * 0.40, baseY = ch * 0.65;
    for (let f = 0; f < floors; f++) {
        const fy = baseY - (f + 1) * fh;
        ctx.fillStyle = isNight ? '#7c3f18' : '#fffbeb'; ctx.fillRect(hx, fy, hw, fh);
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = 2; ctx.strokeRect(hx, fy, hw, fh);
        ctx.fillStyle = isNight ? '#fde047' : '#7dd3fc';
        ctx.fillRect(hx + hw * 0.10, fy + fh * 0.24, hw * 0.18, fh * 0.46);
        ctx.fillRect(hx + hw * 0.72, fy + fh * 0.24, hw * 0.18, fh * 0.46);
    }
    ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.roundRect(hx + hw * 0.43, baseY - fh * 0.68, hw * 0.14, fh * 0.68, [12, 12, 0, 0]); ctx.fill();
    if (state.house.fence) {
        ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 2.6; ctx.strokeRect(hx - 14, baseY - 16, hw + 28, 22);
        for (let b = hx - 10; b <= hx + hw + 10; b += 12) { ctx.beginPath(); ctx.moveTo(b, baseY - 16); ctx.lineTo(b, baseY + 6); ctx.stroke(); }
    }

    // Road & Passing Car
    ctx.fillStyle = isNight ? '#78716c' : '#d6d3d1'; ctx.fillRect(0, ch * 0.65, cw, ch * 0.08);
    ctx.fillStyle = isNight ? '#1e293b' : '#475569'; ctx.fillRect(0, ch * 0.73, cw, ch * 0.27);
    ctx.strokeStyle = '#facc15'; ctx.lineWidth = 3; ctx.setLineDash([20, 16]);
    ctx.beginPath(); ctx.moveTo(0, ch * 0.87); ctx.lineTo(cw, ch * 0.87); ctx.stroke(); ctx.setLineDash([]);

    const carX = ((frame * 1.4) % (cw + 220)) - 110;
    ctx.fillStyle = '#0ea5e9'; ctx.beginPath(); ctx.roundRect(carX, ch * 0.84, 58, 20, 6); ctx.fill();
    ctx.fillStyle = '#0f172a'; ctx.beginPath(); ctx.arc(carX + 13, ch * 0.84 + 20, 5.5, 0, Math.PI * 2); ctx.arc(carX + 45, ch * 0.84 + 20, 5.5, 0, Math.PI * 2); ctx.fill();

    const sibX = ((frame * 0.55) % (cw * 0.58)) + cw * 0.20;
    const isScared = !!(state.strayAnimal && !state.strayAnimal.fleeing);
    drawHuman(ctx, cw * 0.36, ch * 0.72, 0.96, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: isScared ? 'scared' : 'idle', shadowOffset: light.shadowOffset });
    drawHuman(ctx, sibX, ch * 0.76, 0.82, { name: FAMILY.siblings, shirtColor: '#f59e0b', pose: 'walk', seed: 2, shadowOffset: light.shadowOffset });

    if (activeActivity.type === 'rescue' && activeActivity.timer > 0) {
        drawHuman(ctx, cw * 0.44, ch * 0.73, 0.96, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'walk', seed: 4 });
    }
    if (state.strayAnimal) {
        if (state.strayAnimal.fleeing) state.strayAnimal.x += 0.012;
        drawAnimal(state.strayAnimal.type, cw * state.strayAnimal.x, ch * 0.80, 1.15);
    }
    drawWeatherRain(ctx, cw, ch);
}

function renderHouseInteriorScene() {
    const midY = ch * 0.50;
    ctx.fillStyle = '#fffbeb'; ctx.fillRect(cw * 0.45, 0, cw * 0.55, midY);
    ctx.fillStyle = '#ecfdf5'; ctx.fillRect(cw * 0.25, 0, cw * 0.20, midY);
    ctx.fillStyle = '#ffedd5'; ctx.fillRect(0, 0, cw * 0.25, midY);
    ctx.fillStyle = '#e0e7ff'; ctx.fillRect(cw * 0.50, midY, cw * 0.50, midY);
    ctx.fillStyle = '#fce7f3'; ctx.fillRect(0, midY, cw * 0.50, midY);

    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(0, midY); ctx.lineTo(cw, midY);
    ctx.moveTo(cw * 0.25, 0); ctx.lineTo(cw * 0.25, midY);
    ctx.moveTo(cw * 0.45, 0); ctx.lineTo(cw * 0.45, midY);
    ctx.moveTo(cw * 0.50, midY); ctx.lineTo(cw * 0.50, ch);
    ctx.stroke();

    ctx.fillStyle = '#78350f'; ctx.font = 'bold 11px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('الصالة والسفرة ودرس الرياضيات', cw * 0.72, 42);
    ctx.fillText('ركن العبادة (انقري)', cw * 0.35, 42);
    ctx.fillText('المطبخ المصري', cw * 0.125, 42);
    ctx.fillText('ركن مدحت (الذكاء الاصطناعي)', cw * 0.75, midY + 18);
    ctx.fillText('غرفة المذاكرة، مرسم سلمى والسكين كير', cw * 0.25, midY + 18);

    // Mini Worship Corner
    ctx.fillStyle = '#0d9488'; ctx.beginPath(); ctx.roundRect(cw * 0.30, ch * 0.28, cw * 0.10, ch * 0.16, 4); ctx.fill();

    // Kitchen Stove + Steam
    ctx.fillStyle = '#94a3b8'; ctx.fillRect(cw * 0.03, ch * 0.32, cw * 0.09, ch * 0.14);
    ctx.fillStyle = '#334155'; ctx.fillRect(cw * 0.045, ch * 0.27, cw * 0.055, ch * 0.05);
    const act = activeActivity.timer > 0 ? activeActivity.type : null;
    if (act === 'cooking' || state.cookedDish) {
        ctx.strokeStyle = 'rgba(255,255,255,0.78)'; ctx.lineWidth = 2;
        for (let s = 0; s < 3; s++) {
            const sy = ch * 0.26 - ((frame * 0.5 + s * 10) % 24);
            ctx.beginPath(); ctx.moveTo(cw * 0.06 + s * 7, sy); ctx.lineTo(cw * 0.06 + s * 7, sy - 9); ctx.stroke();
        }
    }

    // Dining Table
    ctx.fillStyle = '#92400e'; ctx.fillRect(cw * 0.52, ch * 0.35, cw * 0.18, 9);
    if (state.cookedDish) { ctx.fillStyle = '#f97316'; ctx.beginPath(); ctx.ellipse(cw * 0.61, ch * 0.34, 14, 5, 0, 0, Math.PI * 2); ctx.fill(); }

    // Living Room Dynamic Activities
    if (act === 'praying_cong') {
        const pPose = getPrayerPose(activeActivity.timer);
        ctx.fillStyle = '#059669'; ctx.beginPath(); ctx.roundRect(cw * 0.54, ch * 0.22, cw * 0.36, ch * 0.24, 6); ctx.fill();
        drawHuman(ctx, cw * 0.72, ch * 0.32, 0.72, { name: FAMILY.father, isGalabeya: true, shirtColor: '#f8fafc', beard: true, pose: pPose });
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.68, { isHeroine: true, pose: pPose });
        drawHuman(ctx, cw * 0.72, ch * 0.44, 0.68, { shirtColor: '#4338ca', glasses: true, pose: pPose });
        drawHuman(ctx, cw * 0.82, ch * 0.44, 0.66, { hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: pPose });
    } else if (act === 'massage') {
        // Mama Mona gently massaging Magdy Shaaban's back!
        drawHuman(ctx, cw * 0.68, ch * 0.44, 0.75, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.77, ch * 0.44, 0.75, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'massage' });
        drawHuman(ctx, cw * 0.56, ch * 0.44, 0.75, { name: FAMILY.heroineShort, isHeroine: true, pose: 'coffee' });
    } else if (act === 'coffee') {
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.75, { name: FAMILY.heroineShort, isHeroine: true, pose: 'coffee' });
        drawHuman(ctx, cw * 0.74, ch * 0.44, 0.75, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.85, ch * 0.44, 0.75, { name: FAMILY.husbandShort, shirtColor: '#4338ca', glasses: true, pose: 'sit' });
    } else if (act === 'eating') {
        drawHuman(ctx, cw * 0.57, ch * 0.44, 0.74, { name: FAMILY.husbandShort, shirtColor: '#4338ca', glasses: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.68, ch * 0.44, 0.74, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'sit' });
        drawHuman(ctx, cw * 0.80, ch * 0.44, 0.76, { name: FAMILY.heroineShort, isHeroine: true });
    } else if (act === 'tidying') {
        drawHuman(ctx, cw * 0.62, ch * 0.44, 0.75, { name: FAMILY.heroineShort, isHeroine: true, pose: 'tidy' });
        drawHuman(ctx, cw * 0.76, ch * 0.44, 0.75, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'tidy', seed: 3 });
    } else {
        // Father teaching Math at home on a chalkboard!
        if (state.fatherMode === 'home_math') {
            ctx.fillStyle = '#14532d'; ctx.fillRect(cw * 0.77, ch * 0.14, cw * 0.18, ch * 0.18);
            ctx.strokeStyle = '#92400e'; ctx.lineWidth = 2.5; ctx.strokeRect(cw * 0.77, ch * 0.14, cw * 0.18, ch * 0.18);
            ctx.fillStyle = '#ffffff'; ctx.font = 'bold 9px Cairo'; ctx.textAlign = 'center';
            ctx.fillText('س² + 2س = 0', cw * 0.86, ch * 0.22);
            ctx.fillText('جا² + جتا² = 1', cw * 0.86, ch * 0.28);
            drawHuman(ctx, cw * 0.74, ch * 0.44, 0.75, { name: 'أ. ' + FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, pose: 'teach' });
            drawHuman(ctx, cw * 0.86, ch * 0.45, 0.56, { name: 'طالب', shirtColor: '#0284c7', pose: 'study' });
        } else {
            drawHuman(ctx, cw * 0.80, ch * 0.44, 0.75, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true });
        }
        if (state.visitors.sister) {
            drawHuman(ctx, cw * 0.51, ch * 0.44, 0.70, { name: FAMILY.sister, hijabColor: '#7e22ce', khimar: true, isDress: true, shirtColor: '#a855f7' });
            drawHuman(ctx, cw * 0.58, ch * 0.44, 0.70, { name: 'جوز منه', shirtColor: '#334155' });
            drawHuman(ctx, cw * 0.64, ch * 0.45, 0.46, { name: 'أحمد', shirtColor: '#0ea5e9', pose: 'walk', seed: 5 });
            drawHuman(ctx, cw * 0.69, ch * 0.45, 0.44, { name: 'أنس', shirtColor: '#16a34a', seed: 7 });
        }
        if (state.visitors.brother) {
            drawHuman(ctx, cw * 0.92, ch * 0.44, 0.74, { name: FAMILY.brother, shirtColor: '#0284c7', pose: 'sit' });
        }
        if (state.visitors.relative) {
            const rel = state.visitors.relative;
            drawHuman(ctx, cw * 0.56, ch * 0.44, 0.73, {
                name: rel.name,
                hijabColor: rel.gender === 'f' ? rel.hijab : null,
                isDress: rel.gender === 'f',
                shirtColor: rel.outfit,
                beard: rel.gender === 'm'
            });
        }
    }

    // Kitchen
    if (act === 'cooking') {
        drawHuman(ctx, cw * 0.10, ch * 0.44, 0.74, { name: FAMILY.heroineShort, isHeroine: true, pose: 'cook' });
        drawHuman(ctx, cw * 0.19, ch * 0.44, 0.73, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'cook', seed: 2 });
    } else if (act !== 'tidying' && act !== 'praying_cong' && act !== 'massage') {
        drawHuman(ctx, cw * 0.16, ch * 0.44, 0.74, { name: FAMILY.motherShort, hijabColor: '#c2410c', isDress: true, shirtColor: '#ea580c', pose: 'cook' });
    }

    // Husband AI Office
    ctx.fillStyle = '#475569'; ctx.fillRect(cw * 0.62, ch * 0.78, cw * 0.26, 9);
    ctx.fillStyle = '#0f172a'; ctx.fillRect(cw * 0.65, ch * 0.63, cw * 0.09, ch * 0.14);
    if (state.house.aiOffice) ctx.fillRect(cw * 0.76, ch * 0.63, cw * 0.09, ch * 0.14);
    ctx.fillStyle = '#22c55e';
    for (let ln = 0; ln < 4; ln++) ctx.fillRect(cw * 0.66, ch * 0.65 + ln * 7, cw * (0.03 + ((ln * 17 + Math.floor(frame / 12)) % 5) * 0.01), 2);
    if (act !== 'eating' && act !== 'praying_cong' && act !== 'coffee') {
        drawHuman(ctx, cw * 0.59, ch * 0.90, 0.78, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: 'laptop' });
    }
    if (act === 'working_husband') {
        drawHuman(ctx, cw * 0.74, ch * 0.90, 0.78, { name: FAMILY.heroineShort, isHeroine: true, pose: 'laptop' });
    }

    // Kids Room: Salma's Easel + Omar + Habiba Studying or Skincare!
    ctx.strokeStyle = '#92400e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cw * 0.06, ch * 0.90); ctx.lineTo(cw * 0.095, ch * 0.65); ctx.lineTo(cw * 0.13, ch * 0.90); ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.055, ch * 0.67, cw * 0.08, ch * 0.14);
    ctx.fillStyle = '#38bdf8'; ctx.fillRect(cw * 0.06, ch * 0.68, cw * 0.07, ch * 0.06);
    ctx.fillStyle = '#22c55e'; ctx.fillRect(cw * 0.06, ch * 0.74, cw * 0.07, ch * 0.06);

    // Skincare Vanity Mirror
    ctx.fillStyle = '#f9a8d4'; ctx.beginPath(); ctx.ellipse(cw * 0.43, ch * 0.66, 16, 20, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#e0f2fe'; ctx.beginPath(); ctx.ellipse(cw * 0.43, ch * 0.66, 12, 16, 0, 0, Math.PI * 2); ctx.fill();

    drawHuman(ctx, cw * 0.17, ch * 0.90, 0.68, { name: FAMILY.daughter, hijabColor: '#be185d', isDress: true, shirtColor: '#f472b6', pose: 'paint' });
    drawHuman(ctx, cw * 0.29, ch * 0.90, 0.68, { name: FAMILY.son, shirtColor: '#16a34a', pose: 'study', seed: 5 });
    if (act === 'studying') drawHuman(ctx, cw * 0.42, ch * 0.90, 0.76, { name: FAMILY.heroineShort, isHeroine: true, pose: 'study' });
    if (act === 'skincare') drawHuman(ctx, cw * 0.43, ch * 0.90, 0.78, { name: FAMILY.heroineShort, isHeroine: true, pose: 'skincare' });
}

function renderSchoolScene() {
    ctx.fillStyle = '#fefce8'; ctx.fillRect(0, 0, cw, ch);
    ctx.fillStyle = '#e7e5e4'; ctx.fillRect(0, ch * 0.62, cw, ch * 0.38);

    // Large Green Math Chalkboard
    ctx.fillStyle = '#14532d'; ctx.fillRect(cw * 0.16, ch * 0.08, cw * 0.68, ch * 0.34);
    ctx.strokeStyle = '#78350f'; ctx.lineWidth = 6; ctx.strokeRect(cw * 0.16, ch * 0.08, cw * 0.68, ch * 0.34);
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 14px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('مدرسة العياط — حصة الرياضيات للأستاذ مجدي شعبان', cw * 0.50, ch * 0.18);
    ctx.font = 'bold 12px Cairo';
    ctx.fillText('س² + 5س + 6 = (س + 2)(س + 3) = 0     |     جا²(هـ) + جتا²(هـ) = 1', cw * 0.50, ch * 0.29);
    // Geometric Triangle on chalkboard
    ctx.strokeStyle = '#fde047'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(cw * 0.22, ch * 0.36); ctx.lineTo(cw * 0.28, ch * 0.22); ctx.lineTo(cw * 0.32, ch * 0.36); ctx.closePath(); ctx.stroke();

    // Magdy Shaaban teaching + Habiba visiting him!
    drawHuman(ctx, cw * 0.44, ch * 0.58, 0.95, { name: 'أ. ' + FAMILY.father, shirtColor: '#334155', pantsColor: '#1e293b', beard: true, pose: 'teach' });
    drawHuman(ctx, cw * 0.62, ch * 0.60, 0.92, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'coffee' });

    // Classroom Student Desks
    ctx.fillStyle = '#b45309';
    ctx.fillRect(cw * 0.12, ch * 0.78, cw * 0.76, 12);
    for (let s = 0; s < 5; s++) {
        drawHuman(ctx, cw * (0.20 + s * 0.15), ch * 0.88, 0.66, { shirtColor: s % 2 === 0 ? '#0284c7' : '#059669', pose: 'study', seed: s });
    }
}

function renderFarmScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    ctx.fillStyle = isNight ? '#14532d' : '#4ade80'; ctx.fillRect(0, ch * 0.40, cw, ch * 0.60);
    drawPalmTree(ctx, cw * 0.24, ch * 0.46, 0.85, isNight);
    drawPalmTree(ctx, cw * 0.66, ch * 0.45, 0.92, isNight);
    drawPalmTree(ctx, cw * 0.89, ch * 0.46, 0.82, isNight);

    ctx.fillStyle = isNight ? '#7f1d1d' : '#b91c1c'; ctx.fillRect(cw * 0.03, ch * 0.28, cw * 0.17, ch * 0.22);
    ctx.fillStyle = '#450a0a'; ctx.beginPath(); ctx.moveTo(cw * 0.01, ch * 0.28); ctx.lineTo(cw * 0.115, ch * 0.18); ctx.lineTo(cw * 0.22, ch * 0.28); ctx.closePath(); ctx.fill();

    if (state.animals.pigeons) {
        ctx.fillStyle = isNight ? '#78716c' : '#d6d3d1';
        ctx.beginPath(); ctx.moveTo(cw * 0.26, ch * 0.50); ctx.lineTo(cw * 0.28, ch * 0.22); ctx.lineTo(cw * 0.34, ch * 0.22); ctx.lineTo(cw * 0.36, ch * 0.50); ctx.closePath(); ctx.fill();
        drawAnimal('pigeon', cw * 0.31 + Math.sin(frame * 0.04) * 38, ch * 0.17, 0.95);
    }
    if (state.animals.ducks) {
        ctx.fillStyle = isNight ? '#0369a1' : '#38bdf8'; ctx.beginPath(); ctx.ellipse(cw * 0.15, ch * 0.79, cw * 0.105, ch * 0.085, 0, 0, Math.PI * 2); ctx.fill();
        drawAnimal('duck', cw * 0.14 + Math.sin(frame * 0.03) * 14, ch * 0.78, 1.0);
    }
    if (state.animals.cows) drawAnimal('cow', cw * 0.11, ch * 0.60, 1.02);
    if (state.animals.sheep) drawAnimal('sheep', cw * 0.28, ch * 0.64, 0.95);
    if (state.animals.chickens) { drawAnimal('chicken', cw * 0.33, ch * 0.82, 0.95); drawAnimal('chicken', cw * 0.38, ch * 0.86, 0.82); }

    const fx = cw * 0.44, fy = ch * 0.53, fw = cw * 0.52, fh = ch * 0.41;
    const pw = fw / 3 - 8, ph = fh / 2 - 8;
    state.plots.forEach((p, i) => {
        const px = fx + (i % 3) * (fw / 3) + 4, py = fy + Math.floor(i / 3) * (fh / 2) + 4;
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

    drawHuman(ctx, cw * 0.37, ch * 0.56, 0.86, { name: FAMILY.heroineShort, isHeroine: true, pose: 'walk', shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.49, ch * 0.49, 0.86, { name: FAMILY.father, isGalabeya: true, shirtColor: '#d97706', beard: true, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.59, ch * 0.49, 0.82, { name: FAMILY.husbandShort, shirtColor: '#4338ca', glasses: true, shadowOffset: light.shadowOffset });
    drawHuman(ctx, cw * 0.68, ch * 0.49, 0.68, { name: FAMILY.son, shirtColor: '#16a34a', seed: 3, shadowOffset: light.shadowOffset });
    drawWeatherRain(ctx, cw, ch);
}

function renderTravelScene() {
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;
    const speed = travelState.active ? 5.2 : 1.6, scroll = (frame * speed) % cw;

    ctx.fillStyle = isNight ? 'rgba(30,41,59,0.7)' : 'rgba(217,119,6,0.35)';
    ctx.beginPath();
    ctx.moveTo(cw * 0.62, ch * 0.52); ctx.lineTo(cw * 0.72, ch * 0.33); ctx.lineTo(cw * 0.82, ch * 0.52);
    ctx.moveTo(cw * 0.78, ch * 0.52); ctx.lineTo(cw * 0.85, ch * 0.38); ctx.lineTo(cw * 0.92, ch * 0.52); ctx.fill();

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
    const light = drawDynamicSky(ctx, cw, ch, state.timeMinutes);
    const isNight = light.isNight;

    ctx.fillStyle = isNight ? '#44403c' : '#e7e5e4'; ctx.fillRect(0, ch * 0.58, cw, ch * 0.42);
    drawPalmTree(ctx, cw * 0.08, ch * 0.64, 0.9, isNight);

    // Cairo University Grand Dome
    ctx.fillStyle = isNight ? '#78716c' : '#fef3c7'; ctx.fillRect(cw * 0.16, ch * 0.34, cw * 0.52, ch * 0.26);
    ctx.fillStyle = isNight ? '#115e59' : '#0f766e'; ctx.beginPath(); ctx.arc(cw * 0.42, ch * 0.34, cw * 0.115, Math.PI, Math.PI * 2); ctx.fill();
    ctx.fillStyle = isNight ? '#a8a29e' : '#d6d3d1';
    for (let i = 0; i < 6; i++) ctx.fillRect(cw * (0.21 + i * 0.082), ch * 0.38, 10, ch * 0.22);

    // Print Shop
    ctx.fillStyle = isNight ? '#451a03' : '#92400e'; ctx.fillRect(cw * 0.72, ch * 0.36, cw * 0.25, ch * 0.24);
    ctx.fillStyle = '#fef3c7'; ctx.font = 'bold 12px Cairo'; ctx.textAlign = 'center'; ctx.fillText('مكتبة المحاضرات', cw * 0.845, ch * 0.43);

    // Habiba & her 4 fully-hijabi university friends (روضه، ساره، حنين، نور)
    drawHuman(ctx, cw * 0.38, ch * 0.82, 0.92, { name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'walk', shadowOffset: light.shadowOffset });
    FAMILY.friends.forEach((fr, idx) => {
        drawHuman(ctx, cw * (0.50 + idx * 0.105), ch * 0.81, 0.84, { name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, seed: idx + 1 });
    });
    drawWeatherRain(ctx, cw, ch);
}

/* --- GRAND 200-STUDENT CAIRO UNIVERSITY AMPHITHEATER --- */
function renderHallSubScene() {
    ctx.fillStyle = '#e2e8f0'; ctx.fillRect(0, 0, cw, ch);

    // Stage & Whiteboard (Top)
    ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.22, ch * 0.05, cw * 0.56, ch * 0.21);
    ctx.strokeStyle = '#334155'; ctx.lineWidth = 3.5; ctx.strokeRect(cw * 0.22, ch * 0.05, cw * 0.56, ch * 0.21);
    ctx.fillStyle = '#1e293b'; ctx.font = 'bold 13px Cairo'; ctx.textAlign = 'center';
    ctx.fillText('مدرج جامعة القاهرة الكبير — حضور 200 طالب وطالبة', cw * 0.50, ch * 0.14);
    ctx.fillStyle = '#0284c7'; ctx.font = 'bold 10px Cairo';
    ctx.fillText(state.stage === 'doctor' ? 'محاضرة د. حبيبه مجدي' : 'محاضرة البحث العلمي والتطبيقات الحديثة', cw * 0.50, ch * 0.21);

    // Lecturer Podium
    ctx.fillStyle = '#78350f'; ctx.fillRect(cw * 0.46, ch * 0.31, cw * 0.08, ch * 0.09);
    if (state.stage === 'doctor') {
        drawHuman(ctx, cw * 0.50, ch * 0.36, 0.72, { name: 'د. ' + FAMILY.heroine, isHeroine: true, whiteCoat: true });
    } else {
        drawHuman(ctx, cw * 0.50, ch * 0.36, 0.70, { name: 'أستاذ المادة', shirtColor: '#1e293b', beard: true, pose: 'teach' });
    }

    // 7 Tiered Amphitheater Rows filled with ~200 Miniature Vector Students (7 rows x 28 seats = 196 + 5 front = 201!)
    const crowdColors = ['#1e3a8a', '#7e22ce', '#0f766e', '#9f1239', '#334155', '#0369a1', '#b45309', '#4d7c0f'];
    const hijabPalette = ['#f8fafc', '#fde68a', '#f3e8ff', '#fce7f3', '#e0f2fe', '#d6c3a5'];
    for (let row = 0; row < 7; row++) {
        const ry = ch * (0.44 + row * 0.062);
        const seats = 28;
        // Tiered Wooden Bench
        ctx.fillStyle = row % 2 === 0 ? '#92400e' : '#78350f';
        ctx.fillRect(cw * 0.03, ry, cw * 0.94, 7);

        for (let s = 0; s < seats; s++) {
            // Leave center aisle slightly open
            if (s === 13 || s === 14) continue;
            const sx = cw * (0.055 + (s / (seats - 1)) * 0.89);
            const isFemale = (row + s) % 2 === 0;
            const col = crowdColors[(row * 7 + s * 3) % crowdColors.length];
            // Shoulders
            ctx.fillStyle = col;
            ctx.beginPath(); ctx.roundRect(sx - 6, ry - 9, 12, 9, 3); ctx.fill();
            // Head (with hijab for female students)
            if (isFemale) {
                ctx.fillStyle = hijabPalette[(row + s) % hijabPalette.length];
                ctx.beginPath(); ctx.arc(sx, ry - 13, 4.6, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#f5cba7';
                ctx.beginPath(); ctx.arc(sx, ry - 12.5, 2.5, 0, Math.PI * 2); ctx.fill();
            } else {
                ctx.fillStyle = '#f5cba7';
                ctx.beginPath(); ctx.arc(sx, ry - 13, 3.8, 0, Math.PI * 2); ctx.fill();
                ctx.fillStyle = '#1c1917';
                ctx.beginPath(); ctx.arc(sx, ry - 14.5, 3.8, Math.PI, Math.PI * 2); ctx.fill();
            }
        }
    }

    // Prominent Front Row: Habiba + Her 4 Fully-Hijabi Friends (روضه، ساره، حنين، نور)
    ctx.fillStyle = '#b45309'; ctx.fillRect(cw * 0.08, ch * 0.90, cw * 0.84, 14);
    if (state.stage !== 'doctor') {
        drawHuman(ctx, cw * 0.50, ch * 0.93, 0.82, { name: FAMILY.heroineShort, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: 'study' });
    }
    const friendXs = [0.24, 0.37, 0.63, 0.76];
    FAMILY.friends.forEach((fr, i) => {
        drawHuman(ctx, cw * friendXs[i], ch * 0.93, 0.78, { name: fr.name, hijabColor: fr.hijab, isDress: true, shirtColor: fr.dress, khimar: fr.khimar, pose: 'study', seed: i });
    });
}

function renderWorshipCornerScene() {
    const wallGrad = ctx.createLinearGradient(0, 0, 0, ch);
    wallGrad.addColorStop(0, '#134e4a'); wallGrad.addColorStop(0.62, '#115e59');
    wallGrad.addColorStop(0.62, '#78350f'); wallGrad.addColorStop(1, '#451a03');
    ctx.fillStyle = wallGrad; ctx.fillRect(0, 0, cw, ch);

    ctx.save();
    ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.28, cw * 0.13, Math.PI, 0); ctx.lineTo(cw * 0.63, ch * 0.54); ctx.lineTo(cw * 0.37, ch * 0.54); ctx.closePath();
    ctx.clip(); drawDynamicSky(ctx, cw, ch * 0.9, state.timeMinutes); ctx.restore();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(cw * 0.50, ch * 0.28, cw * 0.13, Math.PI, 0); ctx.lineTo(cw * 0.63, ch * 0.54); ctx.lineTo(cw * 0.37, ch * 0.54); ctx.closePath(); ctx.stroke();

    const lx = cw * 0.24, ly = ch * 0.28;
    ctx.strokeStyle = '#f59e0b'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(lx, 0); ctx.lineTo(lx, ly - 16); ctx.stroke();
    const lGlow = ctx.createRadialGradient(lx, ly, 4, lx, ly, 75);
    lGlow.addColorStop(0, 'rgba(253,224,71,0.55)'); lGlow.addColorStop(1, 'rgba(253,224,71,0)');
    ctx.fillStyle = lGlow; ctx.beginPath(); ctx.arc(lx, ly, 75, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.roundRect(lx - 10, ly - 14, 20, 28, 6); ctx.fill();

    ctx.fillStyle = '#0d9488'; ctx.beginPath(); ctx.roundRect(cw * 0.34, ch * 0.66, cw * 0.32, ch * 0.24, 8); ctx.fill();
    ctx.strokeStyle = '#fbbf24'; ctx.lineWidth = 2.5; ctx.strokeRect(cw * 0.36, ch * 0.68, cw * 0.28, ch * 0.20);

    const isPraying = activeActivity.type === 'worship' && activeActivity.timer > 0;
    drawHuman(ctx, cw * 0.50, ch * 0.78, 1.15, { name: FAMILY.heroine, isHeroine: true, pose: isPraying ? getPrayerPose(activeActivity.timer) : 'sit' });
}

/* --- 15 REALISTIC EL-AYYAT OUTING VENUES SCENE (حبيبه ومدحت) --- */
function renderOutingScene() {
    const place = AYYAT_OUTINGS.find(o => o.id === state.activeOutingId) || AYYAT_OUTINGS[0];
    // Bridge sunset uses golden Maghrib sky!
    const skyMins = place.theme === 'bridge' ? 1090 : state.timeMinutes;
    const light = drawDynamicSky(ctx, cw, ch, skyMins);
    const isNight = light.isNight;

    if (place.theme === 'nile' || place.theme === 'cafe') {
        // Shimmering Nile River + Felucca Sailboat + Corniche Rail
        const water = ctx.createLinearGradient(0, ch * 0.45, 0, ch * 0.72);
        water.addColorStop(0, isNight ? '#0f172a' : '#0284c7');
        water.addColorStop(1, isNight ? '#1e3a5f' : '#38bdf8');
        ctx.fillStyle = water; ctx.fillRect(0, ch * 0.45, cw, ch * 0.27);
        // Sailboat
        const fx = ((frame * 0.35) % (cw + 80)) - 40;
        ctx.fillStyle = '#78350f'; ctx.beginPath(); ctx.moveTo(fx, ch * 0.56); ctx.lineTo(fx + 36, ch * 0.56); ctx.lineTo(fx + 28, ch * 0.62); ctx.lineTo(fx + 8, ch * 0.62); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fffbeb'; ctx.beginPath(); ctx.moveTo(fx + 18, ch * 0.56); ctx.lineTo(fx + 18, ch * 0.42); ctx.lineTo(fx + 34, ch * 0.54); ctx.closePath(); ctx.fill();
        // Corniche Walkway
        ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, ch * 0.70, cw, ch * 0.30);
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, ch * 0.70); ctx.lineTo(cw, ch * 0.70); ctx.stroke();
        if (place.theme === 'cafe') {
            ctx.fillStyle = '#92400e'; ctx.fillRect(cw * 0.44, ch * 0.78, cw * 0.12, 8);
            ctx.fillStyle = '#ffffff'; ctx.fillRect(cw * 0.48, ch * 0.74, 7, 5); ctx.fillRect(cw * 0.52, ch * 0.74, 7, 5);
        }
    } else if (place.theme === 'bridge') {
        ctx.fillStyle = '#15803d'; ctx.fillRect(0, ch * 0.52, cw, ch * 0.48);
        ctx.fillStyle = '#475569'; ctx.fillRect(0, ch * 0.66, cw, ch * 0.18);
        ctx.strokeStyle = '#cbd5e1'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.moveTo(0, ch * 0.64); ctx.lineTo(cw, ch * 0.64); ctx.stroke();
        for (let b = 20; b < cw; b += 40) { ctx.beginPath(); ctx.moveTo(b, ch * 0.64); ctx.lineTo(b, ch * 0.70); ctx.stroke(); }
    } else if (place.theme === 'park' || place.theme === 'fields') {
        ctx.fillStyle = isNight ? '#14532d' : '#22c55e'; ctx.fillRect(0, ch * 0.46, cw, ch * 0.54);
        drawPalmTree(ctx, cw * 0.15, ch * 0.62, 0.95, isNight);
        drawPalmTree(ctx, cw * 0.82, ch * 0.62, 1.0, isNight);
        ctx.fillStyle = '#e7e5e4'; ctx.fillRect(0, ch * 0.74, cw, ch * 0.26);
    } else {
        // El-Ayyat Street / Restaurant / Market / Sweets
        ctx.fillStyle = isNight ? '#44403c' : '#fef3c7'; ctx.fillRect(cw * 0.15, ch * 0.30, cw * 0.70, ch * 0.38);
        ctx.fillStyle = '#9a3412'; ctx.fillRect(cw * 0.22, ch * 0.33, cw * 0.56, 30);
        ctx.fillStyle = '#fef08a'; ctx.font = 'bold 13px Cairo'; ctx.textAlign = 'center';
        ctx.fillText(place.name, cw * 0.50, ch * 0.33 + 20);
        ctx.fillStyle = '#d6d3d1'; ctx.fillRect(0, ch * 0.68, cw, ch * 0.32);
    }

    // Habiba Magdy & Medhat Mohamed enjoying their outing together!
    const poseCouple = (place.theme === 'cafe' || place.theme === 'food') ? 'sit' : 'walk';
    drawHuman(ctx, cw * 0.43, ch * 0.84, 1.02, { name: FAMILY.heroine, isHeroine: true, whiteCoat: hasAcademicCoat(), pose: poseCouple });
    drawHuman(ctx, cw * 0.57, ch * 0.84, 1.02, { name: FAMILY.husband, shirtColor: '#4338ca', glasses: true, pose: poseCouple, seed: 3 });

    // Floating subtle heart/star aura
    ctx.fillStyle = 'rgba(244, 63, 94, 0.75)';
    const hy = ch * 0.60 - ((frame * 0.4) % 24);
    ctx.beginPath(); ctx.arc(cw * 0.50, hy, 4, 0, Math.PI * 2); ctx.fill();
    drawWeatherRain(ctx, cw, ch);
}

/* =========================================================================
   10. MAIN 60FPS GAME LOOP & INIT
   ========================================================================= */
function gameLoop(ts) {
    frame++;
    if (activeActivity.timer > 0) activeActivity.timer--;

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

    AudioEngine.ambientChirp(ts, state.timeMinutes >= 360 && state.timeMinutes < 1100, state.activeScene);

    if (state.activeScene === 'street')       renderStreetScene();
    else if (state.activeScene === 'house')   renderHouseInteriorScene();
    else if (state.activeScene === 'farm')    renderFarmScene();
    else if (state.activeScene === 'school')  renderSchoolScene();
    else if (state.activeScene === 'travel')  renderTravelScene();
    else if (state.activeScene === 'uni')     renderUniScene();
    else if (state.activeScene === 'worship') renderWorshipCornerScene();
    else if (state.activeScene === 'outing')  renderOutingScene();

    requestAnimationFrame(gameLoop);
}

window.addEventListener('resize', resizeCanvas);
window.addEventListener('DOMContentLoaded', () => {
    loadState();
    resizeCanvas();
    setGameSpeed(state.speed || 1);
    switchScene(state.activeScene || 'street');
    requestAnimationFrame(gameLoop);
});
