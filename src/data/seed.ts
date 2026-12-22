import type { Booking, Doctor, Enquiry, Package, Review, Settings, Specialty } from './types'

/** Local, on-brand images shipped in public/images. */
const local = (name: string) => `${import.meta.env.BASE_URL}images/${name}.webp`

/** Generated on-brand imagery until the 17–18 Dec filming days deliver real photos of the center. */
export const IMAGES = {
  heroCorridor: local('corridor'),
  reception: local('reception'),
  lounge: local('lounge'),
  lab: local('lab'),
  consult: local('consult'),
  /** Transparent cut-out of the medical team for the home banner. */
  team: local('team-cutout'),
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
    treatments: [
      { t: { ar: 'كشف وتنظيف وتلميع', en: 'Check-up, cleaning & polishing' }, d: { ar: 'فحص كامل للأسنان واللثة، وإزالة الجير والتصبغات السطحية، ونصايح للعناية في البيت.', en: 'A full check of teeth and gums, removal of tartar and surface stains, and advice for care at home.' } },
      { t: { ar: 'الحشو التجميلي', en: 'Aesthetic fillings' }, d: { ar: 'حشو بلون السنة الطبيعي بيرجّع شكلها ووظيفتها بعد التسوس أو الكسر البسيط.', en: 'Tooth-coloured fillings that restore shape and function after decay or a small chip.' } },
      { t: { ar: 'علاج العصب', en: 'Root canal treatment' }, d: { ar: 'لما التسوس يوصل للعصب، بننضف القنوات ونقفلها عشان نحافظ على السنة بدل خلعها.', en: 'When decay reaches the nerve, the canals are cleaned and sealed to save the tooth instead of removing it.' } },
      { t: { ar: 'التيجان والتركيبات', en: 'Crowns & prosthetics' }, d: { ar: 'تيجان وجسور وتركيبات بتحمي السنة الضعيفة أو تعوّض الأسنان الناقصة.', en: 'Crowns, bridges and prosthetics that protect weak teeth or replace missing ones.' } },
      { t: { ar: 'زراعة الأسنان', en: 'Dental implants' }, d: { ar: 'تعويض السنة المفقودة بدعامة ثابتة في الفك. الخطة وعدد الزيارات بيتحددوا بعد الأشعة.', en: 'A fixed post in the jaw replaces a missing tooth. The plan and number of visits are set after an X-ray.' } },
      { t: { ar: 'تقويم الأسنان', en: 'Orthodontics' }, d: { ar: 'تقويم لترتيب الأسنان وتحسين العضة للكبار والصغار، بخطة ومتابعة دورية.', en: 'Braces to align teeth and improve the bite for adults and children, with a plan and regular reviews.' } },
      { t: { ar: 'تبييض الأسنان', en: 'Teeth whitening' }, d: { ar: 'تفتيح لون الأسنان تحت إشراف الدكتور بعد التأكد إن الأسنان واللثة سليمة.', en: 'Lightening tooth colour under the dentist’s supervision once teeth and gums are confirmed healthy.' } },
      { t: { ar: 'أسنان الأطفال', en: 'Children’s dentistry' }, d: { ar: 'زيارات هادية للأطفال، ووقاية من التسوس، وعلاج بلطف وشرح لكل خطوة.', en: 'Calm visits for children, cavity prevention, and gentle treatment with every step explained.' } },
    ],
    why: [
      { t: { ar: 'خطة مكتوبة بالسعر', en: 'A written, priced plan' }, d: { ar: 'بتعرف كل خطوة وتكلفتها قبل ما تبدأ.', en: 'You see every step and its cost before you start.' } },
      { t: { ar: 'أشعة في نفس المكان', en: 'X-ray on site' }, d: { ar: 'مش هتلف على مكان تاني عشان أشعة.', en: 'No trip elsewhere for an X-ray.' } },
      { t: { ar: 'صاحب المركز دكتور أسنان', en: 'Led by our founding dentist' }, d: { ar: 'العيادة مع د. أحمد شكري مؤسس المركز.', en: 'The clinic is led by Dr. Ahmed Shokry, the center’s founder.' } },
    ],
    aftercare: [
      { ar: 'بعد الحشو، استنى لحد ما البنج يروح قبل الأكل', en: 'After a filling, wait for the numbness to wear off before eating' },
      { ar: 'بعد التنظيف ممكن يبقى فيه حساسية بسيطة يوم أو اتنين', en: 'Mild sensitivity for a day or two after cleaning is normal' },
      { ar: 'لو حسيت بألم مستمر أو تورم، كلمنا على طول', en: 'If pain persists or there is swelling, contact us straight away' },
      { ar: 'التزم بمواعيد المتابعة اللي في خطتك', en: 'Keep the follow-up visits in your plan' },
    ],
    image: local('dental'),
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
    treatments: [
      { t: { ar: 'حب الشباب وآثاره', en: 'Acne & acne marks' }, d: { ar: 'تشخيص نوع حب الشباب وسببه، وخطة علاج وروتين يومي مناسب لبشرتك، مع متابعة.', en: 'Diagnosing the type and cause of acne, then a treatment plan and daily routine that suit your skin, with follow-up.' } },
      { t: { ar: 'التصبغات والكلف', en: 'Pigmentation & melasma' }, d: { ar: 'تحديد سبب التصبغ وخطة علاج وحماية من الشمس، لأن الكلف محتاج صبر ومتابعة.', en: 'Finding the cause of pigmentation, with a treatment and sun-protection plan, since melasma needs patience and follow-up.' } },
      { t: { ar: 'حقن الفيلر', en: 'Dermal fillers' }, d: { ar: 'لاستعادة الامتلاء أو تحديد الملامح بشكل طبيعي، بعد شرح الكمية والمكان قبل الحقن.', en: 'To restore volume or define features naturally, after the amount and placement are explained first.' } },
      { t: { ar: 'نضارة البشرة', en: 'Skin rejuvenation' }, d: { ar: 'جلسات وروتين بيحسّنوا ملمس البشرة وإشراقها حسب احتياجك.', en: 'Sessions and a routine to improve skin texture and glow, matched to your needs.' } },
      { t: { ar: 'تساقط الشعر', en: 'Hair-loss care' }, d: { ar: 'بندوّر على السبب، وممكن نطلب تحاليل، وبعدين خطة علاج ومتابعة.', en: 'We look for the cause, may request tests, then set a treatment and follow-up plan.' } },
      { t: { ar: 'أمراض الجلد والحساسية', en: 'Medical dermatology & allergies' }, d: { ar: 'تشخيص وعلاج الإكزيما والحساسية والالتهابات الجلدية ومشاكل الأظافر.', en: 'Diagnosis and treatment of eczema, allergies, skin infections and nail problems.' } },
    ],
    why: [
      { t: { ar: 'دكتورة ست', en: 'A woman doctor' }, d: { ar: 'عيادة الجلدية والتجميل مع د. أميرة.', en: 'The clinic is led by Dr. Amira.' } },
      { t: { ar: 'من غير ضغط', en: 'No pressure' }, d: { ar: 'بنشرح الخيارات، والقرار دايمًا قرارك.', en: 'We explain the options; the decision is always yours.' } },
      { t: { ar: 'شكل طبيعي', en: 'A natural look' }, d: { ar: 'هدفنا إنك تبان انت، بس مرتاحة أكتر.', en: 'Our aim is for you to look like yourself, only more at ease.' } },
    ],
    aftercare: [
      { ar: 'استخدمي واقي الشمس يوميًا، خصوصًا بعد أي جلسة', en: 'Use sunscreen daily, especially after any session' },
      { ar: 'بلاش مكياج أو تقشير لحد ما الدكتورة تقولك', en: 'Avoid make-up and exfoliation until your doctor says so' },
      { ar: 'أي احمرار أو تورم غير متوقع، كلمينا', en: 'Contact us about any unexpected redness or swelling' },
      { ar: 'كمّلي الروتين اللي في خطتك حتى لو حسيتي بتحسن', en: 'Keep up the routine in your plan, even once things improve' },
    ],
    image: local('derma'),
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
    treatments: [
      { t: { ar: 'تقييم طبي وتحاليل', en: 'Medical assessment & tests' }, d: { ar: 'قياسات وتاريخ مرضي، وتحاليل لو محتاجها، عشان نفهم الأسباب قبل أي خطة.', en: 'Measurements, medical history and tests if needed, to understand the causes before any plan.' } },
      { t: { ar: 'نظام غذائي مخصص', en: 'Personalised nutrition plan' }, d: { ar: 'نظام مبني على أكلك ومواعيدك وميزانيتك، مش ورقة واحدة للكل.', en: 'A plan built on your food, schedule and budget, not one sheet for everyone.' } },
      { t: { ar: 'برامج بإشراف طبي', en: 'Medically supervised programmes' }, d: { ar: 'برامج بمتابعة الدكتورة، تتعدل حسب حالتك الصحية وتقدمك.', en: 'Programmes followed by your doctor and adjusted to your health and progress.' } },
      { t: { ar: 'متابعة دورية', en: 'Regular follow-up' }, d: { ar: 'زيارات منتظمة نقيس فيها التقدم ونعدّل الخطة.', en: 'Regular visits to measure progress and adjust the plan.' } },
      { t: { ar: 'بعد الولادة', en: 'After pregnancy' }, d: { ar: 'خطة مناسبة للفترة بعد الولادة والرضاعة، بإشراف طبي.', en: 'A plan suited to life after birth and breastfeeding, under medical supervision.' } },
    ],
    why: [
      { t: { ar: 'دكتورة متابعة معاك', en: 'A doctor who follows you' }, d: { ar: 'د. ياسمين بتتابع معاك بنفسها، مش مجرد نظام مكتوب على ورقة.', en: 'Dr. Yasmin follows your progress herself. It is more than a printed diet.' } },
      { t: { ar: 'بدون وعود سحرية', en: 'No magic promises' }, d: { ar: 'هدف واقعي تقدر توصله وتحافظ عليه.', en: 'A realistic goal you can reach and keep.' } },
      { t: { ar: 'تحاليل في نفس المكان', en: 'Tests on site' }, d: { ar: 'المعمل في نفس المركز.', en: 'The lab is in the same center.' } },
    ],
    aftercare: [
      { ar: 'اكتب أكلك يوميًا في الأسابيع الأولى', en: 'Log your meals daily in the first weeks' },
      { ar: 'اشرب مية كفاية ونام كويس', en: 'Drink enough water and sleep well' },
      { ar: 'متوقفش أي دوا من غير ما تسأل دكتورك', en: 'Never stop a medicine without asking your doctor' },
      { ar: 'التزم بمواعيد المتابعة حتى لو الوزن ثابت', en: 'Keep follow-ups even when the scale stays still' },
    ],
    image: local('weight'),
    doctorIds: ['yasmin'], consultFee: 500, showPrice: false,
  },
  {
    id: 'pediatrics', slug: 'pediatrics', order: 4, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'طب الأطفال', en: 'Paediatrics' },
    tagline: { ar: 'رعاية هادية لأغلى ما عندك', en: 'Calm care for the ones who matter most' },
    intro: { ar: 'متابعة نمو، تطعيمات، وكشف أطفال في مكان هادي ومريح للطفل وللأهل.', en: 'Growth checks, vaccinations and consultations in a space that is calm for children and parents alike.' },
    services: [{ ar: 'كشف ومتابعة نمو', en: 'Check-ups & growth monitoring' }, { ar: 'التطعيمات', en: 'Vaccinations' }, { ar: 'حساسية الأطفال', en: 'Paediatric allergies' }],
    forWhom: [
      { ar: 'لو طفلك محتاج متابعة نمو دورية', en: 'Your child is due a regular growth check' },
      { ar: 'لو ميعاد تطعيم قرّب', en: 'A vaccination is coming up' },
      { ar: 'لو عنده سخونية أو كحة أو تعب مستمر', en: 'Your child has a fever, a cough or feels unwell for days' },
      { ar: 'لو بتشك في حساسية من أكل أو غيره', en: 'You suspect an allergy to food or something else' },
    ],
    faqs: [], image: local('pediatrics'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'internal', slug: 'internal-medicine', order: 5, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'الباطنة', en: 'Internal Medicine' },
    tagline: { ar: 'صورة كاملة لصحتك في زيارة واحدة', en: 'A complete picture of your health in one visit' },
    intro: { ar: 'تشخيص ومتابعة الضغط والسكر والجهاز الهضمي، مع معمل وأشعة جوه نفس المركز.', en: 'Diagnosis and follow-up for blood pressure, diabetes and digestive health, with lab and imaging under the same roof.' },
    services: [{ ar: 'الضغط والسكر', en: 'Blood pressure & diabetes' }, { ar: 'الجهاز الهضمي', en: 'Digestive health' }, { ar: 'فحص شامل', en: 'Executive check-up' }],
    forWhom: [
      { ar: 'لو عندك ضغط أو سكر ومحتاج متابعة', en: 'You have high blood pressure or diabetes and need follow-up' },
      { ar: 'لو بتعاني من مشاكل في المعدة أو القولون', en: 'You have stomach or bowel trouble' },
      { ar: 'لو حاسس بإرهاق مستمر ومش عارف سببه', en: 'You feel constantly tired and do not know why' },
      { ar: 'لو عايز تطمن على صحتك بفحص شامل', en: 'You want a full check-up for peace of mind' },
    ],
    faqs: [], image: local('internal'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'gyn', slug: 'gynecology', order: 6, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'النسا والتوليد', en: 'Obstetrics & Gynaecology' },
    tagline: { ar: 'خصوصية ورعاية في كل مرحلة', en: 'Privacy and care at every stage' },
    intro: { ar: 'متابعة حمل، صحة المرأة، وكشف دوري في جو من الخصوصية والاحترام.', en: 'Pregnancy follow-up, women’s health and routine screening with privacy and respect.' },
    services: [{ ar: 'متابعة الحمل', en: 'Pregnancy follow-up' }, { ar: 'صحة المرأة', en: "Women's health" }, { ar: 'سونار', en: 'Ultrasound' }],
    forWhom: [
      { ar: 'لو حامل ومحتاجة متابعة منتظمة', en: 'You are pregnant and need regular follow-up' },
      { ar: 'لو بتخططي لحمل', en: 'You are planning a pregnancy' },
      { ar: 'لو الدورة مش منتظمة أو مؤلمة', en: 'Your periods are irregular or painful' },
      { ar: 'لو محتاجة كشف دوري للاطمئنان', en: 'You are due a routine check' },
    ],
    faqs: [], image: local('gyn'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'ortho', slug: 'orthopedics', order: 7, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'العظام', en: 'Orthopaedics' },
    tagline: { ar: 'حركة أسهل، وخطة واضحة', en: 'Easier movement, with a clear plan' },
    intro: { ar: 'آلام المفاصل والظهر وإصابات الملاعب، بتشخيص دقيق وأشعة جوه المركز.', en: 'Joint and back pain and sports injuries, with precise diagnosis and in-house imaging.' },
    services: [{ ar: 'آلام المفاصل والظهر', en: 'Joint & back pain' }, { ar: 'إصابات الملاعب', en: 'Sports injuries' }, { ar: 'هشاشة العظام', en: 'Bone density care' }],
    forWhom: [
      { ar: 'لو عندك ألم في الركبة أو الكتف أو الظهر', en: 'You have knee, shoulder or back pain' },
      { ar: 'لو اتصبت وانت بتلعب رياضة', en: 'You were injured playing sport' },
      { ar: 'لو الحركة بقت أصعب من الأول', en: 'Moving has become harder than it used to be' },
      { ar: 'لو عايز تطمن على صحة عظامك', en: 'You want to check on your bone health' },
    ],
    faqs: [], image: local('ortho'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'ent', slug: 'ent', order: 8, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'الأنف والأذن والحنجرة', en: 'Ear, Nose & Throat' },
    tagline: { ar: 'تنفس أسهل ونوم أهدى', en: 'Easier breathing, calmer sleep' },
    intro: { ar: 'الجيوب الأنفية، اللوز، والسمع، للكبار والأطفال.', en: 'Sinus, tonsil and hearing care for adults and children.' },
    services: [{ ar: 'الجيوب الأنفية', en: 'Sinus care' }, { ar: 'اللوز واللحمية', en: 'Tonsils & adenoids' }, { ar: 'فحص السمع', en: 'Hearing assessment' }],
    forWhom: [
      { ar: 'لو عندك جيوب أنفية أو انسداد متكرر', en: 'You have sinus trouble or frequent congestion' },
      { ar: 'لو اللوز بتلتهب كتير', en: 'You get tonsillitis often' },
      { ar: 'لو سمعك قل أو عندك طنين', en: 'Your hearing has dropped or your ears ring' },
      { ar: 'لو طفلك بيشخر أو بيتنفس من بقه', en: 'Your child snores or breathes through the mouth' },
    ],
    faqs: [], image: local('ent'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'physio', slug: 'physiotherapy', order: 9, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'العلاج الطبيعي', en: 'Physiotherapy' },
    tagline: { ar: 'جلسات بخطة، ومتابعة لكل تقدم', en: 'Planned sessions, with every step of progress tracked' },
    intro: { ar: 'تأهيل بعد الإصابات والعمليات، وعلاج آلام الرقبة والظهر بجلسات منتظمة.', en: 'Rehabilitation after injury or surgery, and structured care for neck and back pain.' },
    services: [{ ar: 'تأهيل بعد الإصابة', en: 'Post-injury rehab' }, { ar: 'آلام الرقبة والظهر', en: 'Neck & back pain' }, { ar: 'تأهيل رياضي', en: 'Sports rehab' }],
    forWhom: [
      { ar: 'لو خارج من عملية أو كسر ومحتاج تأهيل', en: 'You are recovering from surgery or a fracture' },
      { ar: 'لو عندك ألم في الرقبة أو الظهر', en: 'You have neck or back pain' },
      { ar: 'لو عايز ترجع للرياضة بعد إصابة', en: 'You want to return to sport after an injury' },
      { ar: 'لو قعدتك قدام المكتب تعباك', en: 'Long hours at a desk are causing you pain' },
    ],
    faqs: [], image: local('physio'), doctorIds: [], consultFee: null, showPrice: false,
  },
  {
    id: 'cardio', slug: 'cardiology', order: 10, featured: false, published: true, pendingConfirmation: true,
    name: { ar: 'القلب والأوعية', en: 'Cardiology' },
    tagline: { ar: 'اطمئنان على القلب بخطوات واضحة', en: 'Peace of mind for your heart, step by step' },
    intro: { ar: 'رسم قلب، إيكو، ومتابعة الضغط.', en: 'ECG, echo and blood-pressure follow-up.' },
    services: [{ ar: 'رسم قلب', en: 'ECG' }, { ar: 'إيكو على القلب', en: 'Echocardiography' }, { ar: 'متابعة الضغط', en: 'Hypertension follow-up' }],
    forWhom: [
      { ar: 'لو ضغطك عالي ومحتاج متابعة', en: 'You have high blood pressure and need follow-up' },
      { ar: 'لو بتحس بخفقان أو نهجان مع المجهود', en: 'You notice palpitations or breathlessness on effort' },
      { ar: 'لو في العيلة تاريخ مع أمراض القلب', en: 'Heart disease runs in your family' },
      { ar: 'لو دكتورك طلب رسم قلب أو إيكو', en: 'Your doctor asked for an ECG or echo' },
    ],
    faqs: [], image: local('cardio'), doctorIds: [], consultFee: null, showPrice: false,
  },
]

export const seedDoctors: Doctor[] = [
  {
    id: 'ahmed-shokry', specialtyId: 'dental', photo: '', onCamera: true, published: true, pendingConfirmation: false, days: [0, 1, 2, 3, 4, 6],
    name: { ar: 'د. أحمد شكري', en: 'Dr. Ahmed Shokry' },
    title: { ar: 'طبيب أسنان · مؤسس المركز', en: 'Dentist · Founder' },
    bio: { ar: 'أسس المركز على فكرة بسيطة: المريض يعرف خطته وسعره قبل ما يبدأ.', en: 'Founded the center on a simple idea: every patient should know their plan and cost before they begin.' },
    about: { ar: 'د. أحمد شكري دكتور أسنان ومؤسس مركز Insta care الطبي في المقطم. فكرة المركز بدأت من عيادته: إن كل مريض يعرف خطته وتكلفتها مكتوبة قبل ما يبدأ، وإن ميعاده يتحترم. في العيادة بياخد وقته في الكشف والشرح، وبيوريك الأشعة، وبيرتب معاك الأولويات على حسب وقتك وميزانيتك.', en: 'Dr. Ahmed Shokry is a dentist and the founder of Insta care Medical Center in Mokattam. The idea for the center began in his own clinic: every patient should know their plan and its cost in writing before they start, and their appointment should be respected. He takes his time to examine and explain, shows you your X-ray, and agrees priorities with you to fit your time and budget.' },
    focus: [
      { ar: 'كشف وخطة علاج شاملة', en: 'Full examination and treatment planning' },
      { ar: 'الحشو التجميلي وعلاج العصب', en: 'Aesthetic fillings and root canal treatment' },
      { ar: 'التيجان والتركيبات', en: 'Crowns and prosthetics' },
      { ar: 'زراعة الأسنان', en: 'Dental implants' },
      { ar: 'تبييض الأسنان', en: 'Teeth whitening' },
    ],
  },
  {
    id: 'amira', specialtyId: 'derma', photo: '', onCamera: true, published: true, pendingConfirmation: true, days: [0, 2, 4],
    name: { ar: 'د. أميرة', en: 'Dr. Amira' },
    title: { ar: 'جلدية وتجميل', en: 'Dermatology & Aesthetics' },
    bio: { ar: 'بتشرح لكل مريضة الخيارات بصراحة قبل أي إجراء.', en: 'Talks every patient through their options honestly before any procedure.' },
    about: { ar: 'د. أميرة بتقود عيادة الجلدية والتجميل في المركز. أسلوبها إنها تسمع الأول وتفهم روتينك وتاريخك مع بشرتك، وبعدين تشرحلك الخيارات بصراحة، المناسب ليكي والغير مناسب، من غير أي ضغط لإجراء. هدفها شكل طبيعي يشبهك.', en: 'Dr. Amira leads the dermatology & aesthetics clinic at the center. She listens first, to understand your routine and your skin’s history, then explains your options honestly, what suits you and what does not, with no pressure toward any procedure. Her aim is a natural look that is still you.' },
    focus: [
      { ar: 'حب الشباب وآثاره', en: 'Acne and acne marks' },
      { ar: 'التصبغات والكلف', en: 'Pigmentation and melasma' },
      { ar: 'الفيلر ونضارة البشرة', en: 'Fillers and skin rejuvenation' },
      { ar: 'تساقط الشعر', en: 'Hair loss' },
      { ar: 'أمراض الجلد والحساسية', en: 'Skin conditions and allergies' },
    ],
  },
  {
    id: 'yasmin', specialtyId: 'weight', photo: '', onCamera: true, published: true, pendingConfirmation: true, days: [1, 3, 6],
    name: { ar: 'د. ياسمين', en: 'Dr. Yasmin' },
    title: { ar: 'السمنة والتخسيس', en: 'Weight Management' },
    bio: { ar: 'برامج بمتابعة طبية منتظمة، مبنية على حياة كل مريض.', en: 'Medically supervised programmes built around each patient’s life.' },
    about: { ar: 'د. ياسمين بتقود عيادة السمنة والتخسيس. بتبدأ بتقييم طبي كامل، وبعدين بتبني معاك نظام على أكلك وحياتك الحقيقية، وبتتابعك بانتظام وتعدّل الخطة على حسب تقدمك. مش بتوعد بأرقام قبل ما تشوفك، وبتشتغل على تغيير يستمر.', en: 'Dr. Yasmin leads the weight management clinic. She starts with a full medical assessment, then builds a plan with you around your real food and life, follows you regularly and adjusts the plan as you progress. She never promises numbers before seeing you, and works toward change that lasts.' },
    focus: [
      { ar: 'تقييم طبي وتحاليل', en: 'Medical assessment and tests' },
      { ar: 'أنظمة غذائية مخصصة', en: 'Personalised nutrition plans' },
      { ar: 'برامج تخسيس بإشراف طبي', en: 'Medically supervised programmes' },
      { ar: 'وزن ما بعد الولادة', en: 'Weight after pregnancy' },
      { ar: 'متابعة دورية', en: 'Regular follow-up' },
    ],
  },
]

export const seedPackages: Package[] = [
  {
    id: 'smile-check', order: 1, specialtyIds: ['dental'], featured: true, published: true, pendingConfirmation: true, price: null, showPrice: false,
    name: { ar: 'فحص الابتسامة', en: 'Smile check' },
    tagline: { ar: 'كشف وتنظيف وأشعة وخطة مكتوبة في زيارة واحدة', en: 'Check-up, cleaning, X-ray and a written plan in one visit' },
    items: [{ ar: 'كشف أسنان كامل', en: 'Full dental examination' }, { ar: 'أشعة بانوراما', en: 'Panoramic X-ray' }, { ar: 'تنظيف وتلميع', en: 'Cleaning and polishing' }, { ar: 'خطة علاج مكتوبة بالتكلفة', en: 'Written, priced treatment plan' }],
  },
  {
    id: 'skin-start', order: 2, specialtyIds: ['derma'], featured: false, published: true, pendingConfirmation: true, price: null, showPrice: false,
    name: { ar: 'بداية البشرة', en: 'Skin start' },
    tagline: { ar: 'استشارة كاملة وروتين مكتوب ومتابعة', en: 'Full consultation, a written routine and a follow-up' },
    items: [{ ar: 'استشارة جلدية كاملة', en: 'Full dermatology consultation' }, { ar: 'فحص وتحليل البشرة', en: 'Skin examination and analysis' }, { ar: 'روتين يومي مكتوب', en: 'Written daily routine' }, { ar: 'زيارة متابعة', en: 'Follow-up visit' }],
  },
  {
    id: 'weight-start', order: 3, specialtyIds: ['weight'], featured: false, published: true, pendingConfirmation: true, price: null, showPrice: false,
    name: { ar: 'بداية التخسيس', en: 'Weight start' },
    tagline: { ar: 'تقييم وتحاليل ونظام ومتابعتين', en: 'Assessment, tests, a plan and two follow-ups' },
    items: [{ ar: 'تقييم طبي وقياسات', en: 'Medical assessment and measurements' }, { ar: 'تحاليل أساسية', en: 'Baseline tests' }, { ar: 'نظام غذائي مخصص', en: 'Personalised nutrition plan' }, { ar: 'زيارتين متابعة', en: 'Two follow-up visits' }],
  },
  {
    id: 'glow-smile', order: 4, specialtyIds: ['dental', 'derma'], featured: true, published: true, pendingConfirmation: true, price: null, showPrice: false,
    name: { ar: 'ابتسامة ونضارة', en: 'Smile & glow' },
    tagline: { ar: 'الأسنان والبشرة في نفس اليوم، بمواعيد ورا بعض', en: 'Teeth and skin on the same day, back to back' },
    items: [{ ar: 'كشف وتنظيف أسنان', en: 'Dental check-up and cleaning' }, { ar: 'استشارة جلدية', en: 'Dermatology consultation' }, { ar: 'خطة مكتوبة لكل عيادة', en: 'A written plan from each clinic' }, { ar: 'مواعيد متتالية في نفس اليوم', en: 'Back-to-back appointments on one day' }],
  },
  {
    id: 'new-me', order: 5, specialtyIds: ['weight', 'derma'], featured: false, published: true, pendingConfirmation: true, price: null, showPrice: false,
    name: { ar: 'بداية جديدة', en: 'Fresh start' },
    tagline: { ar: 'تخسيس بمتابعة طبية مع عناية بالبشرة', en: 'Doctor-led weight care alongside skin care' },
    items: [{ ar: 'تقييم طبي وتحاليل', en: 'Medical assessment and tests' }, { ar: 'نظام غذائي مخصص', en: 'Personalised nutrition plan' }, { ar: 'استشارة جلدية', en: 'Dermatology consultation' }, { ar: 'متابعة مشتركة', en: 'Joint follow-up' }],
  },
  {
    id: 'full-checkin', order: 6, specialtyIds: ['dental', 'derma', 'weight'], featured: true, published: true, pendingConfirmation: true, price: null, showPrice: false,
    name: { ar: 'الزيارة الشاملة', en: 'The full visit' },
    tagline: { ar: 'التلات عيادات في يوم واحد، بترتيب يريحك', en: 'All three clinics in one day, arranged around you' },
    items: [{ ar: 'كشف وتنظيف أسنان', en: 'Dental check-up and cleaning' }, { ar: 'استشارة جلدية', en: 'Dermatology consultation' }, { ar: 'تقييم الوزن والتحاليل', en: 'Weight assessment and tests' }, { ar: 'ملف واحد وخطة لكل عيادة', en: 'One file, a plan from each clinic' }],
  },
]

export const seedSettings: Settings = {
  brandName: { ar: 'مركز Insta care الطبي · المقطم', en: 'Insta care Medical Center · Mokattam' },
  phone: '0151 510 1797',
  whatsapp: '0151 510 1797',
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
