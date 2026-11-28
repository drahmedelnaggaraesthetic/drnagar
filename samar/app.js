
(function init(){
const BASE=(function(){try{return new URL("./",document.currentScript.src).href}catch(e){return "/samar/"}})();

window.addEventListener('error',function(e){var v=document.getElementById('vstamp');if(v)v.textContent+=' e:'+String(e.message||'').slice(0,40)+'@'+(e.lineno||0)});
const WA_NUMBER='201210304060';
const BACKEND_URL='';
const AUDIO_HAVE={samar:['o-open','o-privacy','o-q-dialect','o-q-worry','o-q-where','o-loc-egypt','o-loc-away','ci-open','ci-ok','ci-swell','c-egypt-prep','c-egypt-recovery','c-egypt-consultprivacy','c-egypt-branches','c-away-prep','c-away-recovery','c-away-consultprivacy','c-away-travel','q-vaser-what','q-vaser-labs','q-vaser-travel','q-myth-weightloss','q-myth-fatreturn','q-tummy-what','q-tummy-versions','q-tummy-labs','q-tummy-travel','q-rhino-what','q-rhino-packing','q-rhino-flying','q-rhino-functional','q-myth-laser-nose','q-gyno-grades','q-gyno-recovery','q-gyno-privacy','q-facelift-what','q-eyelids','q-facelift-labs','q-facelift-flying','q-endolift-what','q-endolift-labs-recovery','q-endolift-others','q-smoking','q-fasting','q-meds','q-work-gym','q-results-timing','q-garment','q-stay-flyfit','q-online-first','b-handoff','welcome', 'pricing', 'prep', 'vaser', 'rhino', 'gyno', 'recovery', 'travel', 'branches', 'diagnosis', 'fallback', 'tummy', 'facelift', 'endolift', 'redflags', 'consultprivacy', 'myths'],layan:['o-open','o-privacy','o-q-dialect','o-q-worry','o-q-where','o-loc-egypt','o-loc-away','ci-open','ci-ok','ci-swell','c-egypt-prep','c-egypt-recovery','c-egypt-consultprivacy','c-egypt-branches','c-away-prep','c-away-recovery','c-away-consultprivacy','c-away-travel','q-vaser-what','q-vaser-labs','q-vaser-travel','q-myth-weightloss','q-myth-fatreturn','q-tummy-what','q-tummy-versions','q-tummy-labs','q-tummy-travel','q-rhino-what','q-rhino-packing','q-rhino-flying','q-rhino-functional','q-myth-laser-nose','q-gyno-grades','q-gyno-recovery','q-gyno-privacy','q-facelift-what','q-eyelids','q-facelift-labs','q-facelift-flying','q-endolift-what','q-endolift-labs-recovery','q-endolift-others','q-smoking','q-fasting','q-meds','q-work-gym','q-results-timing','q-garment','q-stay-flyfit','q-online-first','b-handoff','welcome', 'pricing', 'prep', 'vaser', 'rhino', 'gyno', 'recovery', 'travel', 'branches', 'diagnosis', 'fallback', 'tummy', 'facelift', 'endolift', 'redflags', 'consultprivacy', 'myths']};

const STR={
 ar:{
  hdrTitle:'مساعد ما قبل الاستشارة', hdrSub:'',
  clear:'مسح', lang:'EN', placeholder:'اكتب سؤالك…',
  disclaimer:'المساعد ده للمعلومات التوعوية العامة بس، ومش بيقدم تشخيص ولا أسعار ولا وصف أدوية، ومش بديل عن الكشف مع الدكتور.',
  handoffT1:'تحويل مباشر لواتساب العيادة', handoffT2:'سؤالك جاهز يتبعت بضغطة واحدة',
  dTitle:'التحويل لواتساب العيادة', dSub:'اختيارين سريعين ورسالتك هتجهز لوحدها',
  dL1:'إنت مهتم بإيه؟', dL2:'إنت فين؟',
  waGo:'ابعت على واتساب', previewEmpty:'اختار إيه اللي مهتم بيه ومكانك عشان تشوف الرسالة…',
  qPre:'سؤالي: ', tag:'عربي',
  interests:['تنسيق القوام / شد البطن','الوجه والرقبة / إندوليفت','تجميل الأنف','التثدي للرجال','حروق وترميم','استفسار عام'],
  locs:['داخل مصر (القاهرة/المحافظات)','من الخليج أو بره مصر'],
  msg:(i,l,q)=>'أهلًا عيادات د. أحمد النجار،\nمجال الاهتمام: '+i+'\nالمكان: '+l+(q?'\nسؤالي: '+q:'')+'\n(اللغة: عربي)'
 },
 en:{
  hdrTitle:'Pre-Consultation Concierge', hdrSub:'',
  clear:'Clear', lang:'عربي', placeholder:'Type your question…',
  disclaimer:'This assistant provides general educational information only. It does not diagnose, quote prices, or prescribe, and it is not a substitute for a medical examination.',
  handoffT1:'Transfer to Clinic WhatsApp', handoffT2:'Your question is ready to send in one tap',
  dTitle:'Transfer to Clinic WhatsApp', dSub:'Two quick picks and your message is ready',
  dL1:'Area of interest', dL2:'Your location',
  waGo:'Send via WhatsApp', previewEmpty:'Pick an interest and your location to preview the message…',
  qPre:'My question: ', tag:'English',
  interests:['Body contouring / Tummy tuck','Face & neck / Endolift','Rhinoplasty','Gynecomastia','Burns & reconstruction','General inquiry'],
  locs:['Inside Egypt (Cairo/other)','Gulf / outside Egypt'],
  msg:(i,l,q)=>"Hello Dr. Ahmed Elnagar's clinics,\nArea of interest: "+i+'\nLocation: '+l+(q?'\nMy question: '+q:'')+'\n(Language: English)'
 }
};
const KB=[{
 id:'welcome',
 ar:'أهلًا بحضرتك في عيادات د. أحمد النجار. أنا ليان، مساعدة العيادة، وأقدر أساعدك بمعلومات معتمدة عن التحضير قبل الإجراء، وفترة التعافي، وترتيبات السفر لمرضانا من الخليج وبره مصر، وعناوين الفروع. خد بالك: أنا مبشخّصش ومبديش أسعار، ولو محتاج كشف أو سعر هحوّلك على طول لواتساب العيادة.',
 en:'Welcome to Dr. Ahmed Elnagar’s clinics. I am Layan, the clinic assistant, and I provide clinic-approved guidance on pre-op preparation, recovery timelines, travel planning for Gulf/international patients, and clinic locations. Note: I do not diagnose or quote prices—I can connect you directly to our Clinic WhatsApp for personalized evaluation.'
},
{
 id:'vaser',
 chip:{ar:'نحت القوام بالفيزر',en:'4D VASER Contouring'},
 kws:['فيزر','نحت','شفط','تنسيق القوام','نحت القوام','دهون','بطن واجناب','vaser','lipo','liposuction','contouring','fat'],
 ar:'نحت القوام عندنا بيتم بالفيزر رباعي الأبعاد (4D VASER): تقنية بتستهدف الدهون بدقة وبيتحافظ على الأنسجة، عشان النتيجة تبان طبيعية ومفصّلة.\n• **التحاليل المطلوبة:** صورة دم كاملة، سيولة (PT, PTT, INR)، وظائف كبد وكلى، سكر صائم وتراكمي، وتحليل فيروسات أساسي.\n• **للجايين من بره:** مشد طبي بسحاب أمامي لسهولة المطار، ٢.٥-٣ لتر مية يوميًا، ومشي كل ساعة في الطيارة.\nالتفاصيل الكاملة خطوة بخطوة في [دليل نحت القوام بالفيزر](https://drelnajar.online/library/topics/t-vaser/) على موقعنا.',
 en:'Body contouring here uses 4D VASER: selective fat targeting that preserves tissue for natural, defined results.\n• **Required labs:** CBC, coagulation (PT, PTT, INR), liver/kidney function, fasting + HbA1c glucose, basic viral screen.\n• **For travelers:** front-zip medical garment for the airport, 2.5-3L water daily, and an aisle walk every hour.\nFull step-by-step detail in our [4D VASER guide](https://drelnajar.online/library/topics/t-vaser/).'
},
{
 id:'tummy',
 chip:{ar:'شد البطن والعضلات',en:'Tummy Tuck'},
 kws:['شد البطن','بطن','كرش','ترهل','انفصال العضلات','بعد الولاده','بعد الولادة','تكميم','mommy','tummy','abdominoplasty','diastasis'],
 ar:'شد البطن عندنا مش بس شكل، ده إصلاح كامل: قص الجلد المترهل + إصلاح انفصال عضلات البطن (الدياستازيس) + نحت الخصر بالفيزر لو محتاج. وفيه نسخة مصغّرة للحالات الأخف، وباقة متكاملة لما بعد الولادة (Mommy Makeover).\n• **التحاليل:** صورة دم وفصيلة، سيولة، وظائف كبد وكلى، سكر، سونار على جدار البطن لقياس الانفصال، ومخزون الحديد والزلال.\n• **للسفر:** اطلب كرسي متحرك في المطار (كود WCHR)، ممنوع شيل الشنط، وجوارب ضاغطة طبية.\nكل التفاصيل في [دليل شد البطن الكامل](https://drelnajar.online/library/topics/t-abdominoplasty/).',
 en:'Our tummy tuck is full repair, not just looks: excess skin removal + diastasis (muscle separation) repair + VASER waist contouring when needed. A mini version suits milder cases, and a full Mommy Makeover bundles post-pregnancy goals.\n• **Labs:** CBC + blood type, coagulation, liver/kidney, glucose, abdominal-wall ultrasound to measure separation, ferritin + albumin.\n• **Travel:** request airport wheelchair (code WCHR), no luggage lifting, medical compression stockings.\nEverything in the [full abdominoplasty guide](https://drelnajar.online/library/topics/t-abdominoplasty/).'
},
{
 id:'rhino',
 chip:{ar:'تجميل الأنف',en:'Rhinoplasty'},
 kws:['انف','أنف','خشم','تنفس','حاجز','انحراف','nose','rhino','rhinoplasty','septum'],
 ar:'تجميل الأنف عندنا تحفظي وبالبيزو (Preservation / Piezo): بنحافظ على قوام الأنف الطبيعي ونشكّل بدقة من غير تكسير تقليدي، مع تصحيح وظيفي للتنفس لو محتاج.\n• **راحة بعد العملية:** بنستخدم شرائح سيليكون هوائية بدل الفتيل التقليدي المؤلم.\n• **الطيران:** آمن بعد إزالة الجبيرة والشرائح (اليوم ٧ غالبًا)، بخاخ محلول ملح قبل الإقلاع وممنوع نفخ الأنف أول فترة.\n• **للحالات الوظيفية:** أشعة مقطعية على الجيوب الأنفية.\nالتفاصيل في [دليل تجميل الأنف التحفظي](https://drelnajar.online/library/topics/t-rhinoplasty/).',
 en:'Our rhinoplasty is preservation-based with Piezo (ultrasonic): we keep your natural nasal framework, sculpt precisely without traditional breaking, and correct breathing function when needed.\n• **Comfort:** soft silicone airway sheets instead of painful classic packing.\n• **Flying:** safe after splint + sheet removal (usually day 7), saline spray before takeoff, no nose-blowing early on.\n• **Functional cases:** CT sinuses.\nDetails in the [preservation rhinoplasty guide](https://drelnajar.online/library/topics/t-rhinoplasty/).'
},
{
 id:'gyno',
 chip:{ar:'علاج التثدي للرجال',en:'Gynecomastia'},
 kws:['تثدي','صدر رجالي','صدر الراجل','gynecomastia','gyno','man boobs','male chest'],
 ar:'علاج التثدي بيتحدد حسب الدرجة:\n• **الدرجة ١-٢:** شفط بالفيزر + استئصال الغدة الليفية من فتحة دقيقة.\n• **الحالات المتقدمة:** نضيف شد جلد الصدر عشان القوام يطلع مشدود.\nالتعافي سريع، والمشد الطبي للصدر هو صاحبك أول فترة. التحاليل غالبًا صورة دم وسيولة، وساعات نطلب هرمونات أو سونار صدر حسب التقييم.\nالتفاصيل في [دليل علاج التثدي ونحت الصدر](https://drelnajar.online/library/topics/t-gynecomastia/) - وبخصوصية تامة، محدش هيعرف حاجة.',
 en:'Gynecomastia treatment depends on grade:\n• **Grade 1-2:** VASER liposuction + fibrous gland removal through a tiny incision.\n• **Advanced cases:** we add chest skin tightening for a firm contour.\nRecovery is quick, with a medical chest garment at first. Labs are usually CBC + coagulation; hormone panels or chest ultrasound only when the evaluation calls for it.\nDetails in the [gynecomastia & 4D chest guide](https://drelnajar.online/library/topics/t-gynecomastia/) - fully private, always.'
},
{
 id:'facelift',
 chip:{ar:'شد الوجه والجفون',en:'Facelift & Eyelids'},
 kws:['شد الوجه','تجاعيد','ترهل الوجه','الرقبه','جفون','عين','حاجب','facelift','face','neck lift','eyelid','blepharoplasty','brow'],
 ar:'لشد الوجه بنشتغل بالتقنية العميقة (Deep-Plane SMAS): شد حقيقي لطبقات الوجه والرقبة مش بس الجلد، عشان النتيجة تفضل طبيعية وتعيش أطول. وللجفون العلوية أو السفلية فيه تجميل دقيق بيفتح النظرة من غير ما يغيّر ملامحك.\n• **التحاليل:** صورة دم وسيولة، وظائف كبد وكلى وسكر تراكمي، وسجل ضغط دم منتظم قبل السفر.\n• **الطيران:** بعد فك الغرز الدقيقة حوالين الأذن، ومعاك وسادة رقبة ناعمة.\nالتفاصيل في [دليل شد الوجه العميق](https://drelnajar.online/library/topics/t-facelift/) و[دليل الجفون](https://drelnajar.online/library/topics/t-blepharoplasty/).',
 en:'Our facelift uses the Deep-Plane SMAS technique: true lifting of the face and neck layers, not just skin, for natural results that last. For upper or lower eyelids, precise blepharoplasty opens the gaze without changing your features.\n• **Labs:** CBC + coagulation, liver/kidney, HbA1c, and a regular blood-pressure log before travel.\n• **Flying:** after the fine stitches around the ear are removed, with a soft neck pillow.\nDetails in the [deep facelift guide](https://drelnajar.online/library/topics/t-facelift/) and the [eyelid guide](https://drelnajar.online/library/topics/t-blepharoplasty/).'
},
{
 id:'endolift',
 chip:{ar:'إندوليفت بدون جراحة',en:'Endolift (Non-Surgical)'},
 kws:['اندوليفت','إندوليفت','لغلوغ','دقن','خط الفك','شد بدون جراحه','خيوط','بوتوكس','فيلر','كولاجين','endolift','threads','botox','filler','jawline','double chin','non surgical'],
 ar:'لو لسه مش ودك جراحة، عندنا الإندوليفت الهجين (Hybrid Endolift 1500nm): ليزر داخلي بيشد خط الفك واللغلوغ ويحفّز الكولاجين، من غير فتحات جراحية.\n• **مفيش تحاليل إلزامية** - بس قائمة أدويتك وأي حساسية.\n• **التعافي سريع جدًا:** بس تجنب الضغط القوي على خط الفك أول ٤٨ ساعة.\nوفيه كمان الخيوط التجميلية، محفزات الكولاجين، والبوتوكس والفيلر الدقيق لو دول الأنسب لحالتك.\nالتفاصيل في [دليل الإندوليفت الهجين](https://drelnajar.online/library/topics/t-endolift/).',
 en:'Not ready for surgery? Our Hybrid Endolift (1500nm) is an internal laser that tightens the jawline and under-chin area and stimulates collagen - no surgical incisions.\n• **No mandatory labs** - just your medication list and any allergies.\n• **Very fast recovery:** simply avoid firm pressure on the jawline for the first 48 hours.\nWe also offer threads, collagen biostimulators, and precise botox/filler when those fit your case better.\nDetails in the [Hybrid Endolift guide](https://drelnajar.online/library/topics/t-endolift/).'
},
{
 id:'redflags',
 chip:{ar:'علامات الخطر بعد العملية',en:'Post-Op Warning Signs'},
 kws:['علامات الخطر','تواصل عاجل','متى اكلم العياده','طوارئ','خطر بعد العمليه','علامات','urgent','emergency','warning signs','red flags'],
 ar:'لو عملت عملية عندنا، دي العلامات اللي تكلم فيها العيادة فورًا (مش تستنى):\n• تورم وألم مفاجئ في ساق واحدة مع شد في السمانة.\n• خروج سوائل عكرة أو غزيرة من أماكن العملية.\n• دوخة مستمرة مش بتهدي مع السوائل والراحة.\nقائمة العلامات كاملة لكل إجراء موجودة في أدلتنا، مثلًا [علامات التواصل العاجل بعد نحت الفيزر](https://drelnajar.online/library/topics/rc-vaser/).\nلو أي حاجة من دول حاصلة، دوس تحت وكلمنا حالًا.',
 en:'If you had surgery with us, these signs mean contact the clinic immediately (do not wait):\n• Sudden swelling and pain in one leg with calf tightness.\n• Cloudy or heavy fluid leaking from procedure sites.\n• Persistent dizziness that does not settle with fluids and rest.\nFull per-procedure lists are in our guides, e.g. [urgent signs after VASER contouring](https://drelnajar.online/library/topics/rc-vaser/).\nIf any of these apply, tap below and reach us now.'
},
{
 id:'consultprivacy',
 chip:{ar:'الخصوصية والاستشارة أونلاين',en:'Privacy & Online Consult'},
 kws:['خصوصيه','سريه','صوري','استشاره اونلاين','فيديو','مكالمه','privacy','confidential','online consult','video call','photos'],
 ar:'خصوصيتك عندنا خط أحمر:\n• الاستشارة والصور في سرّية طبية تامة.\n• تجهيز البيانات والصور بيتم محليًا على جهازك، ومفيش حاجة بتترفع لوحدها.\n• تقدر تشرك مرافق أو حد من العيلة في مكالمة الاستشارة.\n• محتاج بس مكان هادي ونت كويس لمكالمة الفيديو.\nالتفاصيل في [صفحة الاستشارة الأونلاين](https://drelnajar.online/#/consultation).',
 en:'Your privacy is a red line here:\n• Consultations and photos are fully confidential.\n• Your data and photos are prepared locally on your device; nothing uploads itself.\n• You can include a companion or family member in the consult call.\n• All you need is a quiet place and a good connection for the video call.\nDetails on the [online consultation page](https://drelnajar.online/#/consultation).'
},
{
 id:'myths',
 chip:{ar:'خرافات التجميل الشائعة',en:'Common Myths'},
 kws:['خرافه','خرافات','معلومه غلط','صح ولا غلط','ميت','myth','myths','true or false'],
 ar:'من أشهر الخرافات اللي بنصححها كل يوم:\n• «الفيزر عملية تخسيس» - لأ، النحت بيشكّل القوام ومش وسيلة إنزال وزن.\n• «الدهون بترجع في نفس المكان بعد الشفط» - مفهوم غير دقيق، والتفاصيل فرقت مع ناس كتير.\n• «الليزر يصغّر الأنف من غير جراحة» - لأ، ده مش بيحصل.\n• «النتيجة النهائية تظهر بعد شهر» - التورم بياخد وقته، والصبر جزء من الخطة.\nسلسلة الخرافات كاملة في [المكتبة الطبية](https://drelnajar.online/#/library).',
 en:'Myths we correct every day:\n• "VASER is weight-loss surgery" - no; contouring shapes the body, it is not a weight-loss tool.\n• "Fat returns to the same spot after lipo" - an inaccurate claim; the details matter.\n• "Laser can shrink the nose without surgery" - it cannot.\n• "Final results show in one month" - swelling takes its time; patience is part of the plan.\nThe full myth series is in our [medical library](https://drelnajar.online/#/library).'
},
{
 id:'prep',
 chip:{ar:'التحضير قبل العملية',en:'Pre-Op Preparation'},
 kws:['تحضير','تجهيز','صيام','تدخين','تحاليل','اشعه','ادويه','قبل العمليه','قبل الاجراء','prepare','prep','fasting','smoking','labs','before surgery'],
 ar:'التحضير الصح جزء أساسي من أمان الإجراء وجودة النتيجة:\n• **التقييم والفحوصات:** بنطلب تحاليل طبية وأشعات مبدئية قبل ما نأكد ميعاد العملية.\n• **التدخين والفيب:** الأفضل توقف تام من ٢ لـ ٤ أسابيع قبل الإجراء وبعده، عشان الالتئام يبقى آمن والمضاعفات تقل.\n• **الصيام:** صيام تام عن الأكل والشرب قبل التخدير بـ ٨ ساعات على الأقل (أو حسب تعليمات دكتور التخدير).\n• **الأدوية:** بلّغ الدكتور بأي أدوية سيولة أو مكملات عشبية (زي فيتامين E أو أوميجا ٣) قبل الميعاد بوقت كفاية.\n*(التعليمات الدقيقة بتتسلم مكتوبة لكل مريض حسب حالته).*',
 en:'Proper preparation is essential for surgical safety and optimal healing:\n• **Labs & Clearance:** Pre-operative blood work and imaging are required before confirming surgery.\n• **Smoking / Vaping:** Complete cessation is advised 2–4 weeks before and after surgery to protect tissue healing.\n• **Fasting:** Strict fasting (no food or liquids) for at least 8 hours prior to anesthesia, per anesthesiologist instructions.\n• **Medications:** Disclose all blood thinners, chronic medications, and herbal supplements (e.g., Vitamin E, Omega-3) in advance.\n*(Personalized written instructions are provided after evaluation).*'
},
{
 id:'recovery',
 chip:{ar:'فترة التعافي والرجوع للحياة',en:'Recovery & Downtime'},
 kws:['تعافي','نقاهه','مشد','تورم','كدمات','شغل','جيم','رياضه','نتيجه','الم','بعد العمليه','recovery','healing','swelling','garment','gym','work','downtime'],
 ar:'فترة التعافي بتختلف حسب نوع الإجراء، بس بشكل عام:\n• **أول ٧ – ١٤ يوم:** التورم والكدمات الخفيفة حاجة طبيعية ومتوقعة، ويُفضل مشي خفيف بدري عشان ينشط الدورة الدموية.\n• **الرجوع للشغل المكتبي:** غالبًا خلال ٧ لـ ١٤ يوم في أغلب الإجراءات.\n• **المشد الطبي (لإجراءات القوام):** الالتزام بيه أساسي بالمدة المحددة، عشان يشكّل الأنسجة ويقلل التورم.\n• **الرياضة والجيم:** رجوع تدريجي غالبًا بعد ٤ لـ ٦ أسابيع بموافقة الدكتور.\n• **النتيجة النهائية:** الملامح الأولية بتظهر بدري، بس النتيجة النهائية بتستقر خلال ٣ لـ ٦ شهور.\nوتقدر كمان تستكشف [دليل التعافي التفاعلي](https://drelnajar.online/#/recovery).',
 en:'Recovery varies by procedure, but general milestones include:\n• **First 7–14 Days:** Temporary swelling and mild bruising are expected; early light walking is encouraged.\n• **Return to Desk Work:** Typically within 7–14 days for most procedures.\n• **Compression Garments:** Strict compliance is vital for body contouring procedures to support tissues and reduce swelling.\n• **Exercise & Gym:** Gradual return usually after 4–6 weeks once cleared.\n• **Final Results:** Early improvements appear quickly, while full refinement settles over 3–6 months.\nYou can also browse our [Interactive Recovery Guide](https://drelnajar.online/#/recovery).'
},
{
 id:'travel',
 chip:{ar:'اللي جايين من الخليج وبره مصر',en:'Gulf & Travel Guide'},
 kws:['سفر','خليج','سعوديه','كويت','امارات','قطر','بحرين','عمان','طيران','اقامه','مطار','القاهره','سياحه','travel','gulf','flight','fly','stay','cairo','tourism','abroad'],
 ar:'بنستقبل مرضانا من السعودية ودول الخليج وبره مصر بخطة مرتبة ومريحة:\n• **أول خطوة (قبل حجز الطيران):** ابعت استشارة أونلاين أولية عشان نحدد ملاءمة الإجراء ونحط خطة زمنية دقيقة قبل السفر.\n• **مدة الإقامة المقترحة في القاهرة:** غالبًا من ٧ لـ ١٤ يوم حسب نوع الإجراء، عشان نتابع معاك ونطمئن عليك قبل السفر.\n• **أمان الطيران:** الطيران بيتسمح بيه بس بعد الفحص وإصدار تصريح «ملائم للسفر» من الدكتور، عشان نقلل مخاطر التجلط والتورم.\n• **بوابة السياحة العلاجية:** تقدر تراجع تفاصيل الإقامة وتخطيط الرحلة من [بوابة السياحة العلاجية](https://drelnajar.online/#/travel) أو تحجز [استشارة أونلاين](https://drelnajar.online/#/consultation).',
 en:'We welcome patients from Saudi Arabia, the Gulf, and abroad with a structured itinerary:\n• **Step 1 (Before Booking Flights):** Start with an initial online consultation to confirm procedure suitability and exact timing.\n• **Recommended Stay in Cairo:** Typically 7–14 days depending on the procedure for safe in-person follow-ups.\n• **Fit-to-Fly Safety:** Air travel is cleared only after direct post-op review to ensure safety and comfort.\n• **Medical Tourism Hub:** Explore trip planning via our [Cairo Medical Tourism Guide](https://drelnajar.online/#/travel) or book an [Online Consultation](https://drelnajar.online/#/consultation).'
},
{
 id:'branches',
 chip:{ar:'فروع القاهرة والمواعيد',en:'Cairo Branches & Booking'},
 kws:['فرع','فروع','عنوان','مكان','عياده','حجز','ميعاد','مواعيد','مصر الجديده','التجمع','الهرم','اونلاين','branch','address','location','book','appointment','heliopolis','haram'],
 ar:'عيادات د. أحمد النجار بتستقبلكم في ٣ فروع بالقاهرة، وكمان في استشارات أونلاين:\n• **مصر الجديدة:** ٨٣ شارع الميرغني.\n• **التجمع الخامس:** شارع التسعين الشمالي، مركز UMC الطبي، عيادة ٢٢٦.\n• **الهرم:** شارع المنصورية (جنب المتحف المصري الكبير).\n• **الاستشارات الأونلاين:** متاحة للمرضى اللي بره القاهرة ومن الخليج.\nعشان تحجز أقرب ميعاد متاح، دوس على زر التحويل المباشر لواتساب العيادة.',
 en:'Dr. Ahmed Elnagar’s clinics welcome you across 3 Cairo branches plus Online Consultations:\n• **Heliopolis:** 83 El Merghany Street.\n• **Fifth Settlement (New Cairo):** North Teseen St., UMC Medical Center, Clinic 226.\n• **Al Haram:** Mansoureya St. (New Egyptian Museum area).\n• **Online Consultations:** Available for Gulf & international patients.\nTap the WhatsApp button below to book the nearest available slot.'
},
{
 id:'pricing',
 chip:{ar:'الأسعار والتكلفة',en:'Pricing & Costs'},
 kws:['سعر','اسعار','بكام','كم','تكلفه','تكاليف','فلوس','عرض','عروض','خصم','تقسيط','ميزانيه','price','pricing','cost','fee','fees','how much','quote','budget'],
 ar:'عشان الدقة والشفافية، إحنا مش بنقول أسعار ثابتة ولا تقديرية من المساعد الآلي؛ لأن التكلفة الحقيقية بتختلف حسب تقييم حالتك، ونوع التقنية المستخدمة، ومدة الإقامة في المستشفى، أو لو في دمج لأكتر من إجراء.\nدوس تحت عشان تكلم فريق العيادة على واتساب مباشرة، وتنسق الكشف أو الاستشارة الأونلاين وتاخد خطة واضحة لحالتك.',
 en:'For clinical accuracy and transparency, this assistant does not provide fixed or estimated prices. Final costs depend on individual anatomical assessment, surgical technique, hospital requirements, and whether procedures are combined.\nPlease tap below to connect directly with our clinic team on WhatsApp to arrange an in-clinic or online evaluation.'
},
{
 id:'diagnosis',
 kws:['تشخيص','شخص','عندى','عندي','اعاني','ورم','صديد','نزيف','حراره','سخونيه','التهاب','ضيق نفس','وجع شديد','صور','ابعت صور','ينفعلي','اعمل ايه','دواء','مضاد','diagnose','diagnosis','symptom','fever','pus','bleeding','pain','infected','photo','prescribe'],
 ar:'المساعد ده للمعلومات التوعوية العامة بس، ومش بيقدم تشخيص طبي ولا وصف أدوية ولا تقييم صور.\n• **لو إنت مريض بعد عملية وعندك عَرَض طارئ** (حرارة عالية، ألم مفاجئ شديد، تورم في ساق واحدة بس، نزيف، أو ضيق نفس): كلم فريق العيادة على واتساب فورًا أو روح لأقرب طوارئ.\n• **عشان تقييم حالتك شخصيًا:** دوس تحت وهنحوّلك لواتساب العيادة على طول.',
 en:'This assistant provides general educational guidance only and cannot diagnose conditions, evaluate photos, or prescribe medications.\n• **If you are post-op with an urgent symptom** (high fever, severe sudden pain, unilateral leg swelling, bleeding, or shortness of breath): contact our clinic team immediately or visit the nearest Emergency Room.\n• **For personalized medical evaluation:** Tap below to reach our Clinic WhatsApp directly.'
},
{
 id:'fallback',
 kws:[],
 ar:'شكرًا لسؤالك! عشان توصلك إجابة دقيقة ومخصصة لحالتك من غير أي تخمين، فريق العيادة هيسعده يرد عليك بنفسه على واتساب، وسؤالك جاهز يتبعت بضغطة واحدة.',
 en:'Thank you for your question! To ensure you receive an accurate, personalized answer without guesswork, our clinic team will gladly assist you directly on WhatsApp—your question is ready to send in one tap.'
}];
const FOLLOW={
 vaser:[{t:{ar:'ولو جاي من بره مصر؟',en:'Coming from abroad?'},i:'travel'},{t:{ar:'علامات الخطر بعدها',en:'Warning signs after'},i:'redflags'},{t:{ar:'عايز أحجز تقييم',en:'Book an assessment'},i:'branches'}],
 tummy:[{t:{ar:'والتعافي بياخد قد إيه؟',en:'How long is recovery?'},i:'recovery'},{t:{ar:'علامات الخطر بعدها',en:'Warning signs after'},i:'redflags'},{t:{ar:'عايز أحجز كشف',en:'Book a consultation'},i:'branches'}],
 rhino:[{t:{ar:'أقدر أسافر امتى بعدها؟',en:'When can I fly after?'},i:'travel'},{t:{ar:'والتحضير قبلها؟',en:'How do I prepare?'},i:'prep'},{t:{ar:'عايز أحجز كشف',en:'Book a consultation'},i:'branches'}],
 gyno:[{t:{ar:'الاستشارة سرية؟',en:'Is it private?'},i:'consultprivacy'},{t:{ar:'عايز أحجز تقييم',en:'Book an assessment'},i:'branches'}],
 facelift:[{t:{ar:'وفي حل بدون جراحة؟',en:'Non-surgical option?'},i:'endolift'},{t:{ar:'عايز أحجز كشف',en:'Book a consultation'},i:'branches'}],
 endolift:[{t:{ar:'ولو محتاج شد أكبر؟',en:'Need a bigger lift?'},i:'facelift'},{t:{ar:'عايز أحجز',en:'Book now'},i:'branches'}],
 redflags:[{t:{ar:'كلم العيادة دلوقتي',en:'Contact the clinic now'},i:'handoff'}],
 consultprivacy:[{t:{ar:'الفروع والمواعيد',en:'Branches & booking'},i:'branches'},{t:{ar:'ترتيبات السفر',en:'Travel planning'},i:'travel'}],
 myths:[{t:{ar:'أشهر الإجراءات عندنا',en:'Top procedures'},i:'vaser'},{t:{ar:'عايز أحجز كشف',en:'Book a consultation'},i:'branches'}],
 prep:[{t:{ar:'وفترة التعافي؟',en:'And recovery after?'},i:'recovery'},{t:{ar:'ولو جاي من بره مصر؟',en:'Coming from abroad?'},i:'travel'},{t:{ar:'عايز أحجز كشف',en:'Book a consultation'},i:'branches'}],
 recovery:[{t:{ar:'والتحضير قبل العملية؟',en:'How do I prepare?'},i:'prep'},{t:{ar:'أقدر أسافر امتى؟',en:'When can I fly?'},i:'travel'},{t:{ar:'عايز أحجز كشف',en:'Book a consultation'},i:'branches'}],
 travel:[{t:{ar:'والتعافي بعد العملية؟',en:'And recovery after surgery?'},i:'recovery'},{t:{ar:'فروع العيادة فين؟',en:'Where are the clinics?'},i:'branches'}],
 branches:[{t:{ar:'في استشارة أونلاين؟',en:'Online consult available?'},i:'travel'},{t:{ar:'طيب والأسعار؟',en:'What about pricing?'},i:'pricing'}],
 pricing:[{t:{ar:'الفروع والمواعيد',en:'Branches & booking'},i:'branches'},{t:{ar:'اعرف أكتر عن التحضير',en:'Learn about preparation'},i:'prep'}],
 diagnosis:[{t:{ar:'كلم العيادة دلوقتي',en:'Contact the clinic now'},i:'handoff'}]
};
let lang='ar', lastQ='', busy=false;
const PERSONAS={samar:{ar:'سمر',en:'Samar',img:BASE+'samar.png'},layan:{ar:'ليان',en:'Layan',img:BASE+'layan.png'}};
let persona='samar';
try{const _sp=localStorage.getItem('cjr-persona'); if(_sp&&PERSONAS[_sp])persona=_sp}catch(e){}
function renderPswitch(){
 const sw=document.getElementById('pswitch');sw.innerHTML='';
 Object.keys(PERSONAS).forEach(k=>{
  const im=document.createElement('img');im.src=PERSONAS[k].img;im.alt=PERSONAS[k].ar;im.title=PERSONAS[k].ar;
  im.setAttribute('role','button');im.setAttribute('tabindex','0');
  im.setAttribute('aria-label',(lang==='ar'?'التبديل إلى ':'Switch to ')+PERSONAS[k][lang]);
  if(k===persona)im.className='on';
  im.onclick=()=>{if(persona!==k){persona=k;try{localStorage.setItem('cjr-persona',k)}catch(e){}start(true)}};
  im.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();im.click()}};
  sw.appendChild(im);
 });
}
var q=document.getElementById('q'),send=document.getElementById('send'),wabtn=document.getElementById('wabtn'),langBtn=document.getElementById('langBtn'),clearBtn=document.getElementById('clearBtn'),hdrTitle=document.getElementById('hdrTitle'),hdrSub=document.getElementById('hdrSub'),dTitle=document.getElementById('dTitle'),dSub=document.getElementById('dSub'),dL1=document.getElementById('dL1'),dL2=document.getElementById('dL2'),dInterests=document.getElementById('dInterests'),dLocs=document.getElementById('dLocs'),dPreview=document.getElementById('dPreview'),waGo=document.getElementById('waGo'),dClose=document.getElementById('dClose'),cjrDlg=document.getElementById('cjrDlg');
const chat=document.getElementById('chat');
const P=new URLSearchParams(location.search);
{const _pp=P.get('persona'); if(_pp&&typeof PERSONAS!=='undefined'&&PERSONAS[_pp])persona=_pp;}
if(P.get('lang')==='en') lang='en';
if(P.get('still')) document.getElementById('cjr-root').classList.add('still');
const norm=s=>s.toLowerCase()
 .replace(/[\u064B-\u0652\u0670\u0640]/g,'')
 .replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0629/g,'\u0647').replace(/\u0649/g,'\u064A');
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
function md(s){return esc(s)
 .replace(/\*\*(.+?)\*\*/g,'<b>$1</b>')
 .replace(/\[(.+?)\]\((.+?)\)/g,'<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
 .replace(/\n/g,'<br>')}
const STRONG=['ورم','صديد','نزيف','حراره','سخونيه','التهاب','ضيق نفس','وجع شديد','تشخيص','fever','pus','bleeding','pain','infected','diagnos','prescribe','photo','صور'];
function toks(t){return t.split(/[^\u0621-\u064Aa-z0-9]+/).filter(Boolean)}
const PFX=['','ال','و','ب','ل','وال','بال','لل','فال','ف'];
function hit(t,tk,k){
 const nk=norm(k);
 if(nk.length>3)return t.includes(nk);
 for(let i=0;i<tk.length;i++){for(let j=0;j<PFX.length;j++){if(tk[i]===PFX[j]+nk)return true}}
 return false;
}
const SYMPTOM=['ورم','صديد','نزيف','حراره','سخونيه','التهاب','ضيق نفس','ضيق تنفس','وجع','الم','قيح','احمرار','حمى','دم','تشخيص','fever','pus','bleeding','pain','infected','diagnos','prescribe','photo','صور','ابعت صور'];
const SOFTDG=['عندي','عندى','اعاني','ينفعلي','اعمل ايه','دواء','مضاد','شخص','symptom','diagnose'];
const EXTRA={rhino:['انفي','انفك','انفها'],prep:['اصوم','اتحضر','اجهز'],branches:['موعد','احجز','احجزلي']};
const PRICE_EXTRA=['بكم','يكلف','تكلف','رسوم'];
const NEWQ=[{"id": "q-vaser-what", "ar": "الفيزر رباعي الأبعاد تقنية بتستهدف الدهون بدقة، وبتحافظ على الأنسجة. يعني النتيجة تبان طبيعية ومفصّلة، مش مجرد \"شفط وخلاص\". التفاصيل كاملة في دليل نحت القوام بالفيزر على موقع العيادة.", "t": ["فيزر", "شفط", "نحت", "vaser", "lipo"], "f": ["ايه", "يعني", "شرح", "ازاي", "بيتم", "بيتعمل", "تقنيه", "what"], "u": [], "q": "يعني ايه فيزر 4D؟"}, {"id": "q-vaser-labs", "ar": "التحاليل المطلوبة: صورة دم كاملة، سيولة يعني PT وPTT وINR، وظائف كبد وكلى، سكر صائم وتراكمي، وتحليل فيروسات أساسي. ملف التحاليل ده بتاخده من العيادة، مش بتجيبه من عندك.", "t": ["فيزر", "شفط", "نحت", "vaser", "lipo"], "f": ["تحاليل", "تحليل", "فحوصات", "labs"], "u": [], "q": "ايه التحاليل المطلوبة للفيزر؟"}, {"id": "q-vaser-travel", "ar": "للجايين من بره: مشد طبي بسحاب أمامي عشان المطار يبقى أسهل، ٢.٥ لـ ٣ لتر مية في اليوم، ومشي كل ساعة في الطيارة. وده كله بيتأكد معاك في الاستشارة.", "t": ["فيزر", "شفط", "نحت", "vaser", "lipo"], "f": ["اطير", "طيران", "اسافر", "سافر", "سفر", "مطار", "طياره", "flight", "بره", "برا", "جاي"], "u": [], "q": "جاي من بره، أجهز ايه للفيزر؟"}, {"id": "q-myth-weightloss", "ar": "لأ. الفيزر بيشكّل القوام، مش وسيلة لإنزال الوزن. فلو بتدور على ميزان أخف، إحنا مش المكان. لو بتدور على قوام متحدد، أهلًا بيك.", "t": ["فيزر", "شفط", "نحت", "vaser", "lipo"], "f": ["بيخسس", "تخسيس", "خسيس", "وزن", "اخس", "weight loss"], "u": [], "q": "هو الفيزر بيخسّس؟"}, {"id": "q-myth-fatreturn", "ar": "المفهوم ده مش دقيق، والتفاصيل بتفرق مع ناس كتير. الصورة الكاملة في سلسلة الخرافات في المكتبة الطبية على الموقع.", "t": ["دهون", "شفط", "فيزر", "نحت"], "f": ["ترجع", "بترجع", "رجوع", "يرجع"], "u": [], "q": "الدهون بترجع تاني بعد الشفط؟"}, {"id": "q-tummy-what", "ar": "شد البطن عندنا مش بس شكل، ده إصلاح كامل: قص الجلد المترهل، وإصلاح انفصال عضلات البطن اللي اسمه الدياستازيس، ونحت الخصر بالفيزر لو محتاج.", "t": ["شد البطن", "بطن", "tummy", "كرش"], "f": ["يشمل", "ايه", "يعني", "بيتم", "ازاي", "شرح"], "u": [], "q": "شد البطن بيشمل ايه؟"}, {"id": "q-tummy-versions", "ar": "أيوه. فيه نسخة مصغّرة للحالات الأخف، وفيه باقة متكاملة لما بعد الولادة اسمها Mommy Makeover.", "t": [], "f": [], "u": ["mommy", "مومي", "نسخه اخف", "نسخه مصغره", "مصغر", "ميني", "mini"], "q": "في نسخة أخف؟ وبعد الولادة؟"}, {"id": "q-tummy-labs", "ar": "صورة دم وفصيلة، سيولة، وظائف كبد وكلى، سكر، سونار على جدار البطن لقياس الانفصال، ومخزون الحديد والزلال.", "t": ["شد البطن", "بطن", "tummy", "كرش"], "f": ["تحاليل", "تحليل", "فحوصات", "labs", "سونار"], "u": [], "q": "تحاليل شد البطن؟"}, {"id": "q-tummy-travel", "ar": "اطلب كرسي متحرك في المطار، كوده WCHR. ممنوع شيل الشنط، وفيه جوارب ضاغطة طبية. يعني السفر هنا بالراحة، والشنطة يشيلها غيرك.", "t": ["شد البطن", "بطن", "tummy", "كرش"], "f": ["اطير", "طيران", "اسافر", "سافر", "سفر", "مطار", "طياره", "flight", "شنط"], "u": [], "q": "هسافر بعد شد البطن، ايه الاحتياطات؟"}, {"id": "q-rhino-what", "ar": "تجميل الأنف عندنا تحفظي، بالبيزو. بنحافظ على قوام الأنف الطبيعي ونشكّل بدقة من غير تكسير تقليدي، ومع تصحيح وظيفي للتنفس لو محتاج.", "t": ["انف", "انفي", "انفك", "نونه", "رينو", "rhino", "nose", "بيزو"], "f": ["ايه", "يعني", "شرح", "ازاي", "بيتم", "بيتعمل", "تقنيه", "what"], "u": [], "q": "تجميل الأنف عندكم بيتعمل إزاي؟"}, {"id": "q-rhino-packing", "ar": "لأ، مفيش الفتيل التقليدي المؤلم. بنستخدم شرائح سيليكون هوائية بدله، عشان تبقى مرتاح.", "t": [], "f": [], "u": ["فتيل", "حشو", "packing", "شرايط سيليكون"], "q": "هيحطوا فتيل في مناخيري؟"}, {"id": "q-rhino-flying", "ar": "الطيران آمن بعد إزالة الجبيرة والشرائح، واليوم السابع غالبًا. وقبل الإقلاع بخاخ محلول ملح، وممنوع نفخ الأنف أول فترة.", "t": ["انف", "انفي", "انفك", "نونه", "رينو", "rhino", "nose", "بيزو"], "f": ["اطير", "طيران", "اسافر", "سافر", "سفر", "مطار", "طياره", "flight"], "u": [], "q": "أطير امتى بعد الأنف؟"}, {"id": "q-rhino-functional", "ar": "أيوه، بنصحح وظيفة التنفس لو محتاج. وفي الحالات الوظيفية بنطلب أشعة مقطعية على الجيوب الأنفية.", "t": [], "f": [], "u": ["مشكله تنفس", "مشكله في التنفس", "انسداد", "حاجز", "انحراف", "وظيفي", "جيوب"], "q": "عندي مشكلة تنفس، بتعالجوها؟"}, {"id": "q-myth-laser-nose", "ar": "لأ، ده مش بيحصل.", "t": ["انف", "انفي", "انفك", "نونه", "رينو", "rhino", "nose", "بيزو"], "f": ["ليزر", "laser"], "u": [], "q": "الليزر يصغّر الأنف بدون جراحة؟"}, {"id": "q-gyno-grades", "ar": "بيتحدد حسب الدرجة. في الدرجة الأولى والتانية: شفط بالفيزر واستئصال الغدة الليفية من فتحة دقيقة. وفي الحالات المتقدمة بنضيف شد جلد الصدر عشان القوام يطلع مشدود.", "t": ["تثدي", "صدر", "gyno"], "f": ["علاج", "ازاي", "بيتم", "درجه", "درجات", "شفط", "استئصال"], "u": [], "q": "علاج التثدي بيتم إزاي؟"}, {"id": "q-gyno-recovery", "ar": "التعافي سريع، والمشد الطبي للصدر هو صاحبك أول فترة. التحاليل غالبًا صورة دم وسيولة، وساعات نطلب هرمونات أو سونار صدر حسب التقييم.", "t": ["تثدي", "صدر", "gyno"], "f": ["تحاليل", "تحليل", "فحوصات", "labs", "تعافي", "نقاهه", "recovery", "مشد"], "u": [], "q": "التعافي والتحاليل في التثدي؟"}, {"id": "q-gyno-privacy", "ar": "بخصوصية تامة، محدش هيعرف حاجة.", "t": ["تثدي", "صدر", "gyno"], "f": ["حد يعرف", "محدش", "خصوصيه", "سريه", "يعرف", "حرج"], "u": [], "q": "ومحدش هيعرف؟"}, {"id": "q-facelift-what", "ar": "بنشتغل بتقنية Deep-Plane SMAS: شد حقيقي لطبقات الوجه والرقبة، مش بس الجلد. عشان النتيجة تفضل طبيعية وتعيش أطول.", "t": ["شد الوجه", "facelift", "وجه"], "f": ["ايه", "يعني", "شرح", "ازاي", "بيتم", "بيتعمل", "تقنيه", "what", "deep", "smas"], "u": [], "q": "شد الوجه عندكم بيتم إزاي؟"}, {"id": "q-eyelids", "ar": "للجفون العلوية أو السفلية فيه تجميل دقيق بيفتح النظرة من غير ما يغيّر ملامحك. التفاصيل في دليل الجفون على الموقع.", "t": [], "f": [], "u": ["جفون", "جفن", "عين", "eyelid", "blepharoplasty"], "q": "وجفون العين؟"}, {"id": "q-facelift-labs", "ar": "صورة دم وسيولة، وظائف كبد وكلى وسكر تراكمي، وسجل ضغط دم منتظم قبل السفر.", "t": ["شد الوجه", "facelift", "وجه"], "f": ["تحاليل", "تحليل", "فحوصات", "labs"], "u": [], "q": "تحاليل شد الوجه؟"}, {"id": "q-facelift-flying", "ar": "بعد فك الغرز الدقيقة حوالين الودن، ومعاك وسادة رقبة ناعمة.", "t": ["شد الوجه", "facelift", "وجه"], "f": ["اطير", "طيران", "اسافر", "سافر", "سفر", "مطار", "طياره", "flight"], "u": [], "q": "أطير امتى بعد شد الوجه؟"}, {"id": "q-endolift-what", "ar": "الإندوليفت الهجين، ١٥٠٠ نانومتر، ليزر داخلي بيشد خط الفك وتحت الدقن ويحفّز الكولاجين، من غير فتحات جراحية.", "t": ["اندوليفت", "endolift"], "f": ["ايه", "يعني", "شرح", "ازاي", "بيتم", "بيتعمل", "تقنيه", "what"], "u": [], "q": "ايه الإندوليفت؟"}, {"id": "q-endolift-labs-recovery", "ar": "مفيش تحاليل إلزامية، بس قائمة أدويتك وأي حساسية. والتعافي سريع جدًا، تجنب بس الضغط القوي على خط الفك أول ٤٨ ساعة.", "t": ["اندوليفت", "endolift"], "f": ["تحاليل", "تحليل", "فحوصات", "labs", "تعافي", "نقاهه", "recovery"], "u": [], "q": "محتاج تحاليل؟ والتعافي؟"}, {"id": "q-endolift-others", "ar": "فيه الخيوط التجميلية، ومحفزات الكولاجين، والبوتوكس والفيلر الدقيق، لو دول الأنسب لحالتك.", "t": [], "f": [], "u": ["بدائل", "بدايل", "من غير جراحه", "بدون جراحه", "خيوط", "فيلر", "بوتوكس"], "q": "وبدائل تانية من غير جراحة؟"}, {"id": "q-smoking", "ar": "الأفضل توقف تام عن التدخين والفيب، من أسبوعين لـ ٤ أسابيع قبل الإجراء وبعده. ده عشان الالتئام يبقى آمن والمضاعفات تقل.", "t": [], "f": [], "u": ["بدخن", "تدخين", "سجاير", "سيجاره", "فيب", "شيشه", "smok", "vape"], "q": "أنا بدخن، يفرق؟"}, {"id": "q-fasting", "ar": "صيام تام عن الأكل والشرب قبل التخدير بـ ٨ ساعات على الأقل، أو حسب تعليمات دكتور التخدير.", "t": [], "f": [], "u": ["صيام", "اصوم", "هصوم", "نصوم", "صوم", "fasting", "اكل قبل", "اشرب قبل"], "q": "هصوم قبل العملية قد ايه؟"}, {"id": "q-meds", "ar": "أكيد. بلّغ الدكتور بأي أدوية سيولة أو مكملات عشبية، زي فيتامين E أو أوميجا ٣، قبل الميعاد بوقت كفاية. والتعليمات الدقيقة بتتسلم مكتوبة لكل مريض حسب حالته.", "t": [], "f": [], "u": ["ادويه", "مكملات", "فيتامين", "اوميجا", "سيوله", "اعشاب", "عشبيه", "omega"], "q": "باخد أدوية ومكملات، أقول؟"}, {"id": "q-work-gym", "ar": "الشغل المكتبي غالبًا خلال ٧ لـ ١٤ يوم في أغلب الإجراءات. والجيم رجوع تدريجي، غالبًا بعد ٤ لـ ٦ أسابيع، وبموافقة الدكتور.", "t": [], "f": [], "u": ["شغل", "جيم", "رياضه", "تمرين", "exercise", "gym"], "q": "امتى أرجع الشغل والجيم؟"}, {"id": "q-results-timing", "ar": "الملامح الأولية بتظهر بدري، لكن النتيجة النهائية بتستقر خلال ٣ لـ ٦ شهور. والتورم بياخد وقته، والصبر جزء من الخطة.", "t": [], "f": [], "u": ["النتيجه النهائيه", "نتيجه نهائيه", "امتى النتيجه", "تظهر النتيجه", "تستقر", "final result"], "q": "امتى النتيجة النهائية؟"}, {"id": "q-garment", "ar": "في إجراءات القوام، الالتزام بالمشد أساسي بالمدة المحددة، عشان يشكّل الأنسجة ويقلل التورم. وفي أول ٧ لـ ١٤ يوم، تورم وكدمات خفيفة متوقعين، ويفضل مشي خفيف بدري.", "t": [], "f": [], "u": ["مشد", "garment", "compression"], "q": "المشد الطبي ضروري؟"}, {"id": "q-stay-flyfit", "ar": "الإقامة المقترحة غالبًا من ٧ لـ ١٤ يوم حسب الإجراء. والسفر بيتسمح بيه بس بعد الفحص وتصريح \"ملائم للسفر\" من الدكتور، عشان نقلل مخاطر التجلط والتورم.", "t": [], "f": [], "u": ["اقعد", "هقعد", "هفضل", "مده الاقامه", "اقامه", "تصريح", "ملائم للسفر", "fit to fly"], "q": "هقعد في القاهرة قد ايه؟ وامتى أسافر؟"}, {"id": "q-online-first", "ar": "أول خطوة قبل حجز الطيران: استشارة أونلاين أولية، عشان نحدد ملاءمة الإجراء ونحط خطة زمنية. الاستشارة والصور في سرّية تامة، وتقدر تشرك مرافق أو حد من العيلة في المكالمة. محتاج بس مكان هادي ونت كويس.", "t": [], "f": [], "u": ["ابدا ازاي", "ابدأ إزاي", "اول خطوه", "مرافق"], "q": "ابدأ إزاي لو من بره مصر؟ والخصوصية؟"}];
const NEWHO={id:'b-handoff',ar:"السؤال ده بتفاصيله محتاج دكتور أو فريق العيادة، مش أنا. دوس تحت وهوصلك لواتساب العيادة على طول.",kws:["مده العمليه", "كام ساعه", "التخدير", "البنج", "ندبه", "ندبات", "سن مناسب", "عمري", "تامين", "ضمان", "ضمانه", "يدوم", "تدوم", "بيدوم", "كام سنه", "جرعه", "ساعات العمل", "رقم الواتساب", "مؤهلات", "شهادات", "مستشفى", "مستشفي", "اقامه المستشفى"]};
const NEWIDS=NEWQ.map(e=>e.id).concat(['b-handoff']);
NEWQ.forEach(e=>KB.push(e));KB.push(NEWHO);
function newOK(id){return lang==='ar'&&(AUDIO_HAVE[persona]||[]).indexOf(id)>=0}
function matchNew(h){
 if(newOK('b-handoff')&&NEWHO.kws.some(h))return NEWHO;
 let best=null,bn=0;
 for(const e of NEWQ){
  if(!newOK(e.id))continue;
  const u=e.u.filter(h).length;
  const ok=u>0||(e.t.length&&e.f.length&&e.t.some(h)&&e.f.some(h));
  if(!ok)continue;
  const n=u+e.t.filter(h).length+e.f.filter(h).length-(/-what$/.test(e.id)?0.5:0);
  if(n>bn){bn=n;best=e}
 }
 return best;
}
const NEWFOLLOW={vaser:['q-vaser-labs','q-vaser-travel'],tummy:['q-tummy-labs','q-tummy-travel'],rhino:['q-rhino-packing','q-rhino-flying'],gyno:['q-gyno-grades','q-gyno-privacy'],facelift:['q-eyelids','q-facelift-flying'],endolift:['q-endolift-labs-recovery','q-endolift-others'],prep:['q-smoking','q-fasting'],recovery:['q-work-gym','q-results-timing'],myths:['q-myth-weightloss','q-myth-laser-nose']};
function match(text){
 const t=norm(text),tk=toks(t);
 const h=k=>hit(t,tk,k);
 const by=id=>KB.find(e=>e.id===id);
 const pr=(by('pricing').kws||[]).filter(k=>norm(k)!=='كم').concat(PRICE_EXTRA);
 if(pr.some(h)) return by('pricing');
 const sym=SYMPTOM.filter(h);
 if(sym.length){
  const photoOnly=sym.every(k=>k==='صور'||k==='photo');
  if(!(photoOnly&&['سريه','خصوصيه','privacy','confidential'].some(h)))return by('diagnosis');
  return by('consultprivacy');
 }
 const nw=matchNew(h);
 if(nw)return nw;
 let best=null,bn=0;
 for(const e of KB){
  if(e.id==='pricing'||e.id==='diagnosis'||e.id==='fallback'||NEWIDS.indexOf(e.id)>=0) continue;
  const n=(e.kws||[]).concat(EXTRA[e.id]||[]).reduce((c,k)=>c+(h(k)?1:0),0); if(n>bn){bn=n;best=e}
 }
 if(bn>0)return best;
 if(SOFTDG.some(h))return by('diagnosis');
 return by('fallback');
}
function scrollEnd(){chat.scrollTop=chat.scrollHeight}
function addMsg(cls,html){const d=document.createElement('div');d.className='msg '+cls;d.innerHTML=html;chat.appendChild(d);scrollEnd();return d}
function addHandoff(){
 const b=document.createElement('button');b.className='handoff-card';
 b.innerHTML='<span class="ic"><svg width="16" height="16" viewBox="0 0 24 24" fill="#cfe5dc"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.2 1.1-1.7 1.2-.4 0-.9.2-3-.6-2.5-1-4.1-3.6-4.2-3.8-.1-.2-1-1.4-1-2.6s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5l-.3.5c-.2.2-.4.4-.2.8.2.3.9 1.4 1.9 2.3 1.3 1.2 2.4 1.5 2.7 1.6.3.2.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.4z"/></svg></span><span><span class="t1">'+STR[lang].handoffT1+'</span><br><span class="t2">'+STR[lang].handoffT2+'</span></span>';
 b.onclick=()=>openDrawer(); chat.appendChild(b); scrollEnd();
}
function reply(text,withHandoff,intentId){
 const tp=document.createElement('div');tp.className='typing';tp.innerHTML='<i></i><i></i><i></i>';
 chat.appendChild(tp);scrollEnd();
 setTimeout(()=>{try{
  tp.remove();
  const hasAudio=!!intentId&&intentId!=='welcome'&&(AUDIO_HAVE[persona]||[]).indexOf(intentId)>=0;
  const m=addMsg('ai',hasAudio?'':md(text));
  if(hasAudio){
   const tx=document.createElement('div');tx.className='aitext collapsed';tx.innerHTML=md(text);
   let pill=null;try{pill=addAudioPill(m,intentId,tx)}catch(e){}
   if(!pill){tx.className='aitext'}
   m.appendChild(tx);
   m.classList.add('voice');if(pill)addPersonaTag(m);scrollEnd();
   if(pill)playClip(pill);
  }
  if(withHandoff)addHandoff();addFollow(intentId)
 }finally{busy=false}},420);
}

function addPersonaTag(msgDiv){
 const tag=document.createElement('div');tag.className='layantag';
 tag.innerHTML='<img src="'+PERSONAS[persona].img+'" alt="" onerror="this.remove()"><span class="n">'+PERSONAS[persona].ar+'</span><span class="r">'+(lang==='ar'?'مرافقتك الذكية':'Your smart companion')+'</span>';
 msgDiv.prepend(tag);
}
var player=document.createElement('audio'),curPill=null,unlocked=false,wantPlay=false;
player.preload='auto';player.style.display='none';document.getElementById('cjr-root').appendChild(player);
function isReady(){return String(player.getAttribute('src')||'').indexOf('blob:')===0}
var SILENT='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAESsAABErAAABAAgAZGF0YQAAAAA=';
function unlockAudio(){
 if(unlocked||curPill)return;unlocked=true;
 try{player.setAttribute('src',SILENT);var r=player.play();if(r&&r.then)r.then(function(){if(String(player.getAttribute('src')).indexOf('data:')===0)player.pause()}).catch(function(){})}catch(e){}
}
['pointerdown','touchend','click'].forEach(function(ev){document.addEventListener(ev,unlockAudio,{passive:true,capture:true})});
function stopPill(p){if(p)p.classList.remove('playing')}
player.addEventListener('ended',function(){stopPill(curPill)});
player.addEventListener('pause',function(){if(!wantPlay)stopPill(curPill)});
player.addEventListener('loadedmetadata',function(){
 if(!curPill||!isFinite(player.duration))return;
 var d=curPill.querySelector('.dur');if(d){var mm=Math.floor(player.duration/60),sec=Math.round(player.duration%60);d.textContent=mm+':'+String(sec).padStart(2,'0')}
});
window.__cjr=player;
player.addEventListener('canplay',function(){if(wantPlay&&isReady()){wantPlay=false;try{var r=player.play();if(r&&r.catch)r.catch(function(){stopPill(curPill)})}catch(e){stopPill(curPill)}}});
player.addEventListener('error',function(){if(!isReady())return;try{var v=document.getElementById('vstamp');if(v)v.textContent+=' a'+(player.error?player.error.code:'?')}catch(e){}if(curPill&&curPill._reveal)curPill._reveal();stopPill(curPill)});
function playClip(pill){
 if(!pill)return;
 if(curPill&&curPill!==pill)stopPill(curPill);
 curPill=pill;
 pill.classList.add('playing');
 var same=player.getAttribute('data-k')===pill._src;
 if(same&&isReady()){wantPlay=false;try{player.currentTime=0;var r=player.play();if(r&&r.catch)r.catch(function(){stopPill(pill)})}catch(e){stopPill(pill)}return}
 wantPlay=true;
 if(!same){player.setAttribute('data-k',pill._src);player.setAttribute('src',pill._src)}
}
function addAudioPill(msgDiv,intentId,textEl,liveSrc){
 if(!intentId) return null;
 if(!liveSrc&&(AUDIO_HAVE[persona]||[]).indexOf(intentId)<0)return null;
 const pill=document.createElement('div');pill.className='audiopill';
 pill._src=liveSrc||(BASE+'audio/'+persona+'/'+intentId+'.mp3');
 pill.setAttribute('role','button');pill.setAttribute('tabindex','0');
 pill.setAttribute('aria-label',lang==='ar'?'تشغيل الرد الصوتي':'Play voice reply');
 let bars='';[6,11,16,9,14,19,12,7,15,10,17,8,13,6,11,16,9,5,12,8].forEach(h=>{bars+='<i style="height:'+h+'px"></i>'});
 pill.innerHTML='<span class="play"><svg width="12" height="12" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" fill="#141a24"/></svg></span><span class="bars">'+bars+'</span><span class="dur"></span>';
 const cap=document.createElement('div');cap.className='audiocap';
 cap.textContent=liveSrc?(lang==='ar'?'رد بالذكاء الاصطناعي من المعلومات المعتمدة':'AI-generated reply from approved information'):lang==='ar'?'صوت '+PERSONAS[persona].ar:PERSONAS[persona].en+' voice';
 try{const pa=new Audio();pa.preload='metadata';pa.onloadedmetadata=()=>{const d=pill.querySelector('.dur');if(d&&!d.textContent&&isFinite(pa.duration)){d.textContent=Math.floor(pa.duration/60)+':'+String(Math.round(pa.duration%60)).padStart(2,'0')}};pa.src=pill._src}catch(e){}
 pill.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();pill.click()}};
 pill.onclick=()=>{
  if(curPill===pill&&!player.paused){wantPlay=false;player.pause();return}
  if(curPill===pill&&wantPlay){wantPlay=false;stopPill(pill);return}
  playClip(pill);
 };
 msgDiv.appendChild(pill);msgDiv.appendChild(cap);
 if(textEl){
  const tg=document.createElement('button');tg.type='button';tg.className='showtxt';
  const lab=()=>lang==='ar'?(textEl.classList.contains('collapsed')?'اعرض النص':'اخفي النص'):(textEl.classList.contains('collapsed')?'Show text':'Hide text');
  tg.textContent=lab();
  tg.onclick=()=>{textEl.classList.toggle('collapsed');tg.textContent=lab();scrollEnd()};
  pill._reveal=()=>{textEl.classList.remove('collapsed');tg.textContent=lab()};
  msgDiv.appendChild(tg);
 }
 return pill;
}

function addFollow(intentId){
 let list=(FOLLOW[intentId]||[]).slice();
 if(lang==='ar'&&NEWFOLLOW[intentId]){NEWFOLLOW[intentId].forEach(id=>{if(newOK(id)){const e=NEWQ.find(x=>x.id===id);list.splice(Math.max(0,list.length-1),0,{t:{ar:e.q,en:e.q},i:id})}})}
 if(!list.length)return;
 const row=document.createElement('div');row.className='followrow';
 list.forEach(f=>{
  const c=document.createElement('button');c.className='chip mini';c.textContent=f.t[lang];
  c.onclick=()=>{row.remove();if(f.i==='handoff'){openDrawer()}else{ask(f.t[lang],f.i)}};
  row.appendChild(c);
 });
 chat.appendChild(row);scrollEnd();
}
function wavUrl(b64,mime){
 var bin=atob(b64),n=bin.length,buf=new Uint8Array(44+n),dv=new DataView(buf.buffer);
 var m=/rate=(\d+)/.exec(mime||''),rate=m?parseInt(m[1],10):24000;
 function w(o,t){for(var i=0;i<t.length;i++)buf[o+i]=t.charCodeAt(i)}
 w(0,'RIFF');dv.setUint32(4,36+n,true);w(8,'WAVE');w(12,'fmt ');dv.setUint32(16,16,true);dv.setUint16(20,1,true);dv.setUint16(22,1,true);
 dv.setUint32(24,rate,true);dv.setUint32(28,rate*2,true);dv.setUint16(32,2,true);dv.setUint16(34,16,true);w(36,'data');dv.setUint32(40,n,true);
 for(var i=0;i<n;i++)buf[44+i]=bin.charCodeAt(i);
 return URL.createObjectURL(new Blob([buf],{type:'audio/wav'}));
}
function renderLive(res){
 var m=addMsg('ai','');
 var tx=document.createElement('div');tx.className='aitext collapsed';tx.innerHTML=md(res.text);
 var pill=null;try{pill=addAudioPill(m,'live',tx,wavUrl(res.audio,res.mime))}catch(e){}
 if(!pill)tx.className='aitext';
 m.appendChild(tx);m.classList.add('voice');if(pill)addPersonaTag(m);scrollEnd();
 if(pill)playClip(pill);
 addFollow('welcome');
}
function askLive(q,fallback){
 var tp=document.createElement('div');tp.className='typing';tp.innerHTML='<i></i><i></i><i></i>';chat.appendChild(tp);scrollEnd();
 var done=false,ctl=(typeof AbortController!=='undefined')?new AbortController():null;
 var timer=setTimeout(function(){if(ctl)ctl.abort()},25000);
 function fin(fn,live){if(done)return;done=true;clearTimeout(timer);try{tp.remove()}catch(e){}if(live)busy=false;try{fn()}catch(e){busy=false}}
 fetch(BACKEND_URL,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,persona:persona,lang:lang}),signal:ctl?ctl.signal:undefined})
  .then(function(r){return r.json()})
  .then(function(res){
   if(res&&res.ok&&res.mode==='live'&&res.audio&&res.text){fin(function(){renderLive(res)},true)}
   else{fin(fallback)}
  })
  .catch(function(){fin(fallback)});
}
function ask(q,intentId){
 if(busy||!q.trim())return; endFlow(); busy=true; lastQ=q.trim();
 try{
  addMsg('user',esc(lastQ));
  const e=intentId?KB.find(x=>x.id===intentId):match(lastQ);
  const ho=['pricing','diagnosis','branches','fallback','b-handoff'].includes(e.id)||(ciRed&&e.id==='redflags');ciRed=false;
  const local=function(){reply(e[lang],ho,e.id)};
  // Free-typed questions go to the live backend only when it is configured and the local router sees no safety or price topic.
  if(BACKEND_URL&&!intentId&&e.id!=='pricing'&&e.id!=='diagnosis'){askLive(lastQ,local);return}
  local();
 }catch(err){busy=false}
}
const FLOWTXT={"o-open": "أهلًا بحضرتك. أنا سمر، مرافقتك الذكية في عيادات د. أحمد النجار. خد وقتك، وأنا سامعاك. وقبل أي سؤال، حاجة مهمة: اللي بتكتبه أو بتختاره هنا بيفضل على جهازك. مبيتبعتش لأي حد، إلا لو إنت دوست بنفسك على زرار واتساب العيادة. تحب أكلمك بأنهي لهجة؟ مصري ولا لبناني؟", "o-privacy": "وقبل أي سؤال، حاجة مهمة: اللي بتكتبه أو بتختاره هنا بيفضل على جهازك. مبيتبعتش لأي حد، إلا لو إنت دوست بنفسك على زرار واتساب العيادة.", "o-q-dialect": "تحب أكلمك بأنهي لهجة؟ مصري ولا لبناني؟", "o-q-worry": "إيه أكتر حاجة شاغلة بالك دلوقتي؟", "o-q-where": "وحضرتك فين دلوقتي؟ جوه مصر ولا بره؟", "o-loc-egypt": "جوه مصر، حلو. عندنا تلات فروع في القاهرة: مصر الجديدة، والتجمع الخامس، والهرم.", "o-loc-away": "من برّه مصر، أهلًا بيك. أول خطوة قبل حجز أي طيران هي استشارة أونلاين.", "ci-open": "أهلًا، أنا سمر، مرافقتك الذكية. ده اطمئنان عام من معلومات الدكتور المعتمدة، مش تقييم لحالتك. النهارده حاسس بإيه؟", "ci-ok": "حلو. افتكر: في أول ٧ لـ ١٤ يوم، تورم وكدمات خفيفة طبيعيين ومتوقعين، والمشي الخفيف بدري مفيد. ولو الإجراء نحت قوام، الالتزام بالمشد الطبي بالمدة اللي حددها الدكتور أساسي.", "ci-swell": "تورم وكدمات خفيفة طبيعيين ومتوقعين في أول ٧ لـ ١٤ يوم. والنتيجة النهائية بتستقر خلال ٣ لـ ٦ شهور. ولو ظهرت أي علامة من علامات الخطر، كلم العيادة فورًا.", "c-egypt-prep": "جوه مصر، حلو. عندنا تلات فروع في القاهرة: مصر الجديدة، والتجمع الخامس، والهرم. في تحاليل طبية وأشعات مبدئية لازم تعملها قبل ما نأكد ميعاد العملية. التدخين والفيب. وقف تام من أسبوعين لأربع أسابيع قبل العملية وبعدها. تمان ساعات على الأقل من غير أكل ولا شرب قبل التخدير. لو بتاخد أدوية سيولة أو مكملات عشبية، زي فيتامين إي أو أوميجا تلاتة، بلّغ الدكتور بيها قبل الميعاد بوقت كفاية، ما تفاجئناش يوم العملية. وهتوصلك كل التعليمات مكتوبة ومفصّلة على حالتك إنت، فمفيش حاجة هتتنسي.", "c-egypt-recovery": "جوه مصر، حلو. عندنا تلات فروع في القاهرة: مصر الجديدة، والتجمع الخامس، والهرم. فترة التعافي بتختلف من عملية لعملية، بس دي الخريطة العامة. شوية تورم وكدمات خفيفة، ده طبيعي ومتوقع. بالعكس، المشي الخفيف حلو من أول يوم، بيحرّك الدورة الدموية وبيأسّر الشفاء. غالبًا بترجع من سبعة لأربعتاشر يوم، حسب الإجراء. لو عملت حاجة في القوام، المشد الطبي مش اختياري. لازم تلتزم بيه بالمدة اللي حددها الدكتور، لأنه هو اللي بيشكّل الأنسجة وبيقلل التورم. الجيم بيرجع تدريجيًا بعد أربعة لست أسابيع، وبس بموافقة الدكتور. بتبدأ تبان بسرعة، بس بتستقر من تلاتة لست شهور.", "c-egypt-consultprivacy": "جوه مصر، حلو. عندنا تلات فروع في القاهرة: مصر الجديدة، والتجمع الخامس، والهرم. عندنا خصوصيتك خط أحمر، ومش بنساوم عليه بأي شكل. في سرّية طبية تامة، يعني تامة بمعنى الكلمة. وتجهيز بياناتك وصورك بيحصل محليًا على جهازك إنت، مفيش حاجة بتترفع لوحدها ولا بتروح لمكان ما تعرفوش. ولو حابب تشارك مرافق أو حد من العيلة في مكالمة الاستشارة، أهلًا وسهلًا. مكان هادي ونت كويس لمكالمة الفيديو.", "c-egypt-branches": "جوه مصر، حلو. عندنا تلات فروع في القاهرة: مصر الجديدة، والتجمع الخامس، والهرم. عندنا تلات فروع في القاهرة، وكل واحد ليه ناسه. مصر الجديدة، تلاتة وتمانين شارع الميرغني. التجمع الخامس، شارع التسعين الشمالي، في مركز يو إم سي الطبي، عيادة متين ستة وعشرين. الهرم، شارع المنصورية، جنب المتحف المصري الكبير. ولو إنت في الخليج أو برّه القاهرة، في استشارات أونلاين بتريّحك من السفر لمجرد سؤال أولي. دوس على زرار الواتساب تحت، وهنحجزلك أقرب ميعاد في الفرع اللي يناسبك.", "c-away-prep": "من برّه مصر، أهلًا بيك. أول خطوة قبل حجز أي طيران هي استشارة أونلاين. في تحاليل طبية وأشعات مبدئية لازم تعملها قبل ما نأكد ميعاد العملية. التدخين والفيب. وقف تام من أسبوعين لأربع أسابيع قبل العملية وبعدها. تمان ساعات على الأقل من غير أكل ولا شرب قبل التخدير. لو بتاخد أدوية سيولة أو مكملات عشبية، زي فيتامين إي أو أوميجا تلاتة، بلّغ الدكتور بيها قبل الميعاد بوقت كفاية، ما تفاجئناش يوم العملية. وهتوصلك كل التعليمات مكتوبة ومفصّلة على حالتك إنت، فمفيش حاجة هتتنسي.", "c-away-recovery": "من برّه مصر، أهلًا بيك. أول خطوة قبل حجز أي طيران هي استشارة أونلاين. فترة التعافي بتختلف من عملية لعملية، بس دي الخريطة العامة. شوية تورم وكدمات خفيفة، ده طبيعي ومتوقع. بالعكس، المشي الخفيف حلو من أول يوم، بيحرّك الدورة الدموية وبيأسّر الشفاء. غالبًا بترجع من سبعة لأربعتاشر يوم، حسب الإجراء. لو عملت حاجة في القوام، المشد الطبي مش اختياري. لازم تلتزم بيه بالمدة اللي حددها الدكتور، لأنه هو اللي بيشكّل الأنسجة وبيقلل التورم. الجيم بيرجع تدريجيًا بعد أربعة لست أسابيع، وبس بموافقة الدكتور. بتبدأ تبان بسرعة، بس بتستقر من تلاتة لست شهور.", "c-away-consultprivacy": "من برّه مصر، أهلًا بيك. أول خطوة قبل حجز أي طيران هي استشارة أونلاين. عندنا خصوصيتك خط أحمر، ومش بنساوم عليه بأي شكل. في سرّية طبية تامة، يعني تامة بمعنى الكلمة. وتجهيز بياناتك وصورك بيحصل محليًا على جهازك إنت، مفيش حاجة بتترفع لوحدها ولا بتروح لمكان ما تعرفوش. ولو حابب تشارك مرافق أو حد من العيلة في مكالمة الاستشارة، أهلًا وسهلًا. مكان هادي ونت كويس لمكالمة الفيديو.", "c-away-travel": "من برّه مصر، أهلًا بيك. أول خطوة قبل حجز أي طيران هي استشارة أونلاين. قبل ما تحجز أي طيران، ابعتلنا استشارة أونلاين. لأن الدكتور بيحدد لو الإجراء مناسب ليك، وبنحط خطة زمنية دقيقة، فبتسافر وإنت مرتاح البال، مش على البركة. إقامتك في القاهرة غالبًا من سبعة لأربعتاشر يوم، حسب العملية. ممنوع إلا بعد الفحص، والدكتور بيديك تصريح \"ملائم للسفر\"، عشان نقلل مخاطر التجلط والتورم."};
FLOWTXT['x']='';
Object.keys(FLOWTXT).forEach(k=>{if(k!=='x')KB.push({id:k,ar:FLOWTXT[k],en:FLOWTXT[k]})});
let ciRed=false,flowActive=false,flowSel={where:null,worry:null};
const WORRY=[{k:'prep',t:'التحضير قبل العملية'},{k:'recovery',t:'فترة التعافي'},{k:'travel',t:'السفر من برّه مصر'},{k:'consultprivacy',t:'الخصوصية والاستشارة'}];
const WHERE=[{k:'egypt',t:'جوه مصر'},{k:'away',t:'الخليج أو برّه مصر'}];
function flowOK(){return lang==='ar'&&(AUDIO_HAVE[persona]||[]).indexOf('o-open')>=0}
function sayCard(id,withTag,hero,noAudio){
 const m=addMsg('ai voice','');
 if(hero){const h=document.createElement('div');h.className='hero';h.innerHTML='<img src="'+PERSONAS[persona].img+'" alt="" onerror="this.remove()"><div class="hn"><b>'+PERSONAS[persona].ar+'</b><span>مرافقتك الذكية</span></div>';m.appendChild(h)}
 else if(withTag)addPersonaTag(m);
 if(noAudio){scrollEnd();return null}
 const tx=document.createElement('div');tx.className='aitext collapsed';tx.textContent=persona==='layan'?FLOWTXT[id].split('سمر').join('ليان'):FLOWTXT[id];
 let pill=null;try{pill=addAudioPill(m,id,tx)}catch(e){}
 if(!pill)tx.className='aitext';
 m.appendChild(tx);scrollEnd();return pill;
}
function optRow(opts,onPick){
 const row=document.createElement('div');row.className='followrow';
 opts.forEach(o=>{const c=document.createElement('button');c.className='chip mini';c.textContent=o.t;c.onclick=()=>{row.remove();onPick(o)};row.appendChild(c)});
 chat.appendChild(row);scrollEnd();
}
function chipsShow(on){const c=document.getElementById('chips');if(c)c.style.display=on?'':'none'}
function endFlow(){if(!flowActive)return;flowActive=false;chipsShow(true);scrollEnd()}
function prefetch(ids){try{ids.forEach(i=>{fetch(BASE+'audio/'+persona+'/'+i+'.mp3',{cache:'force-cache'}).catch(()=>{})})}catch(e){}}
function startFlow(skipDialect){
 setTimeout(()=>prefetch(['o-q-worry','o-q-where']),900);
 flowActive=true;flowSel={where:null,worry:null};chipsShow(false);
 const tpk=WORRY.find(x=>x.k===P.get('topic'));
 sayCard('o-open',false,true,!!(skipDialect||(tpk&&!window.__topicUsed)));
 if(tpk&&!window.__topicUsed){window.__topicUsed=1;flowSel.worry=tpk;addMsg('user',esc(tpk.t));askWhere(false)}else if(skipDialect){askWorry(false)}else{
  optRow([{k:'samar',t:'مصري (سمر)'},{k:'layan',t:'لبناني (ليان)'}],o=>{
   addMsg('user',esc(o.t));
   if(persona!==o.k){persona=o.k;try{localStorage.setItem('cjr-persona',o.k)}catch(e){}renderChrome();chipsShow(false)}
   askWorry(true);
  });
 }
}
function askWorry(play){
 const p=sayCard('o-q-worry',true,false);if(play&&p)playClip(p);
 optRow(WORRY,o=>{addMsg('user',esc(o.t));flowSel.worry=o;prefetch(['c-egypt-'+(o.k==='travel'?'branches':o.k),'c-away-'+o.k]);askWhere(true)});
}
function askWhere(play){
 const p=sayCard('o-q-where',true,false);if(play&&p)playClip(p);
 optRow(WHERE,o=>{addMsg('user',esc(o.t));flowSel.where=o;flowReply()});
}
function flowReply(){
 const w=flowSel.where,r=flowSel.worry;
 let topic=r.k;
 if(r.k==='travel'&&w.k==='egypt')topic='branches';
 if(r.k!=='travel'&&false)topic=r.k;
 const id='c-'+w.k+'-'+topic;
 const e=KB.find(x=>x.id===id);
 const tag=document.createElement('div');tag.className='flowtag';tag.textContent='على حسب اختيارك: '+w.t+' · '+r.t;chat.appendChild(tag);
 flowActive=false;chipsShow(true);busy=true;
 reply(e.ar,false,id);
 setTimeout(()=>{addFollowTopic(topic)},520);
}
function addFollowTopic(t){try{addFollow(t)}catch(e){}}
function checkIn(){
 endFlow();if(busy)return;
 addMsg('user',esc('اطمّن عليّا النهارده'));
 const p=sayCard('ci-open',true,false);if(p)playClip(p);
 optRow([{k:'ok',t:'ماشي تمام'},{k:'swell',t:'فيه تورم وكدمات خفيفة'},{k:'red',t:'حاسس بحاجة من علامات الخطر'},{k:'q',t:'عندي سؤال تاني'}],o=>{
  const map={ok:'ci-ok',swell:'ci-swell',red:'redflags',q:'b-handoff'};
  if(o.k==='red')ciRed=true;ask(o.t,map[o.k]);
 });
}
function renderChrome(){
 const S=STR[lang];
 const rootEl=document.getElementById('cjr-root');
 rootEl.lang=lang;
 rootEl.dir=lang==='ar'?'rtl':'ltr';
 
 hdrTitle.textContent=S.hdrTitle; hdrSub.textContent=S.hdrSub;
 renderPswitch();
 clearBtn.textContent=S.clear; langBtn.textContent=S.lang;
 q.placeholder=S.placeholder;
 dTitle.textContent=S.dTitle; dSub.textContent=S.dSub; dL1.textContent=S.dL1; dL2.textContent=S.dL2;
 const chipsEl=document.getElementById('chips'); chipsEl.innerHTML='';
 KB.filter(e=>e.chip).forEach(e=>{
  const c=document.createElement('button');c.className='chip';c.textContent=e.chip[lang];
  c.onclick=()=>ask(e.chip[lang],e.id);chipsEl.appendChild(c);
 });
 if(flowOK()){const ci=document.createElement('button');ci.className='chip';ci.textContent='اطمّن عليّا النهارده';ci.onclick=()=>checkIn();chipsEl.appendChild(ci)}
 const wc=document.createElement('button');wc.className='chip';wc.textContent=lang==='ar'?'اتكلم مع واتساب العيادة':'Chat on WhatsApp';
 wc.onclick=()=>openDrawer();chipsEl.appendChild(wc);
 buildDrawer();
}
let selI=null,selL=null;
function buildDrawer(){
 const S=STR[lang];
 const fill=(el,arr,key)=>{el.innerHTML='';arr.forEach((v,i)=>{
  const c=document.createElement('button');c.className='d-chip'+((key==='i'?selI:selL)===i?' sel':'');
  c.textContent=v;c.onclick=()=>{if(key==='i')selI=i;else selL=i;buildDrawer()};el.appendChild(c);})};
 fill(dInterests,S.interests,'i'); fill(dLocs,S.locs,'l');
 if(selI!==null&&selL!==null){
  dPreview.textContent=S.msg(S.interests[selI],S.locs[selL],lastQ);
  waGo.disabled=false;
 }else{dPreview.textContent=S.previewEmpty;waGo.disabled=true}
 waGo.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="#0d1117"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm5.2 14.2c-.2.6-1.2 1.1-1.7 1.2-.4 0-.9.2-3-.6-2.5-1-4.1-3.6-4.2-3.8-.1-.2-1-1.4-1-2.6s.6-1.8.9-2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5s.8 1.9.8 2c.1.1.1.3 0 .5l-.3.5c-.2.2-.4.4-.2.8.2.3.9 1.4 1.9 2.3 1.3 1.2 2.4 1.5 2.7 1.6.3.2.5.1.7-.1l.9-1c.2-.3.4-.2.7-.1l.9-1c.2-.3.4-.2.7-.1l1.9.9c.3.1.5.2.5.3.1.2.1.7-.2 1.4z"/></svg>'+S.waGo;
}
waGo.onclick=()=>{
 const S=STR[lang];
 const url='https://wa.me/'+WA_NUMBER+'?text='+encodeURIComponent(S.msg(S.interests[selI],S.locs[selL],lastQ));
 window.open(url,'_blank','noopener');
};
function openDrawer(){buildDrawer();const d=document.getElementById('cjrDlg');if(typeof d.showModal==='function'){d.showModal()}else{d.setAttribute('open','')}}
function closeDrawer(){const d=document.getElementById('cjrDlg');if(typeof d.close==='function'){d.close()}else{d.removeAttribute('open')}}
dClose.onclick=()=>closeDrawer(); cjrDlg.addEventListener('click',e=>{if(e.target===cjrDlg)closeDrawer()});
wabtn.onclick=()=>openDrawer();
langBtn.onclick=()=>{lang=lang==='ar'?'en':'ar';start()};
clearBtn.onclick=()=>start(false);
function submitQ(){const v=q.value;if(!v||!v.trim())return;q.value='';ask(v)}
send.addEventListener('click',function(e){e.preventDefault();submitQ()});
q.addEventListener('keydown',function(e){if(e.key==='Enter'||e.keyCode===13){e.preventDefault();submitQ()}});
send.addEventListener('pointerdown',function(e){e.preventDefault()});
send.addEventListener('mousedown',function(e){e.preventDefault()});
function start(skipDialect){
 try{wantPlay=false;player.pause();stopPill(curPill)}catch(e){}
 chat.innerHTML=''; lastQ=''; busy=false; flowActive=false;
 renderChrome();
 if(flowOK()){startFlow(skipDialect===true);return}
 chipsShow(true);
 const w=KB.find(e=>e.id==='welcome');
 let wt=w[lang];
 if(persona==='samar'){wt=wt.split('ليان').join('سمر').split('Layan').join('Samar')}
 const wm=addMsg('ai',md(wt));addPersonaTag(wm);addAudioPill(wm,'welcome');
 const d=document.createElement('div');d.className='disclaimer';d.textContent=STR[lang].disclaimer;chat.appendChild(d);
 scrollEnd();
}
start();
{const v=document.getElementById('vstamp');if(v)v.textContent+=' js'}
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(()=>setTimeout(scrollEnd,60));
if(P.get('demo')==='price'){
 chat.innerHTML='';
 setTimeout(()=>ask(lang==='ar'?'بكام شد البطن؟':'How much is a tummy tuck?'),300);
}
if(P.get('demo')==='convo'){
 setTimeout(()=>ask(lang==='ar'?'ايه التحضير قبل العملية؟':'How should I prepare before surgery?','prep'),300);
 setTimeout(()=>ask(lang==='ar'?'والسعر بكام؟':'And how much does it cost?'),1400);
 setInterval(scrollEnd,400);
}
if(P.get('demo')==='vaser'){
 chat.innerHTML='';
 setTimeout(()=>ask(lang==='ar'?'ايه قصة الفيزر ده؟':'What is VASER contouring?','vaser'),300);
}
if(P.get('demo')==='gyno'){
 chat.innerHTML='';
 setTimeout(()=>ask(lang==='ar'?'عندي تثدي، في حل؟':'I have gynecomastia, is there a fix?','gyno'),300);
}
if(P.get('demo')==='drawer'){
 setTimeout(()=>{ask(lang==='ar'?'بكام شد البطن؟':'How much is a tummy tuck?')},300);
 setTimeout(()=>openDrawer(),1600);
}
})();