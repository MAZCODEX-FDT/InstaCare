import type { Booking, Doctor, Enquiry, Review, Settings, Specialty } from './types'

export const img = (id: string, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

/** Stock imagery until the 17–18 Dec filming days deliver real photos of the center. */
export const IMAGES = {
  heroCorridor: img('1631248055158-edec7a3c072b', 2400),
  reception: img('1519494026892-80bbd2d6fd0d', 2400),
  lounge: img('1600607687939-ce8a6c25118c', 2000),
  lab: img('1631549916768-4119b2e5f926', 1600),
  consult: img('1666214280557-f1b5022eb634', 1600),
}

export const seedSpecialties: Specialty[] = [
  {
    id: 'dental', slug: 'dental', order: 1, featured: true, published: true, pendingConfirmation: false,
    name: { ar: 'الأسنان', en: 'Dentistry' },
    tagline: { ar: 'ابتسامة مدروسة، وخطة مكتوبة قبل أي خطوة', en: 'A considered smile, with a written plan before every step' },
    intro: {
      ar: 'من الكشف والتنظيف لحد التركيبات وتقويم الأسنان. بعد الكشف حضرتك بتاخد خطة علاج مكتوبة بخطواتها وتكلفتها، وتقرر براحتك.',
      en: 'From check-ups and cleaning to restorations and orthodontics. After your consultation you receive a written treatment plan with every step and its cost, and you decide in your own time.',
    },
    services: [
      { ar: 'كشف وتنظيف وتلميع', en: 'Check-up, cleaning & polishing' },
      { ar: 'حشو تجميلي وعلاج عصب', en: 'Aesthetic fillings & root canal treatment' },
      { ar: 'تركيبات وتيجان', en: 'Crowns & prosthetics' },
      { ar: 'زراعة الأسنان', en: 'Dental implants' },
      { ar: 'تقويم الأسنان', en: 'Orthodontics' },
      { ar: 'تبييض الأسنان', en: 'Teeth whitening' },
      { ar: 'أسنان الأطفال', en: "Children's dentistry" },
    ],
    faqs: [
      { q: { ar: 'هعرف التكلفة إمتى؟', en: 'When will I know the cost?' }, a: { ar: 'بعد الكشف مباشرة، في خطة علاج مكتوبة بسعر كل خطوة قبل ما نبدأ.', en: 'Right after the consultation, in a written plan that prices every step before anything begins.' } },
      { q: { ar: 'ابني بيخاف من دكتور الأسنان، تتعاملوا إزاي؟', en: 'My child is afraid of the dentist. How do you handle it?' }, a: { ar: 'أول زيارة بتكون تعارف هادي، والدكتور بيشرح لابنك كل خطوة قبلها.', en: 'The first visit is a calm introduction, and the doctor explains each step to your child before it happens.' } },
      { q: { ar: 'محتاج كام زيارة للزراعة؟', en: 'How many visits does an implant take?' }, a: { ar: 'بيختلف حسب الحالة، والدكتور بيوضح عدد الزيارات في الخطة بعد الكشف والأشعة.', en: 'It depends on your case; the doctor sets out the number of visits in your plan after the exam and X-ray.' } },
      { q: { ar: 'بتشتغلوا بأدوات معقمة؟', en: 'Are your instruments sterilised?' }, a: { ar: 'أيوه، الأدوات بتتعقم بعد كل مريض، والأدوات اللي بتستخدم مرة واحدة بتتفتح قدامك.', en: 'Yes. Instruments are sterilised after every patient, and single-use items are opened in front of you.' } },
      { q: { ar: 'ينفع أقسّط العلاج على زيارات؟', en: 'Can I spread treatment over several visits?' }, a: { ar: 'الخطة بتتقسم على زيارات، وتقدر ترتب مع الدكتور الأولويات حسب وقتك.', en: 'Your plan is split into visits, and you can agree priorities with the dentist to suit your schedule.' } }
    ],
    forWhom: [
      { ar: 'لو عندك ألم أو حساسية في الأسنان', en: 'You have tooth pain or sensitivity' },
      { ar: 'لو محتاج كشف وتنظيف دوري', en: 'You are due a check-up and cleaning' },
      { ar: 'لو عايز تعرف خطة وتكلفة علاج كامل قبل ما تبدأ', en: 'You want to see a full plan and its cost before you start' },
      { ar: 'لو بتفكر في زراعة أو تقويم أو تبييض', en: 'You are considering implants, braces or whitening' },
      { ar: 'لو ابنك محتاج أول زيارة لدكتور أسنان', en: 'Your child needs their first dental visit' },
    ],
    visit: [
      { t: { ar: 'كشف وأشعة', en: 'Exam and X-ray' }, d: { ar: 'الدكتور بيكشف ويطلب الأشعة اللي محتاجها بس.', en: 'The dentist examines you and orders only the X-rays you need.' } },
      { t: { ar: 'شرح الحالة', en: 'Your case, explained' }, d: { ar: 'بيوريك الأشعة ويشرحلك اللي شايفه بكلام بسيط.', en: 'You see your X-ray and hear what the dentist found, in plain words.' } },
      { t: { ar: 'خطة مكتوبة بالتكلفة', en: 'A written, priced plan' }, d: { ar: 'كل خطوة مكتوبة بسعرها وعدد زياراتها، وتاخدها معاك.', en: 'Every step is written down with its cost and number of visits, and it is yours to take home.' } },
      { t: { ar: 'تبدأ لما تقرر', en: 'You start when you decide' }, d: { ar: 'مفيش ضغط. بتحجز الخطوة الجاية لما تكون جاهز.', en: 'No pressure. You book the next step when you are ready.' } },
    ],
    prep: [
      { ar: 'هات أي أشعة أو تقارير قديمة للأسنان', en: 'Bring any previous dental X-rays or reports' },
      { ar: 'قول للدكتور على أي أدوية بتاخدها أو أمراض مزمنة', en: 'Tell the dentist about any medicines or long-term conditions' },
      { ar: 'لو عندك قلق من العلاج قول من الأول، وهناخد وقتنا', en: 'If you feel anxious about treatment, say so at the start and we will take our time' },
      { ar: 'تعالى قبل ميعادك بعشر دقايق', en: 'Arrive ten minutes before your appointment' },
    ],
    image: img('1609840114035-3c981b782dfe'),
    doctorIds: ['ahmed-shokry'], consultFee: 300, showPrice: false,
  },
  {
    id: 'derma', slug: 'dermatology-aesthetics', order: 2, featured: true, published: true, pendingConfirmation: false,
    name: { ar: 'الجلدية والتجميل', en: 'Dermatology & Aesthetics' },
    tagline: { ar: 'شكل طبيعي، ودكتورة بتشرح قبل أي إجراء', en: 'A natural look, explained by your doctor before any procedure' },
    intro: {
      ar: 'استشارة كاملة مع الدكتورة بوقتها، تفهمي فيها البشرة والخيارات المناسبة ليكي، ومن غير أي ضغط لإجراء.',
      en: 'A full, unhurried consultation with your doctor to understand your skin and the options that suit you, with no pressure toward any procedure.',
    },
    services: [
      { ar: 'علاج حب الشباب وآثاره', en: 'Acne & acne-scar care' },
      { ar: 'علاج التصبغات والكلف', en: 'Pigmentation & melasma care' },
      { ar: 'حقن الفيلر', en: 'Dermal fillers' },
      { ar: 'نضارة البشرة', en: 'Skin rejuvenation' },
      { ar: 'تساقط الشعر', en: 'Hair-loss care' },
      { ar: 'أمراض الجلد والحساسية', en: 'Medical dermatology & allergies' },
    ],
    faqs: [
      { q: { ar: 'هل الفيلر هيبان مش طبيعي؟', en: 'Will filler look unnatural?' }, a: { ar: 'الدكتورة بتشرح الكمية والمكان المناسب قبل أي حقن، والقرار في الآخر قرارك.', en: 'Your doctor explains the amount and placement before any injection, and the final decision is always yours.' } },
      { q: { ar: 'الاستشارة بتاخد قد إيه؟', en: 'How long is a consultation?' }, a: { ar: 'الوقت الكافي إنك تسألي كل اللي في بالك، من غير استعجال.', en: 'Long enough to ask everything on your mind, without being rushed.' } },
      { q: { ar: 'هل الإجراءات بتتعمل في نفس يوم الاستشارة؟', en: 'Can a procedure happen on the day of the consultation?' }, a: { ar: 'أحيانًا، بس لو انتي مرتاحة وفهمتي كل حاجة. ممكن دايمًا تاخدي وقتك وتحجزي بعدين.', en: 'Sometimes, but only if you feel comfortable and fully informed. You can always take your time and book later.' } },
      { q: { ar: 'الدكتورة ست؟', en: 'Is the doctor a woman?' }, a: { ar: 'أيوه، عيادة الجلدية والتجميل مع د. أميرة.', en: 'Yes. Dermatology and aesthetics are led by Dr. Amira.' } }
    ],
    forWhom: [
      { ar: 'لو عندك حب شباب أو آثاره', en: 'You have acne or acne marks' },
      { ar: 'لو عندك تصبغات أو كلف', en: 'You have pigmentation or melasma' },
      { ar: 'لو بتعاني من تساقط الشعر', en: 'You are dealing with hair loss' },
      { ar: 'لو عايزة نضارة طبيعية من غير مبالغة', en: 'You want natural-looking freshness, nothing overdone' },
      { ar: 'لو عندك حساسية أو مشكلة جلدية محتاجة تشخيص', en: 'You have an allergy or skin condition that needs a diagnosis' },
    ],
    visit: [
      { t: { ar: 'نسمعك الأول', en: 'We listen first' }, d: { ar: 'الدكتورة بتسأل عن روتينك وتاريخك مع البشرة قبل أي حاجة.', en: 'Your doctor asks about your routine and skin history before anything else.' } },
      { t: { ar: 'فحص البشرة', en: 'Skin examination' }, d: { ar: 'فحص دقيق بإضاءة مناسبة عشان التشخيص يبقى صح.', en: 'A careful examination under proper light, so the diagnosis is right.' } },
      { t: { ar: 'الخيارات بصراحة', en: 'Honest options' }, d: { ar: 'بتشرحلك المناسب ليكي والغير مناسب، ومن غير أي ضغط لإجراء.', en: 'You hear what suits you and what does not, with no pressure toward any procedure.' } },
      { t: { ar: 'خطة ومتابعة', en: 'Plan and follow-up' }, d: { ar: 'روتين مكتوب وميعاد متابعة عشان نشوف التحسن مع بعض.', en: 'A written routine and a follow-up visit so we review progress together.' } },
    ],
    prep: [
      { ar: 'تعالي من غير مكياج لو تقدري', en: 'Come without make-up if you can' },
      { ar: 'هاتي أسماء المنتجات اللي بتستخدميها أو صورها', en: 'Bring the names or photos of the products you use' },
      { ar: 'قولي للدكتورة لو حامل أو بترضعي', en: 'Tell your doctor if you are pregnant or breastfeeding' },
      { ar: 'هاتي أي تحاليل أو تقارير قديمة', en: 'Bring any previous tests or reports' },
    ],
    image: img('1570172619644-dfd03ed5d881'),
    doctorIds: ['amira'], consultFee: 500, showPrice: false,
  },
  {
    id: 'weight', slug: 'weight-management', order: 3, featured: true, published: true, pendingConfirmation: false,
    name: { ar: 'السمنة والتخسيس', en: 'Weight Management' },
    tagline: { ar: 'برنامج بمتابعة دكتورة، مش حل سريع', en: 'A doctor-led programme, not a quick fix' },
    intro: {
      ar: 'تقييم طبي كامل، ونظام غذائي مناسب لحياتك، ومتابعة منتظمة مع الدكتورة. الخطة بتتعمل ليك انت مش لحد غيرك.',
      en: 'A full medical assessment, an eating plan that fits your life, and regular follow-up with your doctor. The plan is built around you.',
    },
    services: [
      { ar: 'تقييم طبي وتحاليل', en: 'Medical assessment & tests' },
      { ar: 'نظام غذائي مخصص', en: 'Personalised nutrition plan' },
      { ar: 'برامج تخسيس بإشراف طبي', en: 'Medically supervised programmes' },
      { ar: 'متابعة دورية', en: 'Regular follow-up' },
      { ar: 'تخسيس بعد الولادة', en: 'Post-pregnancy weight care' },
    ],
    faqs: [
      { q: { ar: 'هل فيه أضرار للحقن؟', en: 'Are injections safe?' }, a: { ar: 'الدكتورة بتقيّم حالتك الأول وبتشرحلك بصراحة إذا كانت مناسبة ليك ولا لأ، وإيه البدائل.', en: 'Your doctor assesses you first and tells you honestly whether they suit you, and what the alternatives are.' } },
      { q: { ar: 'هل لازم أمشي على رجيم قاسي؟', en: 'Do I need a strict diet?' }, a: { ar: 'لأ. النظام بيتعمل على أكلك وروتينك عشان تقدر تكمل عليه.', en: 'No. Your plan is built around your food and routine so you can keep it up.' } },
      { q: { ar: 'هخس كام كيلو في الشهر؟', en: 'How much will I lose per month?' }, a: { ar: 'بيختلف من شخص للتاني. الدكتورة بتحط معاك هدف واقعي بعد التقييم، ومش بنوعد بأرقام قبل ما نشوفك.', en: 'It differs from person to person. Your doctor sets a realistic goal after your assessment; we do not promise numbers before we see you.' } },
      { q: { ar: 'المتابعة بتكون كل قد إيه؟', en: 'How often are follow-ups?' }, a: { ar: 'عادة كل أسبوعين في الأول، وبعدين حسب تقدمك.', en: 'Usually every two weeks at first, then according to your progress.' } }
    ],
    forWhom: [
      { ar: 'لو جربت أنظمة كتير ومكملتش', en: 'You have tried many diets and could not keep them up' },
      { ar: 'لو عايز تخس بمتابعة طبية', en: 'You want to lose weight with medical follow-up' },
      { ar: 'لو وزنك زاد بعد الحمل', en: 'Your weight changed after pregnancy' },
      { ar: 'لو عندك سكر أو ضغط والدكتور نصحك تخس', en: 'You have diabetes or blood pressure and were advised to lose weight' },
      { ar: 'لو عايز نظام يناسب شغلك وأكل البيت', en: 'You want a plan that fits your work and home cooking' },
    ],
    visit: [
      { t: { ar: 'تقييم طبي', en: 'Medical assessment' }, d: { ar: 'قياسات وتاريخ مرضي، والتحاليل لو محتاجها.', en: 'Measurements, medical history, and tests if you need them.' } },
      { t: { ar: 'هدف واقعي', en: 'A realistic goal' }, d: { ar: 'بنتفق على هدف تقدر توصله وتحافظ عليه.', en: 'We agree a goal you can reach and keep.' } },
      { t: { ar: 'نظام على مقاسك', en: 'A plan that fits you' }, d: { ar: 'نظام مبني على أكلك وروتينك، مش ورقة عامة.', en: 'A plan built on your food and routine, not a generic sheet.' } },
      { t: { ar: 'متابعة منتظمة', en: 'Regular follow-up' }, d: { ar: 'زيارات متابعة نعدّل فيها الخطة على حسب تقدمك.', en: 'Follow-up visits where the plan is adjusted to your progress.' } },
    ],
    prep: [
      { ar: 'هات أي تحاليل عملتها في آخر ٦ شهور', en: 'Bring any tests from the last six months' },
      { ar: 'اكتب أكلك في يوم عادي', en: 'Write down what you eat on a typical day' },
      { ar: 'هات أسماء أي أدوية بتاخدها', en: 'Bring the names of any medicines you take' },
      { ar: 'البس لبس مريح عشان القياسات', en: 'Wear comfortable clothes for measurements' },
    ],
    image: img('1490645935967-10de6ba17061'),
    doctorIds: ['yasmin'], consultFee: 500, showPrice: false,
  },
  {
    id: 'pediatrics', slug: 'pediatrics', order: 4, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'طب الأطفال', en: 'Paediatrics' },
    tagline: { ar: 'رعاية هادية لأغلى ما عندك', en: 'Calm care for the ones who matter most' },
    intro: { ar: 'متابعة نمو، تطعيمات، وكشف أطفال في مكان هادي ومريح للطفل وللأهل.', en: 'Growth checks, vaccinations and consultations in a space that is calm for children and parents alike.' },
    services: [{ ar: 'كشف ومتابعة نمو', en: 'Check-ups & growth monitoring' }, { ar: 'التطعيمات', en: 'Vaccinations' }, { ar: 'حساسية الأطفال', en: 'Paediatric allergies' }],
    faqs: [], image: img('1584515933487-779824d29309'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'internal', slug: 'internal-medicine', order: 5, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'الباطنة', en: 'Internal Medicine' },
    tagline: { ar: 'صورة كاملة لصحتك في زيارة واحدة', en: 'A complete picture of your health in one visit' },
    intro: { ar: 'تشخيص ومتابعة الضغط والسكر والجهاز الهضمي، مع معمل وأشعة جوه نفس المركز.', en: 'Diagnosis and follow-up for blood pressure, diabetes and digestive health, with lab and imaging under the same roof.' },
    services: [{ ar: 'الضغط والسكر', en: 'Blood pressure & diabetes' }, { ar: 'الجهاز الهضمي', en: 'Digestive health' }, { ar: 'فحص شامل', en: 'Executive check-up' }],
    faqs: [], image: img('1538108149393-fbbd81895907'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'gyn', slug: 'gynecology', order: 6, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'النسا والتوليد', en: 'Obstetrics & Gynaecology' },
    tagline: { ar: 'خصوصية ورعاية في كل مرحلة', en: 'Privacy and care at every stage' },
    intro: { ar: 'متابعة حمل، صحة المرأة، وكشف دوري في جو من الخصوصية والاحترام.', en: 'Pregnancy follow-up, women’s health and routine screening with privacy and respect.' },
    services: [{ ar: 'متابعة الحمل', en: 'Pregnancy follow-up' }, { ar: 'صحة المرأة', en: "Women's health" }, { ar: 'سونار', en: 'Ultrasound' }],
    faqs: [], image: img('1612531386530-97286d97c2d2'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'ortho', slug: 'orthopedics', order: 7, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'العظام', en: 'Orthopaedics' },
    tagline: { ar: 'حركة أسهل، وخطة واضحة', en: 'Easier movement, with a clear plan' },
    intro: { ar: 'آلام المفاصل والظهر وإصابات الملاعب، بتشخيص دقيق وأشعة جوه المركز.', en: 'Joint and back pain and sports injuries, with precise diagnosis and in-house imaging.' },
    services: [{ ar: 'آلام المفاصل والظهر', en: 'Joint & back pain' }, { ar: 'إصابات الملاعب', en: 'Sports injuries' }, { ar: 'هشاشة العظام', en: 'Bone density care' }],
    faqs: [], image: img('1530497610245-94d3c16cda28'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'ent', slug: 'ent', order: 8, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'الأنف والأذن والحنجرة', en: 'Ear, Nose & Throat' },
    tagline: { ar: 'تنفس أسهل ونوم أهدى', en: 'Easier breathing, calmer sleep' },
    intro: { ar: 'الجيوب الأنفية، اللوز، والسمع، للكبار والأطفال.', en: 'Sinus, tonsil and hearing care for adults and children.' },
    services: [{ ar: 'الجيوب الأنفية', en: 'Sinus care' }, { ar: 'اللوز واللحمية', en: 'Tonsils & adenoids' }, { ar: 'فحص السمع', en: 'Hearing assessment' }],
    faqs: [], image: img('1606811971618-4486d14f3f99'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'physio', slug: 'physiotherapy', order: 9, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'العلاج الطبيعي', en: 'Physiotherapy' },
    tagline: { ar: 'جلسات بخطة، ومتابعة لكل تقدم', en: 'Planned sessions, with every step of progress tracked' },
    intro: { ar: 'تأهيل بعد الإصابات والعمليات، وعلاج آلام الرقبة والظهر بجلسات منتظمة.', en: 'Rehabilitation after injury or surgery, and structured care for neck and back pain.' },
    services: [{ ar: 'تأهيل بعد الإصابة', en: 'Post-injury rehab' }, { ar: 'آلام الرقبة والظهر', en: 'Neck & back pain' }, { ar: 'تأهيل رياضي', en: 'Sports rehab' }],
    faqs: [], image: img('1544161515-4ab6ce6db874'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'cardio', slug: 'cardiology', order: 10, featured: false, published: false, pendingConfirmation: true,
    name: { ar: 'القلب والأوعية', en: 'Cardiology' },
    tagline: { ar: 'اطمئنان على القلب بخطوات واضحة', en: 'Peace of mind for your heart, step by step' },
    intro: { ar: 'رسم قلب، إيكو، ومتابعة الضغط مع استشاري قلب.', en: 'ECG, echo and blood-pressure follow-up with a consultant cardiologist.' },
    services: [{ ar: 'رسم قلب', en: 'ECG' }, { ar: 'إيكو على القلب', en: 'Echocardiography' }, { ar: 'متابعة الضغط', en: 'Hypertension follow-up' }],
    faqs: [], image: img('1530026405186-ed1f139313f8'), doctorIds: [], consultFee: null, showPrice: false,
  },
]

export const seedDoctors: Doctor[] = [
  {
    id: 'ahmed-shokry', specialtyId: 'dental', photo: '', onCamera: true, published: true, pendingConfirmation: false, days: [0, 1, 2, 3, 4, 6],
    name: { ar: 'د. أحمد شكري', en: 'Dr. Ahmed Shokry' },
    title: { ar: 'طبيب أسنان · مؤسس المركز', en: 'Dentist · Founder' },
    bio: { ar: 'أسس المركز على فكرة بسيطة: المريض يعرف خطته وسعره قبل ما يبدأ.', en: 'Founded the center on a simple idea: every patient should know their plan and cost before they begin.' },
  },
  {
    id: 'amira', specialtyId: 'derma', photo: '', onCamera: true, published: true, pendingConfirmation: true, days: [0, 2, 4],
    name: { ar: 'د. أميرة', en: 'Dr. Amira' },
    title: { ar: 'جلدية وتجميل', en: 'Dermatology & Aesthetics' },
    bio: { ar: 'بتشرح لكل مريضة الخيارات بصراحة قبل أي إجراء.', en: 'Talks every patient through their options honestly before any procedure.' },
  },
  {
    id: 'yasmin', specialtyId: 'weight', photo: '', onCamera: true, published: true, pendingConfirmation: true, days: [1, 3, 6],
    name: { ar: 'د. ياسمين', en: 'Dr. Yasmin' },
    title: { ar: 'السمنة والتخسيس', en: 'Weight Management' },
    bio: { ar: 'برامج بمتابعة طبية منتظمة، مبنية على حياة كل مريض.', en: 'Medically supervised programmes built around each patient’s life.' },
  },
]

export const seedSettings: Settings = {
  brandName: { ar: 'مركز Insta care الطبي · المقطم', en: 'Insta care Medical Center · Mokattam' },
  phone: '',
  whatsapp: '',
  address: { ar: 'الهضبة الوسطى، المقطم، القاهرة', en: 'El Hadaba El Wosta, Mokattam, Cairo' },
  mapUrl: 'https://maps.google.com/?q=Mokattam+El+Hadaba+El+Wosta',
  hours: { ar: 'المواعيد هتتعلن قريب', en: 'Opening hours announced soon' },
  openingDate: '2027-01-01',
  announcement: { ar: 'الافتتاح ١ يناير ٢٠٢٧ · احجز ميعادك من دلوقتي', en: 'Opening 1 January 2027 · Reserve your appointment now' },
  showAnnouncement: true,
  instagram: '', facebook: '', tiktok: '',
}

export const seedReviews: Review[] = []

const names = ['منى عبد الرحمن', 'كريم السيد', 'نهى فؤاد', 'عمر حسني', 'ريم مصطفى', 'هشام عادل', 'سلمى رأفت', 'ياسر جمال', 'دينا ممدوح', 'مازن طارق', 'لبنى سامي', 'شريف ناجي']
const sources = ['إعلان أسنان', 'إعلان جلدية', 'إعلان تخسيس', 'Google', 'تحويل داخلي', 'ترشيح', 'بوست / Reel', 'الموقع']
const rnd = (n: number, seed: number) => Math.abs(Math.floor(Math.sin(seed * 9301 + 49297) * 233280)) % n

/** Demo data so the dashboard is not empty. "Reset demo data" in Settings clears it. */
export function demoBookings(): Booking[] {
  const out: Booking[] = []
  const base = new Date('2027-01-01T09:00:00')
  const spec = ['dental', 'dental', 'derma', 'derma', 'weight', 'weight', 'internal', 'pediatrics', 'gyn', 'ortho']
  const statuses: Booking['status'][] = ['confirmed', 'attended', 'attended', 'new', 'no_show', 'attended', 'cancelled', 'confirmed']
  for (let i = 0; i < 36; i++) {
    const d = new Date(base.getTime() + rnd(28, i) * 864e5)
    out.push({
      id: 'b' + i, createdAt: new Date(d.getTime() - 2 * 864e5).toISOString(),
      name: names[rnd(names.length, i + 3)], phone: '01' + (100000000 + rnd(899999999, i)).toString().slice(0, 9),
      specialtyId: spec[rnd(spec.length, i + 7)], date: d.toISOString().slice(0, 10),
      slot: ['11:00', '12:30', '14:00', '17:00', '18:30', '20:00'][rnd(6, i + 1)],
      firstVisit: rnd(3, i) > 0, source: sources[rnd(sources.length, i + 11)],
      status: statuses[rnd(statuses.length, i + 5)], reminderSent: rnd(2, i) === 1,
    })
  }
  return out
}

export function demoEnquiries(): Enquiry[] {
  const out: Enquiry[] = []
  const base = new Date('2027-01-01T10:00:00')
  const spec = ['dental', 'derma', 'derma', 'weight', 'weight', 'dental', 'internal']
  const outcomes: Enquiry['outcome'][] = ['booked', 'booked', 'awaiting', 'price', 'no_reply', 'booked', 'time', 'not_interested']
  for (let i = 0; i < 48; i++) {
    const oc = outcomes[rnd(outcomes.length, i + 2)]
    out.push({
      id: 'e' + i, createdAt: new Date(base.getTime() + rnd(28, i + 4) * 864e5 + rnd(10, i) * 36e5).toISOString(),
      name: names[rnd(names.length, i + 9)], phone: '01' + (100000000 + rnd(899999999, i + 2)).toString().slice(0, 9),
      specialtyId: spec[rnd(spec.length, i + 6)], source: sources[rnd(sources.length, i + 13)], firstTime: rnd(4, i) > 0,
      responseMinutes: [2, 4, 6, 9, 12, 18, 25][rnd(7, i + 8)], outcome: oc, booked: oc === 'booked',
      attended: oc === 'booked' ? rnd(4, i) > 0 : null, followUp24h: rnd(2, i + 1) === 1, reminderDayBefore: oc === 'booked',
      reviewRequested: rnd(3, i) === 0, referralAsked: rnd(3, i + 1) === 0,
    })
  }
  return out
}
