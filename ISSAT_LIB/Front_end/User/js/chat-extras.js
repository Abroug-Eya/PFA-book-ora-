// ── EXTRA: Mood  ────────────────────────────────────
const MOOD_MAP = {
  // Arabic moods
  "متيقر|فادد|ما عنديش خلق|تاعب|مريض": {
    mood: "زهقان 😴",
    picks: [
      "The Alchemist",
      "Atomic Habits",
      "The Hitchhiker's Guide",
      "Into the Wild",
    ],
    tip: "هاذا وقت الكتب الخفيفة الملهمة — تقرا شوية وترجع للحياة 💪",
  },
  "حزين|مكسور|تعبان قلبياً|زعلان|مجروح": {
    mood: "حزين 💔",
    picks: [
      "Man's Search for Meaning",
      "The Fault in Our Stars",
      "Me Before You",
      "The Notebook",
    ],
    tip: "الكتب ما تحلش المشاكل امّا تخليك تحس روحك مش وحدك 🤗",
  },
  "فرحان|مبسوط|هاني|في أحسن حالاتي|نشيط": {
    mood: "فرحان 🎉",
    picks: [
      "The Hitchhiker's Guide",
      "Good Omens",
      "Around the World in 80 Days",
      "Treasure Island",
    ],
    tip: "وقت المغامرات والكوميديا — تضحك وتتمتع أكثر 😂",
  },
  "خايف|قلقان|توتر|stressed|anxious": {
    mood: "قلقان 😰",
    picks: [
      "The Power of Now",
      "Meditations",
      "Man's Search for Meaning",
      "Atomic Habits",
    ],
    tip: "كتب الفلسفة والتطوير الذاتي تساعد تهدى وترتب أفكارك 🧘",
  },
  "محتاج تحفيز|depressed|باخل|مدبرم ": {
    mood: "محتاج تحفيز 🔥",
    picks: [
      "Atomic Habits",
      "The 7 Habits of Highly Effective People",
      "Zero to One",
      "Steve Jobs",
    ],
    tip: "صفحة واحدة من Atomic Habits كافية توقف العوامة 😂💪",
  },
  "فضولي|محب معرفة|curious|نحب نتعلم": {
    mood: "فضولي 🧐",
    picks: [
      "A Brief History of Time",
      "The Science of Interstellar",
      "Thinking Fast and Slow",
      "Fermat's Last Theorem",
    ],
    tip: "الفضول أقوى محرك للتعلم — وأنت تجي للمكتبة دليل كافي 😄",
  },
  "رومانسي|في حب|عاشق|romantic": {
    mood: "رومانسي 💕",
    picks: [
      "The Notebook",
      "Me Before You",
      "The Fault in Our Stars",
      "Pride and Prejudice",
    ],
    tip: "وادي الحب اللي ما فيه WiFi يقطع 😂 تمتع بكل صفحة!",
  },
  "خايب الظن|cynical|ما نصدق|متشائم": {
    mood: "متشائم 😒",
    picks: [
      "1984",
      "Animal Farm",
      "Crime and Punishment",
      "Beyond Good and Evil",
    ],
    tip: "متشائم؟ اقرا Orwell وتلقى السبب الحقيقي 😂 بصح ربما تتشاءم أكثر...",
  },
};

// ── EXTRA: Author Search Data ─────────────────────────────────────
const AUTHOR_BIOS = {
  "j.k. rowling|rowling|رولينغ": {
    name: "J.K. Rowling",
    bio: "كاتبة بريطانية كتبت Harry Potter وهي عايشة في فقر مدقع — رفضوها 12 دار نشر قبل النجاح 💪",
    books: ["Harry Potter"],
    fact: "كتبت الجزء الأول في مقاهي أدنبرة باش يكون دافئ مجاناً 😅",
  },
  "tolkien|tolkeen|تولكين": {
    name: "J.R.R. Tolkien",
    bio: "أستاذ أكسفورد، خبير لغات، وباني أكبر عالم خيالي في التاريخ — The Lord of the Rings 🧙‍♂️",
    books: ["The Lord of the Rings", "The World of Ice & Fire"],
    fact: "اخترع لغات كاملة لعالمه — Elvish و Dwarvish بقواعد نحوية حقيقية! 🤯",
  },
  "george r.r. martin|martin|مارتن": {
    name: "George R.R. Martin",
    bio: "كاتب Game of Thrones — معروف بقتل الشخصيات المحبوبة بلا رحمة 😂",
    books: ["Game of Thrones", "The World of Ice & Fire"],
    fact: "الجزء 6 من Winds of Winter ما زال ما كملوش منذ 2011 — والناس لا تزال تستنى 😭",
  },
  "orwell|أورويل": {
    name: "George Orwell",
    bio: "كاتب بريطاني، ناقد للفاشية والستالينية — كتب 1984 وهو مريض بالسل، مات بعد نشره بسنة 😢",
    books: ["1984", "Animal Farm"],
    fact: "اسمو الحقيقي Eric Blair — 'George Orwell' اسم مستعار 🕵️",
  },
  "stephen king|king|ستيفن كينج": {
    name: "Stephen King",
    bio: "ملك الرعب — كتب أكثر من 60 رواية، كثير منها أصبح أفلام أيقونية 👑",
    books: ["It", "The Shining"],
    fact: "كتب Carrie وهرسها في سلة المهملات — زوجته أخرجتها وأقنعتو يكملها 😂",
  },
  "paulo coelho|coelho|كويلو": {
    name: "Paulo Coelho",
    bio: "كاتب برازيلي، The Alchemist أكثر كتاب مترجم من كاتب حي في التاريخ 🌍",
    books: ["The Alchemist"],
    fact: "The Alchemist بيع أكثر من 65 مليون نسخة في 80 لغة 🤯",
  },
  "asimov|أسيموف": {
    name: "Isaac Asimov",
    bio: "عبقري الخيال العلمي — كتب أو حرر أكثر من 500 كتاب في مجالات مختلفة 🚀",
    books: ["Foundation"],
    fact: "اخترع مصطلح 'robotics' وقوانين الروبوتات الثلاثة اللي ما زال العلم يناقشها 🤖",
  },
  "frank herbert|herbert": {
    name: "Frank Herbert",
    bio: "كاتب Dune — بنى أعمق عالم خيال علمي في التاريخ، ملهم Star Wars وMatrix 🪱",
    books: ["Dune"],
    fact: "Dune مبني على دراسة حقيقية للبيئة والسياسة — Herbert بحث سنوات قبل الكتابة 📚",
  },
  "dostoevsky|dostoyevsky|دوستويفسكي": {
    name: "Fyodor Dostoevsky",
    bio: "كاتب روسي عظيم — اعتُقل وكاد يُعدم قبل ما تُخفَّف حكمته. تجربته ظهرت في رواياته 📖",
    books: ["Crime and Punishment", "The Brothers Karamazov"],
    fact: "كتب The Gambler في 26 يوم فقط باش يسدد ديونه — والرواية عن القمار بالصدفة 😅",
  },
  "marcus aurelius|أوريليوس|مارك": {
    name: "Marcus Aurelius",
    bio: "إمبراطور روما الفيلسوف — Meditations كتبها لنفسه، ما قصدش ينشرها 🏛️",
    books: ["Meditations"],
    fact: "حكم روما 19 سنة وفيلسوف رواقي في نفس الوقت — من أندر الناس في التاريخ 👑",
  },
};

// ── EXTRA: Book Comparisons ───────────────────────────────────────
const COMPARISONS = {
  dune_foundation: {
    books: ["Dune", "Foundation"],
    text: `⚖️ **Dune vs Foundation** — الكلاسيكين!

**Dune** (Frank Herbert):
• تركيز على الإيكولوجيا، الدين، والسياسة
• شخصيات عميقة وعالم حسي جداً
• حبكة أبطأ لكن أغنى

**Foundation** (Isaac Asimov):
• تركيز على الرياضيات والحضارة الإنسانية
• مقياس تاريخي ضخم عبر آلاف السنين
• أكثر فكرية وأقل عاطفية

🏆 **توصية:** إذا تحب الشخصيات والعالم البنّاء → Dune
إذا تحب الأفكار الكبيرة والتاريخ → Foundation
موجودين في المكتبة ✅ — اقرا الاثنين 😂`,
  },
  "1984_animal_farm": {
    books: ["1984", "Animal Farm"],
    text: `⚖️ **1984 vs Animal Farm** — Orwell الكبير!

**1984:**
• رواية كاملة، مخيفة، ومفصّلة
• دولة توتاليتارية تتحكم في الواقع نفسو
• قراءة ثقيلة لكن تستاهل

**Animal Farm:**
• نكملوها — 100 صفحة برك!
• حيوانات تمثل الثورة الروسية برمزية ذكية
• تقراها في بعد الظهر وتفكر فيها أسبوع

🏆 **توصية:** إذا وقتك محدود → Animal Farm
إذا تبغي تجربة كاملة → 1984
كليهم متاحين ✅`,
  },
  harry_lord: {
    books: ["Harry Potter", "The Lord of the Rings"],
    text: `⚖️ **Harry Potter vs Lord of the Rings** — معركة الفانتازيا!

**Harry Potter:**
• أقرب للعالم الحديث، أسهل قراءة
• مغامرة + تشويق + فكاهة
• مناسب لكل الأعمار

**Lord of the Rings:**
• ملحمة كاملة بعالم مبني من الصفر
• كلاسيك الكلاسيكات — بصح أثقل
• عمق فلسفي وشعري أكبر

🏆 **توصية:** إذا مبتدئ → Harry Potter أولاً
إذا عندك تجربة في الفانتازيا → Lord of the Rings
كليهم متاحين ✅ 🧙‍♂️`,
  },
  clean_pragmatic: {
    books: ["Clean Code", "The Pragmatic Programmer"],
    text: `⚖️ **Clean Code vs The Pragmatic Programmer** — للمبرمجين!

**Clean Code (Robert Martin):**
• يركز على الكود نفسه — أسماء، functions، classes
• قواعد محددة وعملية
• أحياناً controversial لكن مفيد جداً

**The Pragmatic Programmer:**
• أشمل — career، أدوات، mindset
• نصايح تبقى معاك طول مسيرتك
• أقل technical، أكثر حكمة

🏆 **توصية:** للمبرمج الجديد → Clean Code أولاً
للمبرمج يبغي يكبّر → Pragmatic Programmer
كليهم في المكتبة ✅ 💻`,
  },
};

// ── EXTRA: Reading Time Estimator ─────────────────────────────────
const BOOK_PAGES = {
  "harry potter": 309,
  "the lord of the rings": 1178,
  dune: 688,
  foundation: 255,
  1984: 328,
  "animal farm": 112,
  "the alchemist": 208,
  "atomic habits": 320,
  "clean code": 431,
  "the pragmatic programmer": 352,
  "gone girl": 422,
  "the da vinci code": 454,
  "the silent patient": 368,
  meditations: 254,
  "the republic": 416,
  "the notebook": 214,
  "me before you": 369,
  "the fault in our stars": 313,
  "rich dad poor dad": 207,
  "zero to one": 195,
  "thinking, fast and slow": 499,
  "man's search for meaning": 165,
  "crime and punishment": 671,
  "the brothers karamazov": 796,
  "introduction to algorithms": 1292,
  "steve jobs": 656,
};

function estimateReadingTime(title) {
  const key = title.toLowerCase().trim();
  let pages = null;
  for (const [k, p] of Object.entries(BOOK_PAGES)) {
    if (key.includes(k) || k.includes(key)) {
      pages = p;
      break;
    }
  }
  if (!pages) return null;
  // avg reading speed: 250 words/min, ~250 words/page
  const minutes = Math.round(pages * 1.5); // ~1.5 min/page average
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return { pages, hours, mins };
}

// ── EXTRA: Reading Quiz ───────────────────────────────────────────
const QUIZ_QUESTIONS = [
  {
    q: "🎯 **سؤال سريع:** مين كاتب 1984؟",
    a: "george orwell|أورويل|orwell",
    correct: "صح! George Orwell 🎉 — اسمو الحقيقي Eric Blair لكن",
    wrong: "اللي كتب 1984 هو **George Orwell** 📖 — ما تخلطوش بـ Tolkien 😂",
  },
  {
    q: "🎯 **سؤال سريع:** في كتاب Dune، شنية اسم الكوكب الرئيسي؟",
    a: "arrakis|أراكيس|arrakees",
    correct: "براڤو! Arrakis 🏜️ — كوكب التوابل والدودة العملاقة!",
    wrong: "الجواب الصح هو **Arrakis** 🏜️ — كوكب الرمال في Dune",
  },
  {
    q: "🎯 **سؤال سريع:** قداش كتاب عندنامن كتاب في مكتبة BOOkAURA؟",
    a: null, // dynamic
    correct: null,
    wrong: null,
    dynamic: true,
  },
  {
    q: "🎯 **سؤال سريع:** مين كتب The Alchemist؟",
    a: "paulo coelho|كويلو|coelho",
    correct: "ممتاز! Paulo Coelho 🌍 — برازيلي غير الأدب العالمي",
    wrong: "الجواب هو **Paulo Coelho** 🌍 — مش Paulo Salave'a 😂",
  },
  {
    q: "🎯 **سؤال سريع:** في Harry Potter، شنو اسم المدرسة السحرية؟",
    a: "hogwarts|هوغوارتس|hogwort",
    correct: "صح تماماً! Hogwarts ⚡ — والبيت؟ Gryffindor ولا Slytherin؟ 😂",
    wrong: "**Hogwarts** طبعاً ⚡ — اذا م تذكرتش؟ نرسلولك رسالة بالبومة 🦉",
  },
];

let activeQuiz = null;
let quizScore = 0;
let quizTotal = 0;

// ── EXTRA: Random Book Picker ─────────────────────────────────────
function getRandomBook(filterFn = null) {
  const pool = filterFn ? booksCatalog.filter(filterFn) : booksCatalog;
  if (!pool.length) return null;
  return pool[Math.floor(Math.random() * pool.length)];
}

// ── EXTRA: Top Books Per Category (most "famous") ─────────────────
const TOP_PICKS = {
  Fantasy: "Harry Potter",
  "Science Fiction": "Dune",
  Mystery: "The Art Of Hacking",
  Suspense: "The Silent Patient",
  Romance: "The Fault in Our Stars",
  Horror: "It",
  Adventure: "The Alchemist",
  "Historical Fiction": "The Book Thief",
  Biography: "Steve Jobs",
  "Personal Development": "Atomic Habits",
  Philosophy: "Meditations",
  Psychology: "Thinking, Fast and Slow",
  Religion: "The Quran",
  Politics: "1984",
  "Business & Economics": "Rich Dad Poor Dad",
  Programming: "Clean Code",
  "Computer Science": "Introduction to Algorithms",
  Mathematics: "Fermat's Last Theorem",
};

// ── EXTRA: Book of the Day (changes daily) ────────────────────────
function getBookOfTheDay() {
  const seed = new Date().toDateString(); // changes each day
  let hash = 0;
  for (const c of seed)
    hash = (hash * 31 + c.charCodeAt(0)) % booksCatalog.length;
  return booksCatalog[hash];
}

// ── EXTRA: Search by Author ───────────────────────────────────────
function searchByAuthor(query) {
  const q = query.toLowerCase().trim();
  const found = booksCatalog.filter(
    (b) =>
      b.author.toLowerCase().includes(q) ||
      q.includes(b.author.toLowerCase().split(" ")[1] || ""),
  );
  return found;
}

// ── EXTRA: Available Books Only ───────────────────────────────────
function getAvailableOnly(category = null) {
  return booksCatalog.filter(
    (b) => b.available && (!category || b.category === category),
  );
}

// ── EXTRA: Response Builders ──────────────────────────────────────
function buildMoodResponse(mood, moodData) {
  const available = moodData.picks
    .map((t) =>
      booksCatalog.find((b) => b.title.toLowerCase().includes(t.toLowerCase())),
    )
    .filter(Boolean);

  let reply = `${mood} — فهمتك! 😊\n${moodData.tip}\n\n📚 **توصياتي حسب مزاجك:**\n`;
  if (available.length) {
    available.forEach((b, i) => {
      const desc = getBookDescription ? getBookDescription(b.title) : "";
      reply += `${i + 1}. **${b.title}** لـ ${b.author} — ${b.available ? "متاح ✅" : "معار ❌"}\n`;
      if (desc) reply += `   _${desc}_\n`;
    });
  } else {
    reply += moodData.picks
      .slice(0, 3)
      .map((t, i) => `${i + 1}. **${t}**`)
      .join("\n");
  }
  reply += '\n\nقول "آخر" باش نوريلك غيرها 🎲';
  return reply;
}

function buildAuthorResponse(query) {
  const q = query.toLowerCase();
  for (const [pattern, data] of Object.entries(AUTHOR_BIOS)) {
    if (pattern.split("|").some((p) => q.includes(p))) {
      const authorBooks = data.books
        .map((t) =>
          booksCatalog.find((b) =>
            b.title.toLowerCase().includes(t.toLowerCase()),
          ),
        )
        .filter(Boolean);

      let reply = `✍️ **${data.name}**\n\n${data.bio}\n\n`;
      reply += `💡 **معلومة ما تعرفهاش:** ${data.fact}\n\n`;
      if (authorBooks.length) {
        reply += `📚 **كتبو في مكتبتنا:**\n`;
        authorBooks.forEach((b) => {
          reply += `• **${b.title}** — ${b.available ? "متاح ✅" : "معار ❌"}\n`;
        });
      }
      return reply;
    }
  }
  // fallback: search catalog
  const found = searchByAuthor(query);
  if (found.length) {
    let reply = `✍️ وجدت **${found.length} كتاب** لهذا الكاتب:\n\n`;
    found.forEach((b) => {
      reply += `• **${b.title}** (${b.category}) — ${b.available ? "متاح ✅" : "معار ❌"}\n`;
    });
    return reply;
  }
  return null;
}

function buildComparisonResponse(low) {
  for (const [key, data] of Object.entries(COMPARISONS)) {
    const bookNames = data.books.map((b) => b.toLowerCase());
    const matchCount = bookNames.filter((name) =>
      name.split(" ").some((word) => word.length > 3 && low.includes(word)),
    ).length;
    if (matchCount >= 2) return data.text;
  }
  return null;
}

function buildReadingTimeResponse(query) {
  const found = findBook ? findBook(query) : null;
  if (!found) return null;
  const rt = estimateReadingTime(found.title);
  if (!rt) return null;

  const sessions = {
    daily30: Math.ceil((rt.hours * 60 + rt.mins) / 30),
    daily60: Math.ceil((rt.hours * 60 + rt.mins) / 60),
  };

  return `⏱️ **${found.title}** — تقدير وقت القراءة:

📖 **عدد الصفحات:** ~${rt.pages} صفحة
⏰ **وقت القراءة:** حوالي ${rt.hours > 0 ? `${rt.hours} ساعة` : ""} ${rt.mins > 0 ? `و${rt.mins} دقيقة` : ""}

📅 **إذا قريت:**
• **30 دقيقة/يوم** → تكمل في ~${sessions.daily30} يوم
• **ساعة/يوم** → تكمل في ~${sessions.daily60} يوم

${rt.hours > 8 ? "⚠️ كتاب ثقيل — خذ وقتك، مش مسابقة! 😅" : "✅ كتاب معقول — تنجم تخلصو قبل 14 يوم الإعارة 🎉"}`;
}

// ── EXTRA: Quiz Handler ───────────────────────────────────────────
function handleQuiz(low) {
  if (activeQuiz !== null) {
    // Check answer
    const q = QUIZ_QUESTIONS[activeQuiz];
    if (q.dynamic) {
      // Book count question
      const userNum = low.match(/\d+/)?.[0];
      const correct =
        userNum && Math.abs(parseInt(userNum) - booksCatalog.length) <= 5;
      activeQuiz = null;
      quizTotal++;
      if (correct) {
        quizScore++;
        return `✅ قريب! عندنا **${booksCatalog.length} كتاب** بالضبط 🎉\nنتيجتك: **${quizScore}/${quizTotal}** ${quizScore === quizTotal ? "⭐ مثالي!" : "💪 كمّل!"}`;
      } else {
        return `❌ الجواب الصح: **${booksCatalog.length} كتاب** 📚\nنتيجتك: **${quizScore}/${quizTotal}**`;
      }
    }
    activeQuiz = null;
    quizTotal++;
    const isCorrect = q.a.split("|").some((ans) => low.includes(ans));
    if (isCorrect) {
      quizScore++;
      return `✅ ${q.correct}\nنتيجتك: **${quizScore}/${quizTotal}** ${quizScore === quizTotal ? "⭐ عبقري!" : "💪"}`;
    } else {
      return `❌ ${q.wrong}\nنتيجتك: **${quizScore}/${quizTotal}**`;
    }
  }

  if (/(كويز|quiz|اختبار|سؤال|امتحن معرفتي|نلعبو |نلعبو لعبة)/i.test(low)) {
    const idx = Math.floor(Math.random() * QUIZ_QUESTIONS.length);
    const q = QUIZ_QUESTIONS[idx];
    activeQuiz = idx;

    if (q.dynamic) {
      return `${q.q}\n(عدد الكتب الكلي في BOOKAURA؟)\n\n✏️ اكتب جوابك! 👇`;
    }
    return `${q.q}\n\n✏️ اكتب جوابك! 👇`;
  }
  return null;
}

// ── EXTRA: Book of the Day Response
function buildBookOfDayResponse() {
  const book = getBookOfTheDay();
  const desc = getBookDescription ? getBookDescription(book.title) : "";
  return `🌟 **كتاب اليوم — ${new Date().toLocaleDateString("ar-TN")}**

**${book.title}** لـ ${book.author}
📂 التصنيف: ${book.category}
${book.available ? "✅ متاح باش تتسلفو الآن!" : "❌ معار حالياً — ارجع قريباً"}

${desc ? `📝 ${desc}` : ""}

كتاب اليوم يتغير كل يوم — ارجع غدوة باش تشوف الجديد 😊`;
}

//  EXTRA: Surprise Me Response
function buildSurpriseResponse() {
  const available = booksCatalog.filter((b) => b.available);
  const pick = available[Math.floor(Math.random() * available.length)];
  const desc = getBookDescription ? getBookDescription(pick.title) : "";

  const intros = [
    "🎲 ربحت بالزهر —",
    "🎯 المحظوظ اليوم —",
    "🔮 البوصلة اختارت —",
    "✨ الكون اختارك باش تقرا —",
  ];
  const intro = intros[Math.floor(Math.random() * intros.length)];

  return `${intro} **${pick.title}** لـ ${pick.author}!

📂 التصنيف: ${pick.category}
✅ متاح الآن

${desc ? `📝 ${desc}` : ""}

ما عجبكش؟ قول "فاجئني مرة أخرى" وندور من جديد 😂`;
}

// ── EXTRA: Available Books Summary
function buildAvailableResponse(category = null) {
  const avail = getAvailableOnly(category);
  if (!avail.length)
    return `😅 ما فماش كتاب متاح ${category ? `في ${category}` : ""} الآن — ارجع قريباً!`;

  let reply = `✅ **الكتب المتاحة حالياً${category ? ` في ${category}` : ""}** (${avail.length} كتاب):\n\n`;
  const cats = [...new Set(avail.map((b) => b.category))];

  if (!category) {
    cats.slice(0, 5).forEach((cat) => {
      const catBooks = avail.filter((b) => b.category === cat);
      reply += `**${cat}** (${catBooks.length}):\n`;
      catBooks.slice(0, 3).forEach((b) => (reply += `  • ${b.title}\n`));
      if (catBooks.length > 3)
        reply += `  ... و${catBooks.length - 3} كتب أخرى\n`;
      reply += "\n";
    });
    if (cats.length > 5) reply += `_...و${cats.length - 5} تصنيف آخر_\n`;
  } else {
    avail.forEach((b) => {
      const desc = getBookDescription ? getBookDescription(b.title) : "";
      reply += `• **${b.title}** لـ ${b.author}\n`;
      if (desc) reply += `  _${desc}_\n`;
    });
  }
  return reply;
}

//  EXTRA: Best Seller / Top Picks
function buildTopPicksResponse() {
  let reply = `🏆 **أفضل كتاب في كل تصنيف** (حسب الشهرة):\n\n`;
  let count = 0;
  for (const [cat, title] of Object.entries(TOP_PICKS)) {
    const book = booksCatalog.find((b) =>
      b.title.toLowerCase().includes(title.toLowerCase()),
    );
    if (book) {
      reply += `${++count}. **${cat}** → _${book.title}_ ${book.available ? "✅" : "❌"}\n`;
    }
  }
  reply += "\n✅ = متاح | ❌ = معار\nقلي اسم التصنيف باش نعطيك توصيات أكثر! 📚";
  return reply;
}

// ── MAIN EXTRA HANDLER

(function patchGenerateBotResponse() {
  const _original = generateBotResponse;

  generateBotResponse = function (userMsg) {
    const msg = userMsg.trim();
    const low = msg.toLowerCase();

    // 1. Quiz
    const quizReply = handleQuiz(low);
    if (quizReply) return quizReply;

    // 2. Book of the Day
    if (/(كتاب اليوم|book of the day|توصية اليوم|يوميا)/i.test(low)) {
      return buildBookOfDayResponse();
    }

    // 3. Surprise / Random
    if (
      /(فاجئني|اختارلي|عشوائي|surprise|random|ما عرفتش شنية نقرا|ما عارف نختار)/i.test(
        low,
      )
    ) {
      return buildSurpriseResponse();
    }

    // 4. Mood-based picks
    for (const [pattern, data] of Object.entries(MOOD_MAP)) {
      if (new RegExp(pattern, "i").test(low)) {
        const moodLabel = `مزاجك ${data.mood}`;
        lastRecommendationCategory = data.picks[0];
        return buildMoodResponse(moodLabel, data);
      }
    }

    // 5. Comparison (vs / ضد / مقارنة)
    if (/(vs|versus|ضد|مقارنة|أحسن من|قارن)/i.test(low)) {
      const cmp = buildComparisonResponse(low);
      if (cmp) return cmp;
    }

    // 6. Author search
    if (/(كاتب|مؤلف|author|كتب|من كتب)/i.test(low)) {
      const query = low.replace(/كاتب|مؤلف|author|من كتب|كتب/g, "").trim();
      if (query.length > 2) {
        const authorReply = buildAuthorResponse(query);
        if (authorReply) return authorReply;
      }
    }
    // direct author name patterns
    const authorDirectPatterns = Object.keys(AUTHOR_BIOS).join("|");
    if (new RegExp(authorDirectPatterns, "i").test(low)) {
      const authorReply = buildAuthorResponse(low);
      if (authorReply) return authorReply;
    }

    // 7. Reading time estimate
    if (/(وقت القراءة|كم وقت|قداش تأخذ|reading time|كم ساعة)/i.test(low)) {
      const query = low
        .replace(
          /وقت القراءة|كم وقت|قداش تأخذ|reading time|كم ساعة|نقرا|تقرا|باش|وقت/g,
          "",
        )
        .trim();
      if (query.length > 2) {
        const rt = buildReadingTimeResponse(query);
        if (rt) return rt;
      }
    }

    // 8. Available books only
    if (
      /(متاح فقط|الكتب المتاحة|شنية متاح|available only|ما هو متاح)/i.test(low)
    ) {
      return buildAvailableResponse();
    }

    // 9. Top picks / best
    if (
      /(أفضل كتاب|best book|top picks|أشهر كتاب|top|بيست)/i.test(low) &&
      !/(كتاب|عندك|عندكم)/i.test(low.replace(/أفضل|best|top|أشهر/g, ""))
    ) {
      return buildTopPicksResponse();
    }

    // 10. Help / what can you do
    if (
      /(شنو تعرف|شنو تقدر|مساعدة|help me| عاوني|guide|دليل|ساعدني)/i.test(low)
    ) {
      return `🤖 **شنو يقدر يعمل BIB Assistant؟**

📚 **الأساسي:**
• "قايمة الكتب" — كل الكتب
• اسم كتاب مباشرة — تشوف توفره + وصفو
• "توصيات [تصنيف]" — أحسن كتب في الجنر

✨ **الإضافيات الجديدة:**
• "كتاب اليوم" — توصية يومية تتغير
• "فاجئني" — كتاب عشوائي متاح
• "أنا [مزاجك]" — نوصيلك حسب حالتك
• "[كتاب] vs [كتاب]" — مقارنة بين كتابين
• "كاتب [اسم]" — معلومات عن الكاتب
• "كم وقت نقرا [كتاب]" — تقدير وقت القراءة
• "أفضل كتاب" — أشهر كتاب في كل تصنيف
• "متاح فقط" — الكتب اللي تنجم تعيرها الآن
• "كويز" — اختبر معرفتك بالكتب 🎯

💡 قول أي شي وأنا نفهم 😄`;
    }

    // 11. Who are you / what is this
    if (
      /( شكونك|أنت شكون|عرف بروحك|who are you|what are you|عرّفني بروحك)/i.test(
        low,
      )
    ) {
      return `🤖 أنا **Chat-Ora**، المساعد الذكي لمكتبة **BOOkAURA** 📚

مصنوع بالكامل من JavaScript خالص — ما فيه سيرفر ولا API ولا فلوس 😂
جسمي عبارة عن: قاموس كتب + (if/else) ذكي + شوية دارجة تونسية على هذاكا ما تحرجنيش

أقدر نساعدك في:
• البحث عن كتاب وتوفره
• توصيات حسب تصنيفك أو مزاجك
• معلومات عن الكتب والكتّاب
• مقارنة بين الكتب
• وكويز باش تختبر معرفتك 🎯

قول "مساعدة" باش تشوف كل اللي نقدر نعملو! 😊`;
    }

    // 12. Goodbye
    if (/(وداعا|نروح|باي|bye|goodbye|سلامة|مع السلامة|يزي|خلاص)/i.test(low)) {
      const byes = [
        "مع السلامة! 👋 وارجع تزورنا — الكتب دايما موجودة كيفك 😄",
        "يسلم! 😊 وادّكر، القراءة صحة للروح والعقل 📚",
        "باي باي! 🎉 نتمنى تلقى الكتاب اللي تلوج عليه — ارجع أي وقت!",
        "تصبح على خير! 🌙 وشوف كتاب اليوم غداً باش تشوف شنوة خبينالك  😂",
      ];
      return byes[Math.floor(Math.random() * byes.length)];
    }

    // 13. Fallback to original
    return _original(userMsg);
  };
})();

console.log("✅ chat-extras.js loaded — extra responses active! 🎉");
