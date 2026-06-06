// 1. DOM Elements
const chatMessages = document.getElementById("chatMessages");
const chatInput = document.getElementById("chatInput");
const sendBtn = document.getElementById("sendBtn");
const clearBtn = document.getElementById("clearBtn");
const suggestionsEl = document.getElementById("suggestions");
const statusDot = document.getElementById("statusDot");
const statusText = document.getElementById("statusText");

//  2. State
let conversationHistory = [];
let isLoading = false;
let lastRecommendationCategory = null;
let lastRecommendationIndex = 0;
let backendOnline = false;

//  3. Hardcoded Book Catalog

const STATIC_BOOKS = [
  // ══════ FANTASY ══════
  {
    title: "Harry Potter",
    author: "J.K. Rowling",
    category: "Fantasy",
    available: true,
  },
  {
    title: "The Lord of the Rings",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    available: true,
  },
  {
    title: "Pride & Prejedice",
    author: "Jane Austen",
    category: "Fantasy",
    available: true,
  },
  {
    title: "The World of Ice & Fire",
    author: "George R. R. Martin",
    category: "Fantasy",
    available: true,
  },
  {
    title: "Game of Thrones",
    author: "George R.R. Martin",
    category: "Fantasy",
    available: true,
  },
  {
    title: "The Hunger Games",
    author: "Suzanne Collins",
    category: "Fantasy",
    available: true,
  },
  {
    title: "The Witcher",
    author: "Andrzej Sapkowski",
    category: "Fantasy",
    available: true,
  },
  {
    title: "Le Chat botté",
    author: "Charles Perrault",
    category: "Fantasy",
    available: true,
  },
  {
    title: "أرض زيكولا",
    author: "عمرو عبد الحميد",
    category: "Fantasy",
    available: true,
  },
  {
    title: "أماريتا",
    author: "عمرو عبد الحميد",
    category: "Fantasy",
    available: true,
  },
  {
    title: "مدينة الجدران",
    author: "تميم البرغوثي",
    category: "Fantasy",
    available: true,
  },
  {
    title: "ساعة الكوكو",
    author: "ميخائيل نعيمة",
    category: "Fantasy",
    available: true,
  },
  //  SCIENCE FICTION
  {
    title: "Dune",
    author: "Frank Herbert",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "Foundation",
    author: "Isaac Asimov",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "الانسان الرقمي",
    author: "دانيال كوهين",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "التيه",
    author: "حسونة المصباحي",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "NEUROMANCER",
    author: "William Gibson",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "رحلة البحث عن الفضائيين",
    author: "محمود الصديقي",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "The World Of Science Fiction",
    author: "Souvik Chakraborty",
    category: "Science Fiction",
    available: true,
  },
  {
    title: "The Science Of Interstellar",
    author: "Christopher Nolan",
    category: "Science Fiction",
    available: true,
  },
  //  MYSTERY (Cybersecurity)
  {
    title: "الامن السيبراني و حماية امن المعلومات",
    author: "Unknown",
    category: "Mystery",
    available: true,
  },
  {
    title: "The Art Of Hacking",
    author: "Jon Erikson",
    category: "Mystery",
    available: true,
  },
  {
    title: "The Penetration Tester's Guide",
    author: "Georgia Weidman",
    category: "Mystery",
    available: true,
  },
  {
    title: "Hacker's Handbook",
    author: "Erick Garcia",
    category: "Mystery",
    available: true,
  },
  {
    title: "Penetration Testing",
    author: "Georgia Wiedman",
    category: "Mystery",
    available: true,
  },
  {
    title: "Ethical Hacker",
    author: "Gray Rivlin",
    category: "Mystery",
    available: true,
  },
  {
    title: "كتاب الامن السيبراني",
    author: "د.امين عساف",
    category: "Mystery",
    available: true,
  },
  {
    title: "مقدمة في الامن السيبراني",
    author: "محي الدين شوقي",
    category: "Mystery",
    available: true,
  },
  // SUSPENSE
  {
    title: "Gone Girl",
    author: "Gillian Flynn",
    category: "Suspense",
    available: true,
  },
  {
    title: "The Girl on the Train",
    author: "Paula Hawkins",
    category: "Suspense",
    available: true,
  },
  {
    title: "The Da Vinci Code",
    author: "Dan Brown",
    category: "Suspense",
    available: true,
  },
  {
    title: "Big Little Lies",
    author: "Liane Moriarty",
    category: "Suspense",
    available: true,
  },
  {
    title: "Behind Closed Doors",
    author: "B.A. Paris",
    category: "Suspense",
    available: true,
  },
  {
    title: "The Silent Patient",
    author: "Alex Michaelides",
    category: "Suspense",
    available: true,
  },
  //  ROMANCE
  {
    title: "The Notebook",
    author: "Nicholas Sparks",
    category: "Romance",
    available: true,
  },
  {
    title: "Me Before You",
    author: "Jojo Moyes",
    category: "Romance",
    available: true,
  },
  {
    title: "The Fault in Our Stars",
    author: "John Green",
    category: "Romance",
    available: true,
  },
  {
    title: "Pride and Prejudice",
    author: "Jane Austen",
    category: "Romance",
    available: true,
  },
  //  HORROR
  { title: "It", author: "Stephen King", category: "Horror", available: true },
  {
    title: "The Shining",
    author: "Stephen King",
    category: "Horror",
    available: true,
  },
  {
    title: "Dracula",
    author: "Bram Stoker",
    category: "Horror",
    available: true,
  },
  {
    title: "Anabelle",
    author: "John R. Leonetti",
    category: "Horror",
    available: true,
  },
  //  ADVENTURE
  {
    title: "The Alchemist",
    author: "Paulo Coelho",
    category: "Adventure",
    available: true,
  },
  {
    title: "Treasure Island",
    author: "Robert Louis Stevenson",
    category: "Adventure",
    available: true,
  },
  {
    title: "Around the World in 80 Days",
    author: "Jules Verne",
    category: "Adventure",
    available: true,
  },
  {
    title: "Into the Wild",
    author: "Jon Krakauer",
    category: "Adventure",
    available: true,
  },
  //  HISTORICAL FICTION
  {
    title: "The Pillars of the Earth",
    author: "Ken Follett",
    category: "Historical Fiction",
    available: true,
  },
  {
    title: "All the Light We Cannot See",
    author: "Anthony Doerr",
    category: "Historical Fiction",
    available: true,
  },
  {
    title: "The Book Thief",
    author: "Markus Zusak",
    category: "Historical Fiction",
    available: true,
  },
  {
    title: "Memoirs of a Geisha",
    author: "Arthur Golden",
    category: "Historical Fiction",
    available: true,
  },
  //  BIOGRAPHY
  {
    title: "Steve Jobs",
    author: "Walter Isaacson",
    category: "Biography",
    available: true,
  },
  {
    title: "Long Walk to Freedom",
    author: "Nelson Mandela",
    category: "Biography",
    available: true,
  },
  {
    title: "The Diary of a Young Girl",
    author: "Anne Frank",
    category: "Biography",
    available: true,
  },
  {
    title: "Leonardo da Vinci",
    author: "Walter Isaacson",
    category: "Biography",
    available: true,
  },
  // PERSONAL DEVELOPMENT
  {
    title: "Atomic Habits",
    author: "James Clear",
    category: "Personal Development",
    available: true,
  },
  {
    title: "The 7 Habits of Highly Effective People",
    author: "Stephen R. Covey",
    category: "Personal Development",
    available: true,
  },
  {
    title: "The Power of Now",
    author: "Eckhart Tolle",
    category: "Personal Development",
    available: true,
  },
  {
    title: "How to Win Friends & Influence People",
    author: "Dale Carnegie",
    category: "Personal Development",
    available: true,
  },
  //  PHILOSOPHY
  {
    title: "Meditations",
    author: "Marcus Aurelius",
    category: "Philosophy",
    available: true,
  },
  {
    title: "Thus Spoke Zarathustra",
    author: "Friedrich Nietzsche",
    category: "Philosophy",
    available: true,
  },
  {
    title: "The Brothers Karamazov",
    author: "Fyodor Dostoevsky",
    category: "Philosophy",
    available: true,
  },
  {
    title: "The Republic",
    author: "Plato",
    category: "Philosophy",
    available: true,
  },
  {
    title: "Crime and Punishment",
    author: "Fyodor Dostoevsky",
    category: "Philosophy",
    available: true,
  },
  {
    title: "Beyond Good and Evil",
    author: "Friedrich Nietzsche",
    category: "Philosophy",
    available: true,
  },
  // PSYCHOLOGY
  {
    title: "Thinking, Fast and Slow",
    author: "Daniel Kahneman",
    category: "Psychology",
    available: true,
  },
  {
    title: "Man's Search for Meaning",
    author: "Viktor E. Frankl",
    category: "Psychology",
    available: true,
  },
  {
    title: "Influence",
    author: "Robert B. Cialdini",
    category: "Psychology",
    available: true,
  },
  {
    title: "The Body Keeps the Score",
    author: "Bessel van der Kolk",
    category: "Psychology",
    available: true,
  },
  //  RELIGION
  {
    title: "The Quran",
    author: "Sacred Text",
    category: "Religion",
    available: true,
  },
  {
    title: "Sahih Al-Bukhari",
    author: "Al-Bukhari",
    category: "Religion",
    available: true,
  },
  {
    title: "Sahih al Muslim",
    author: "Muslim",
    category: "Religion",
    available: true,
  },
  {
    title: "Jami al Tirmidhi",
    author: "Imam hafiz",
    category: "Religion",
    available: true,
  },
  //  POLITICS
  {
    title: "1984",
    author: "George Orwell",
    category: "Politics",
    available: true,
  },
  {
    title: "Animal Farm",
    author: "George Orwell",
    category: "Politics",
    available: true,
  },
  {
    title: "The Prince",
    author: "Niccolò Machiavelli",
    category: "Politics",
    available: true,
  },
  {
    title: "The Art of War",
    author: "Sun Tzu",
    category: "Politics",
    available: true,
  },
  //  BUSINESS & ECONOMICS
  {
    title: "Rich Dad Poor Dad",
    author: "Robert T. Kiyosaki",
    category: "Business & Economics",
    available: true,
  },
  {
    title: "Zero to One",
    author: "Peter Thiel",
    category: "Business & Economics",
    available: true,
  },
  {
    title: "The Lean Startup",
    author: "Eric Ries",
    category: "Business & Economics",
    available: true,
  },
  {
    title: "Good to Great",
    author: "Jim Collins",
    category: "Business & Economics",
    available: true,
  },
  //  PROGRAMMING
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Programming",
    available: true,
  },
  {
    title: "The Pragmatic Programmer",
    author: "Andrew Hunt & David Thomas",
    category: "Programming",
    available: true,
  },
  {
    title: "JavaScript: The Good Parts",
    author: "Douglas Crockford",
    category: "Programming",
    available: true,
  },
  {
    title: "Design Patterns",
    author: "Gang of Four",
    category: "Programming",
    available: true,
  },
  //   COMPUTER SCIENCE
  {
    title: "Introduction to Algorithms",
    author: "Cormen, Leiserson, Rivest",
    category: "Computer Science",
    available: true,
  },
  {
    title: "The Art of Computer Programming",
    author: "Donald E. Knuth",
    category: "Computer Science",
    available: true,
  },
  {
    title: "SICP",
    author: "Abelson & Sussman",
    category: "Computer Science",
    available: true,
  },
  {
    title: "Computer Networks",
    author: "Andrew S. Tanenbaum",
    category: "Computer Science",
    available: true,
  },
  //  MATHEMATICS
  {
    title: "Fermat's Last Theorem",
    author: "Simon Singh",
    category: "Mathematics",
    available: true,
  },
  {
    title: "The Man Who Loved Only Numbers",
    author: "Paul Hoffman",
    category: "Mathematics",
    available: true,
  },
  {
    title: "A Mathematician's Apology",
    author: "G.H. Hardy",
    category: "Mathematics",
    available: true,
  },
  {
    title: "The Man Who Knew Infinity",
    author: "Robert Kanigel",
    category: "Mathematics",
    available: true,
  },
];

// ── 4. Live catalog
let booksCatalog = [...STATIC_BOOKS];
let booksMap = new Map();

function rebuildMap() {
  booksMap.clear();
  booksCatalog.forEach((book) => {
    const key = book.title.toLowerCase().trim();
    booksMap.set(key, book);
    booksMap.set(key.replace(/[^\w\s]/g, ""), book);
  });
}
rebuildMap();

// ── 5. Try to fetch live availability from backend
async function loadBooksFromBackend() {
  try {
    const res = await fetch("/books");
    if (!res.ok) throw new Error("not ok");
    const liveBooks = await res.json();
    liveBooks.forEach((lb) => {
      const existing = booksCatalog.find(
        (b) => b.title.toLowerCase() === lb.title.toLowerCase(),
      );
      if (existing) {
        existing.available = lb.available;
        existing._id = lb._id;
      } else {
        booksCatalog.push(lb);
      }
    });
    rebuildMap();
    backendOnline = true;
    setStatus(true);
    console.log(`✅ Backend sync: ${liveBooks.length} books`);
  } catch {
    backendOnline = false;
    setStatus(true, "  (Chat-Ora موجود باش يدلّك و يسهل عليك الدنيا )");
    console.warn("⚠️ Backend unreachable — using static catalog");
  }
}

// 6. Find a book
const BOOK_STOP_WORDS = new Set([
  "واش",
  "هل",
  "كان",
  "متاح",
  "موجود",
  "فما",
  "عندكم",
  "تعندكم",
  "نلقى",
  "نلقاه",
  "كتاب",
  "بالمكتبة",
  "فالمكتبة",
  "فيها",
  "is",
  "the",
  "a",
  "an",
  "do",
  "you",
  "have",
  "available",
  "book",
  "في",
  "من",
  "على",
  "هل",
  "عن",
  "عندك",
  "هذا",
]);

function findBook(query) {
  const q = query.toLowerCase().trim();

  // 1. Exact match
  if (booksMap.has(q)) return booksMap.get(q);

  // 2. Clean punctuation
  const cleaned = q
    .replace(/[^\w\s\u0600-\u06FF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (booksMap.has(cleaned)) return booksMap.get(cleaned);

  // 3. Substring on cleaned
  for (const [key, book] of booksMap.entries()) {
    if (key.includes(cleaned) || cleaned.includes(key)) return book;
  }

  // 4. Word match — filter stop words, require words >= 3 chars
  const words = cleaned
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !BOOK_STOP_WORDS.has(w));
  if (words.length === 0) return null;

  // Score each book: count how many query words match title/author words
  let bestBook = null;
  let bestScore = 0;

  for (const book of booksCatalog) {
    const titleWords = book.title.toLowerCase().split(/\s+/);
    const authorWords = book.author.toLowerCase().split(/\s+/);
    const allWords = [...titleWords, ...authorWords].filter(
      (w) => w.length >= 3,
    );

    let matches = 0;
    for (const qw of words) {
      if (allWords.some((tw) => tw.includes(qw) || qw.includes(tw))) matches++;
    }

    // Require at least 1 match AND the match covers >= 50% of meaningful title words
    const titleMeaningful = titleWords.filter((w) => w.length >= 3);
    const coverage =
      titleMeaningful.length > 0 ? matches / titleMeaningful.length : 0;

    if (matches > 0 && coverage >= 0.4 && matches > bestScore) {
      bestScore = matches;
      bestBook = book;
    }
  }

  return bestBook;
}

// ── 7. Format book availability
function formatBookStatus(book) {
  const { title, author, available } = book;
  const emoji = ["🧋", "🌟", "📖", "🎉", "🔥"][Math.floor(Math.random() * 5)];
  const desc = getBookDescription(title);
  const descLine = desc ? `\n\n📝 **عن الكتاب:** ${desc}` : "";

  if (available) {
    const punchlines = [
      `كتاب **${title}** لـ ${author} — **متاح** ✅ ${emoji}${descLine}\n\nيا سعادتك! الكتاب في المكتبة يستنى فيك كيف ما تستنى دورك فال resto   😂`,
      `**${title}** لـ ${author} — **موجود** ✅ ما طارش  😅${descLine}\n\nتنجم تتسلفو 14 يوم — امّا ما تنساش باش ترجعو لا ترصيلك في غرامة 💸`,
      `**${title}** لـ ${author} — **متاح وخالي يستنى فيك** ✅ ${emoji}${descLine}\n\اجري هزو قبل ما يطير! 🏃`,
    ];
    return punchlines[Math.floor(Math.random() * punchlines.length)];
  } else {
    const punchlines = [
      `**${title}** لـ ${author} — **معار حالياً** ❌${descLine}\n\nفما شكون سبقك عليه؟ ما نعرفش، اما واحد يتنفّس كتب 😂 ارجع بعد شوية.`,
      `**${title}** لـ ${author} — **مش متاح** ❌${descLine}\n\n كيما ديما الكرسي اللي تحبو يكون محجوز! تنجم تستنى و الا تشوف كتاب مشابه 🙏`,
      `آسف، **${title}** — **معار** ❌${descLine}\n\nارجع قريبًا، بالتأكيد يرجع! 🤞`,
    ];
    return punchlines[Math.floor(Math.random() * punchlines.length)];
  }
}

//  8. Full book list formatter
function formatFullList() {
  const byCategory = {};
  booksCatalog.forEach((b) => {
    if (!byCategory[b.category]) byCategory[b.category] = [];
    byCategory[b.category].push(b);
  });
  let reply = `📚 **قايمة الكتب الكاملة في BOOkAURA** (${booksCatalog.length} كتاب) — أحفظها في دماغك  😂\n\n`;
  const catEmojis = {
    Fantasy: "🧙‍♂️",
    "Science Fiction": "🚀",
    Mystery: "🔐",
    Suspense: "🕵️",
    Romance: "💕",
    Horror: "👻",
    Adventure: "🗺️",
    "Historical Fiction": "🏛️",
    Biography: "👤",
    "Personal Development": "🌱",
    Philosophy: "🤔",
    Psychology: "🧠",
    Religion: "🕌",
    Politics: "⚖️",
    "Business & Economics": "💼",
    Programming: "💻",
    "Computer Science": "🖥️",
    Mathematics: "📐",
  };
  for (const [cat, books] of Object.entries(byCategory)) {
    reply += `**${catEmojis[cat] || "📚"} ${cat}** (${books.length} كتاب):\n`;
    books.forEach((b, i) => {
      reply += `  ${i + 1}. ${b.title} — ${b.author} ${b.available ? "✅" : "❌"}\n`;
    });
    reply += "\n";
  }
  reply += "✅ = متاح  |  ❌ = معار\n💡 قلي اسم كتاب باش نعطيك تفاصيل أكثر!";
  return reply;
}

// 9. Humor helpers
const ROASTS_STUDY = [
  "🎓 تبدا تذاكر من الليلة ولا تستنى المحاضرة و ترصتلك يبكي؟ كل واحد وطريقته  مش هكّا.",
  "📖 نصيحة ذهبية من BOOKAURA: كتاب مقروء يساوي ألف فيديو يوتيوب ما كمّلتوش 😂",
  "⏰ Pomodoro technique: 25 دقيقة مذاكرة، 5 دقايق ترتح فخار ربّي . مجرب ومضمون!",
  "🧠 النوم مهم كيما المذاكرة. فالليل تحفظ والصباح تتذكر — ما تذاكرش عند الفجر مخك ضايع 😅",
  "☕ قهوة + كتاب + عزيمة = نجاح إن شاء الله. امّا القهوة بلا سكر باش ما تنعسش 😂",
];

const FUN_FACTS = [
  "🤓 Dune يعتبر أكثر رواية خيال علمي مبيعًا في التاريخ — وأكبر من Harry Potter في عدد الصفحات 😅",
  "📜 رواية Harry Potter and the Philosopher's Stone رفضتها 12 دار نشر قبل ما تنجح وتتنشر. يعني حتى النجاح الكبير ما يجيش من أول محاولة 😂",
  "🔐 The Witcher بدا كمجموعة قصص قصيرة نشرها Sapkowski في مجلة — ما فكرش يطلع ألعاب فيديو بالنجاح هذا!",
  "🚀 Foundation لـ Asimov كتبها وعمره 21 سنة — وأنت عمرك 100 و قفّة ومازلت ما تنجمش تحل موضوع dissertation 😂",
  "💡 Atomic Habits بيع أكثر من 15 مليون نسخة — يعني ناس كثير حبو يبدلو عاداتهم لكن ما عرفوش 😅",
  "⚖️ 1984 لـ Orwell كتبها وهو مريض قبل موتو بسنة — وهي أكثر كتاب محظور في العالم من بعدها 😮",
];

// ── 9b. Book Descriptions
const BOOK_DESCRIPTIONS = {
  // Fantasy
  "harry potter":
    "قصة ولد يكتشف روحو ساحر ويدخل عالم هوغوارتس — بدايتها بسيطة وتولي أعمق مع كل جزء. كلاسيك ما يتفلتش! ✨",
  "the lord of the rings":
    "الملحمة الأم للفانتازيا — Tolkien بنى عالم كامل بلغاته وتاريخو. ثقيلة شوية بالبداية لكن تستاهل كل صفحة 🧙‍♂️",
  "pride & prejedice":
    "رواية Jane Austen الكلاسيكية على الحب والمجتمع — خفيفة وممتعة، مش فانتازيا بالمعنى الحرفي لكني فيها سحر من نوع آخر 💕",
  "pride and prejudice":
    "رواية Jane Austen على الحب والكبرياء — Elizabeth Bennet شخصية ما تنساش 💕",
  "the world of ice & fire":
    "موسوعة كاملة لعالم Game of Thrones — تاريخ، خرايط، سلالات. للهواة المتعمقين 🗺️",
  "game of thrones":
    "سياسة، خيانة، حرب، ودراغون — الرواية اللي ولّدت أكبر مسلسل في التاريخ. ما فيها أبطال آمنون 😅",
  "the hunger games":
    "مجتمع مستقبلي ظالم يجبر الأطفال يتقاتلو — أكشن + نقد اجتماعي + رومانس خفيف 🏹",
  "the witcher":
    "Geralt صياد الوحوش في عالم رمادي — ما فيه خير مطلق ولا شر مطلق. فلسفي أكثر مما تتوقع 🗡️",
  "le chat botté":
    "حكاية شارل برو الكلاسيكية — القط الذكي اللي يجيب لسيدو مجد وثروة بالحيلة 🐱",
  "أرض زيكولا":
    "عالم فانتازيا عربي أصيل من خيال عمرو عبد الحميد — فخر الأدب العربي الحديث ✨",
  أماريتا: "تكملة لأرض زيكولا — نفس الكاتب، نفس العالم، مغامرات جديدة 🌟",
  "مدينة الجدران":
    "رواية عربية فانتازيا للشاعر تميم البرغوثي — مزيج بين الشعر والقصة 📜",
  "ساعة الكوكو":
    "رواية ميخائيل نعيمة — فلسفية وعميقة، تفكر فيها بعد ما تخلصها 🕰️",
  // Sci-Fi
  dune: "الكتاب اللي ألهم Star Wars — كوكب صحراوي، توابل نادرة، وسياسة معقدة. أيقونة الخيال العلمي 🪱",
  foundation:
    "Asimov يتخيل علم يتنبأ بمستقبل الحضارة — مقياس ضخم وأفكار ما تنساش 🌌",
  "الانسان الرقمي":
    "كيفاش التكنولوجيا تغير معنى إنسانيتنا — سؤال ما زال أكثر أهمية اليوم 🤖",
  التيه: "رواية حسونة المصباحي — تجربة خيال علمي بقلم تونسي أصيل 🇹🇳",
  neuromancer:
    "أب الـ Cyberpunk — Gibson تخيل الإنترنت قبل ما يوجد. رواية غيرت الجنر كله 💻",
  "رحلة البحث عن الفضائيين":
    "مغامرة علمية شيقة تسأل: هل نحن وحدنا في الكون؟ 👽",
  "the world of science fiction":
    "مرجع شامل لعالم الخيال العلمي وتطوره عبر التاريخ 📚",
  "the science of interstellar":
    "Christopher Nolan يشرح العلم الحقيقي وراء فيلم Interstellar — فيزياء + فن 🌠",
  // Mystery/Cybersecurity
  "الامن السيبراني و حماية امن المعلومات":
    "مرجع عربي شامل للأمن السيبراني — مناسب للمبتدئين والمتوسطين 🔐",
  "the art of hacking":
    "كتاب عملي يشرح تقنيات الاختراق بطريقة منظمة — للتعلم الأخلاقي فقط 😉",
  "the penetration tester's guide":
    "الدليل الكامل للاختبار الاختراقي — من Georgia Weidman الخبيرة في الأمن 🛡️",
  "hacker's handbook": "دليل الهاكر الشامل — تقرا وتحس روحك في Mr. Robot 😂",
  "penetration testing":
    "Georgia Wiedman تعلمك اختبار الأمن خطوة بخطوة — عملي ومباشر 💻",
  "ethical hacker":
    "كيفاش تكون هاكر أخلاقي — يعني تخترق باذن وتحل مشاكل مش تسببها 😅",
  "كتاب الامن السيبراني":
    "مرجع د. أمين عساف — أحد أفضل المراجع العربية في المجال 📖",
  "مقدمة في الامن السيبراني":
    "نقطة بداية ممتازة لكل من يبغي يدخل مجال الأمن السيبراني 🚀",
  // Suspense
  "gone girl":
    "زوجة تختفي وزوجها المشبوه — ما تعرفش منهم الضحية ومنهم الجاني حتى الآخر 😱",
  "the girl on the train":
    "راكبة قطار تشوف شي من النافذة يغير حياتها — إثارة من أول صفحة 🚂",
  "the da vinci code":
    "لغاز، رموز، وأسرار الكنيسة — Dan Brown يخليك ما تحطش الكتاب 🎨",
  "big little lies":
    "3 نساء، سر كبير، وجريمة واحدة — دراما اجتماعية + سسبنس ممتاز 🎭",
  "behind closed doors":
    "زواج يبدو مثالي من الخارج لكن من الداخل... 😨 ما تبدأش تقراها بالليل",
  "the silent patient":
    "فنانة تصمت بعد ما تقتل زوجها — المحقق يبغي يفهم السبب. نهايتها صدمة 🤐",
  // Romance
  "the notebook":
    "قصة حب كلاسيكية تعدى الزمن — Nicholas Sparks يكسر قلبك بالأسلوب الأجمل 💌",
  "me before you":
    "حب بين عالمين مختلفين — تضحك وتبكي في نفس الوقت. المناديل ضرورية 😭",
  "the fault in our stars":
    "حب بين مريضين بالسرطان — صادق وموجع ومؤثر. John Green ما يرحمش 💔",
  // Horror
  it: "المهرج Pennywise — أخوف شخصية في تاريخ الأدب. Stephen King في أحسن حالاته 🤡",
  "the shining": "فندق معزول + كاتب مجنون + أسرار — لا تقراها وحدك بالليل 🪓",
  dracula: "الكلاسيك الأصلي للمصاصين — Bram Stoker خلق أسطورة عاشت 130 سنة 🧛",
  anabelle: "الدمية المسكونة — مستوحى من قصة حقيقية. نام قبل ما تبدأ 👁️",
  // Adventure
  "the alchemist":
    "رحلة شاب يبحث عن كنزه — Paulo Coelho يعلمك الاستماع لقلبك. قراها 65 مليون شخص 🌍",
  "treasure island":
    "المغامرة الكلاسيكية على جزيرة الكنز — القراصنة والخرايط والإثارة 🏴‍☠️",
  "around the world in 80 days":
    "Jules Verne يأخذك في رحلة دائرة العالم في 80 يوم — خيال علمي + مغامرة + فكاهة 🌐",
  "into the wild":
    "شاب يترك كل شي ويروح يعيش في البرية الألاسكية — قصة حقيقية ومؤثرة 🌲",
  // Historical Fiction
  "the pillars of the earth":
    "بناء كاتدرائية في القرون الوسطى — Ken Follett يحكيلك التاريخ كيما رواية بوليسية 🏰",
  "all the light we cannot see":
    "الحرب العالمية 2 من منظور طفلة عمياء فرنسية وجندي ألماني — جمال وحزن معاً 🌺",
  "the book thief":
    "فتاة تسرق الكتب في ألمانيا النازية — الراوي هو الموت نفسه. رواية استثنائية 📚",
  "memoirs of a geisha":
    "حياة غيشا يابانية من الفقر للنجومية — عالم مختلف ومدهش 🌸",
  // Biography
  "steve jobs":
    "سيرة عبقري متناقض — كيفاش شخص واحد غير صناعة الكمبيوتر والهواتف والموسيقى 🍎",
  "long walk to freedom":
    "Nelson Mandela يحكي كيفاش قاوم الفصل العنصري 27 سنة في السجن — إلهام حقيقي ✊",
  "the diary of a young girl":
    "يوميات Anne Frank وهي مختبية من النازيين — واحدة من أكثر الكتب تأثيراً في التاريخ 📔",
  "leonardo da vinci":
    "Walter Isaacson يشرح عقل أعظم عبقري في التاريخ — فضول لا حدود لو 🎨",
  // Personal Development
  "atomic habits":
    "كيفاش العادات الصغيرة تبني حياة كاملة — الكتاب اللي غير طريقة تفكير ملايين 🔄",
  "the 7 habits of highly effective people":
    "7 عادات للناجحين من Stephen Covey — كلاسيك تطوير الذات اللي ما يشيخش 📈",
  "the power of now":
    "Eckhart Tolle يعلمك تعيش اللحظة الحالية — فلسفي وعملي في نفس الوقت 🧘",
  "how to win friends & influence people":
    "Dale Carnegie من 1936 وكلامو ما زال صح — كيفاش تتعامل مع الناس بذكاء 🤝",
  // Philosophy
  meditations:
    "Marcus Aurelius يكتب لنفسو — إمبراطور يتأمل في الحياة والموت والواجب. رواقية خالصة 🏛️",
  "thus spoke zarathustra":
    "Nietzsche يعلن موت الإله ويقترح الإنسان الأعلى — صعبة لكن تفتح عقلك 🦅",
  "the brothers karamazov":
    "Dostoevsky يسأل: هل الله موجود؟ هل الإنسان حر؟ — أعمق رواية كتبت يمكن 🪆",
  "the republic":
    "أفلاطون يتخيل المدينة المثالية — أساس الفلسفة السياسية الغربية كلها 🏛️",
  "crime and punishment":
    "Raskolnikov يقتل ويحاول يبرر — رحلة في أعماق الضمير البشري 🪓",
  "beyond good and evil":
    "Nietzsche يتحدى الأخلاق التقليدية — مش للقلوب الضعيفة 💀",
  // Psychology
  "thinking, fast and slow":
    "Kahneman يشرح كيفاش نفكر — العقل السريع والبطيء والأخطاء اللي نقع فيها دايما 🧠",
  "man's search for meaning":
    "Viktor Frankl يبقى في معسكر النازيين ويلقى معنى الحياة — الأكثر تأثيراً في القرن 20 🕯️",
  influence:
    "Cialdini يشرح 6 مبادئ الإقناع — بعد ما تقراها تلقى الإعلانات ما تأثرش فيك 😏",
  "the body keeps the score":
    "كيفاش الصدمة تخزنها الجسم — ثوري في فهم الصحة النفسية 💙",
  // Religion
  "the quran":
    "القرآن الكريم — كلام الله المنزل، أساس الإسلام وأعظم كتاب في التاريخ 🕌",
  "sahih al-bukhari":
    "أصح كتاب بعد القرآن — الإمام البخاري جمع أحاديث النبي ﷺ بأدق منهجية 📿",
  "sahih al muslim":
    "صحيح مسلم — ثاني أهم كتاب في الحديث النبوي بعد البخاري 📿",
  "jami al tirmidhi": "جامع الترمذي — مرجع أساسي في السنة النبوية 📿",
  // Politics
  1984: "Orwell يتخيل دولة توتاليتارية تتحكم في الحقيقة نفسها — مخيف كيف أجزاء منو تصير اليوم 👁️",
  "animal farm":
    "ثورة الحيوانات — أقصر وأبلغ نقد للثورات التي تأكل أبناءها. 100 صفحة تكفي 🐷",
  "the prince":
    "Machiavelli يشرح السياسة الحقيقية بلا مجاملات — كتاب جرئ عمرو 500 سنة وما زال يثير الجدل 👑",
  "the art of war":
    "Sun Tzu للاستراتيجية — تقراها في ساعتين وتفكر فيها طول حياتك ⚔️",
  // Business
  "rich dad poor dad":
    "أبوين، فلسفتين مختلفتين للمال — غير طريقة تفكير ملايين في الثروة والاستثمار 💰",
  "zero to one":
    "Peter Thiel يشرح كيفاش تبني شركة تحدث تغيير حقيقي — مش تقلد غيرها 🚀",
  "the lean startup":
    "Eric Ries يعلمك تبني شركة ناشئة بدون تبذير — بنِ، قِس، تعلّم 📊",
  "good to great":
    "Jim Collins يدرس شركات انتقلت من كويسة لعظيمة — بحث علمي + قصص ملهمة 📈",
  // Programming
  "clean code":
    "Robert Martin يعلمك تكتب كود يقراه البشر — لازم لكل مبرمج يحترم روحو 💻",
  "the pragmatic programmer":
    "حكمة 20 سنة في البرمجة — نصايح عملية تفرق في مسيرتك كلها 🔧",
  "javascript: the good parts":
    "Crockford يختار الأجزاء الصح من JS ويتجنب الفخاخ — رفيق المطور الذكي ⚡",
  "design patterns":
    "Gang of Four — 23 نمط يحلو مشاكل برمجية شائعة. ما فيه مبرمج متقدم ما قراهاش 🏗️",
  // Computer Science
  "introduction to algorithms":
    "CLRS — الكتاب اللي يخوف كل طالب CS 😅 معلّم بعد ما تفهمو تحس روحك invincible",
  "the art of computer programming":
    "Knuth كتب موسوعة البرمجة — 4 مجلدات، عمل عمره كامل. للمتعمقين جداً 🎓",
  sicp: "Abelson & Sussman يعلموك تفكر كمبرمج من الأساس — MIT استعملو 30 سنة 🐉",
  "computer networks":
    "Tanenbaum يشرح كيفاش يشتغل الإنترنت من الألف للياء — مرجع لا غنى عنه 🌐",
  // Mathematics
  "fermat's last theorem":
    "Simon Singh يحكيلك قصة معادلة قاومت الحل 350 سنة — أشد من رواية بوليسية 🔢",
  "the man who loved only numbers":
    "سيرة Paul Erdős، أغرب رياضياتي في التاريخ — عبقري بلا بيت ولا مال ولا يهمو 🔢",
  "a mathematician's apology":
    "G.H. Hardy يدافع على جمال الرياضيات البحتة — قصيدة في شكل كتاب 📐",
  "the man who knew infinity":
    "قصة Ramanujan، عبقري هندي فقير اكتشفه العالم متأخر — مؤثرة جداً 🌟",
};

function getBookDescription(title) {
  const key = title.toLowerCase().trim();
  // exact match
  if (BOOK_DESCRIPTIONS[key]) return BOOK_DESCRIPTIONS[key];
  // partial match
  for (const [k, desc] of Object.entries(BOOK_DESCRIPTIONS)) {
    if (key.includes(k) || k.includes(key)) return desc;
  }
  return null;
}

//   10. Core Response Generator
function generateBotResponse(userMsg) {
  const msg = userMsg.trim();
  const low = msg.toLowerCase();

  //  Full book list request
  if (
    /(قايمة|كل الكتب|اعطيني الكتب|list|وريني كلهم|كل شي|كل الكتاب)/i.test(low)
  ) {
    return formatFullList();
  }

  //  Count books
  if (/(كمية|عدد|قداش|كم كتاب|how many)/i.test(low)) {
    const cats = [...new Set(booksCatalog.map((b) => b.category))];
    return (
      `📊 في ISSAT-BIB عندنا **${booksCatalog.length} كتاب** في ${cats.length} تصنيفات:\n` +
      cats
        .map(
          (c) =>
            `• ${c}: ${booksCatalog.filter((b) => b.category === c).length} كتب`,
        )
        .join("\n") +
      "\n\nمش قليلة للـ WiFi اللي عندنا 😂"
    );
  }

  //  Specific book availability check
  const bookAskPatterns = [
    // Only match "كتاب X" or "book X" — not bare شنو which is too greedy
    /(?:عندك|عندكم|توفر|كتاب|book)\s+(.+)/i,
    /(.+)\s+(?:متاح|موجود|معار|مستعار|available|borrowed)\??/i,
    /(?:شوف|قلي|أخبرني)\s+على\s+(.+)/i,
    /(?:فما|فيها)\s+كتاب\s+(.+)/i,
  ];
  for (const pattern of bookAskPatterns) {
    const match = msg.match(pattern);
    if (match?.[1]) {
      const query = match[1].trim();
      const found = findBook(query);
      if (found)
        return `${formatBookStatus(found)}\n\nتحب توصيات كتب شبيهة في ${found.category}؟`;
      return `آسف يا عزيزي 😓، ما لقيتش كتاب باسم "${query}" في مكتبتنا.\nبالا يكون اسمو مكتوب بشكل مختلف — جرب تكتب جزء من الاسم!\nولا قول "قايمة الكتب" باش نوريك كل شي 📋`;
    }
  }

  //  "Another / more" recommendation
  if (
    /(آخر|غيرها|زيد|مرة أخرى|another|more|next|واحد آخر)/i.test(low) &&
    lastRecommendationCategory
  ) {
    const cat = lastRecommendationCategory;
    const catBooks = booksCatalog.filter(
      (b) => b.category.toLowerCase() === cat.toLowerCase(),
    );
    if (catBooks.length) {
      lastRecommendationIndex = (lastRecommendationIndex + 1) % catBooks.length;
      const b = catBooks[lastRecommendationIndex];
      const desc = getBookDescription(b.title);
      let reply = `📚 توصية أخرى في **${cat}**:\n• **${b.title}** لـ ${b.author} — ${b.available ? "متاح ✅" : "معار ❌"}`;
      if (desc) reply += `\n\n📝 ${desc}`;
      reply += `\n\nما أعجبكش؟ قول "آخر" وندور 😂`;
      return reply;
    }
  }

  //  Greetings
  if (
    /(هلا|سلام|صباح|أهلا|مرحبا|hello|hi|hey|بسلامتك|كيفاش الحال|لاباس)/i.test(
      low,
    ) &&
    !/(كتاب|إعارة)/i.test(low)
  ) {
    const hour = new Date().getHours();
    const timeGreet =
      hour < 12
        ? "صباح الخير 🌅"
        : hour < 17
          ? "مساء الخير ☀️"
          : "ليلة مباركة 🌙";
    return `${timeGreet}! أنا BookAURA Assistant، المساعد اللي ما يتعبش 😂\nشنو تحب تعرف؟\n• 📋 قول "قايمة الكتب" باش تشوف كل الكتب\n• 🔍 قول اسم كتاب باش نشوفهولك متاح ولا لا\n• 🧙 قول "توصيات فانتازيا / رومانس / رعب..."\n• 📖 قول "شروط الإعارة"`;
  }

  //    Borrowing rules
  if (
    /(اعارة|نحب نتسلف كتاب|نتسلف|بورو|كيفاش نتسلف كتاب|How to borrow|borrow|غرامة)/i.test(
      low,
    )
  ) {
    return `📋 **شروط الإعارة في BOOkAURA** (احفطها مليح باش كي تصكّ خطية ما تقولش ما قاليش 😂):\n\n• ⏱️ مدة الإعارة: **14 يوم** — يعني أسبوعين، مش أسبوعين وثمانية أيام 😅\n• 🔄 تجديد واحد فقط عبر حسابك\n• 💸 تأخير: **0.5 دينار/يوم** — صغيرة بصح تتجمع كيما الدين 😂\n• 🪪 لازم تكون مسجل كعضو\n• 📌 الكتب المرجعية: تقراها في القاعة بس (ما هيش للبيت)\n\n⚠️ تفكر الي كتاب اللورد أوف ذا رينغز — 1200 صفحة في 14 يوم؟ حظ سعيد يا بطل 😂`;
  }

  //  Category recommendations
  const catDetect = [
    {
      pattern: /(فانتازيا|fantasy|خيال سحري|سيف وسحر|magic|سحر)/i,
      cat: "Fantasy",
    },
    {
      pattern:
        /(سايبر|سايبرسيكوريتي|أمن سيبراني|cybersecurity|hacking|اختراق|هكر|هاكينغ)/i,
      cat: "Mystery",
    },
    {
      pattern: /(خيال علمي|sci-fi|science fiction|فضاء|كواكب|روبوت|space)/i,
      cat: "Science Fiction",
    },
    { pattern: /(سسبنس|suspense|إثارة|تشويق)/i, cat: "Suspense" },
    { pattern: /(رومانس|رومانتيك|romance|كتب حب|روايات حب)/i, cat: "Romance" },
    { pattern: /(رعب|horror|مخيف|فزعة)/i, cat: "Horror" },
    { pattern: /(مغامرة|adventure)/i, cat: "Adventure" },
    { pattern: /(تاريخي|historical|تاريخ)/i, cat: "Historical Fiction" },
    { pattern: /(سيرة|biography|شخصية حقيقية)/i, cat: "Biography" },
    {
      pattern: /(تطوير ذات|تطوير الذات|personal development|تحسين نفس)/i,
      cat: "Personal Development",
    },
    { pattern: /(فلسفة|philosophy|فلسفي)/i, cat: "Philosophy" },
    { pattern: /(علم نفس|psychology|سيكولوجي)/i, cat: "Psychology" },
    { pattern: /(دين|religion|إسلام|قرآن|religious)/i, cat: "Religion" },
    { pattern: /(سياسة|politics|political|سياسي)/i, cat: "Politics" },
    {
      pattern: /(أعمال|بيزنس|business|economics|اقتصاد)/i,
      cat: "Business & Economics",
    },
    {
      pattern: /(برمجة|programming|كود|code|تطوير برمجيات)/i,
      cat: "Programming",
    },
    {
      pattern: /(كمبيوتر|computer science|خوارزميات|algorithms)/i,
      cat: "Computer Science",
    },
    { pattern: /(رياضيات|mathematics|math|maths)/i, cat: "Mathematics" },
  ];

  let detectedCat = null;
  for (const { pattern, cat } of catDetect) {
    if (pattern.test(low)) {
      detectedCat = cat;
      break;
    }
  }

  if (detectedCat) {
    const catBooks = booksCatalog.filter(
      (b) => b.category.toLowerCase() === detectedCat.toLowerCase(),
    );
    if (catBooks.length) {
      lastRecommendationCategory = detectedCat;
      lastRecommendationIndex = 2;
      const catEmojis = {
        Fantasy: "🧙‍♂️",
        "Science Fiction": "🚀",
        Mystery: "🔐",
        Suspense: "🕵️",
        Romance: "💕",
        Horror: "👻",
        Adventure: "🗺️",
        "Historical Fiction": "🏛️",
        Biography: "👤",
        "Personal Development": "🌱",
        Philosophy: "🤔",
        Psychology: "🧠",
        Religion: "🕌",
        Politics: "⚖️",
        "Business & Economics": "💼",
        Programming: "💻",
        "Computer Science": "🖥️",
        Mathematics: "📐",
      };
      const catEmoji = catEmojis[detectedCat] || "📚";
      const jokes = {
        Fantasy:
          "كيف نتحب فانتازيا — واحد يحب الدراغون وآخر يبكي على هيرميون 😂",
        "Science Fiction": "الخيال العلمي يفتح عقلك أكثر من البانادول 😅",
        Mystery:
          "كتب الهكرز — تقراها وحاسس روحك في Mr. Robot 😂 بصح ماتهكرش الرزو ISSAT فضلًا 🙏",
        Suspense: "السسبنس — تبدا تقرا وما تقدرش توقف حتى الفجر! 😅",
        Romance: "رومانس — لازم تكون عندك مناديل جنبك 😂",
        Horror: "رعب — ما تقراش بالليل وتنت وحدك، قلنالك 👻",
        Adventure: "مغامرة — تقرا وتحس روحك في فيلم أكشن 🎬",
        "Historical Fiction":
          "التاريخ بلبسة رواية — تتعلم وتتسلى في نفس الوقت 📜",
        Biography: "سير الناس الكبار — تقراها وتلقى نفسك تحاسب حياتك 😅",
        "Personal Development":
          "تطوير الذات — بعد ما تقرا Atomic Habits تبدا عادات جديدة... لأسبوع كامل 😂",
        Philosophy: "فلسفة — تقرا وتفكر في معنى الحياة بدل ما تذاكر 😂",
        Psychology: "علم النفس — تفهم روحك وتفهم الناس اللي حواليك 🧠",
        Religion: "كتب دينية — نور القلب وراحة الروح 🕌",
        Politics: "سياسة — تقرا Orwell وتفهم كيفاش يتعمل العالم 😮",
        "Business & Economics":
          "بيزنس — Rich Dad Poor Dad غير طريقة تفكير ملايين! 💰",
        Programming: "برمجة — Clean Code من Robert Martin ضروري لكل مبرمج 💻",
        "Computer Science":
          "علوم الكمبيوتر — Introduction to Algorithms الكتاب اللي يخوف كل طالب CS 😅",
        Mathematics:
          "رياضيات — Fermat's Last Theorem قصة حقيقية تشد أكثر من رواية جريمة 🤯",
      };
      const top3 = catBooks.slice(0, 3);
      let reply = `${catEmoji} **توصيات في ${detectedCat}** (${catBooks.length} كتاب عندنا):\n${jokes[detectedCat] || ""}\n\n`;
      top3.forEach((b, i) => {
        const desc = getBookDescription(b.title);
        reply += `${i + 1}. **${b.title}** لـ ${b.author} — ${b.available ? "متاح ✅" : "معار ❌"}\n`;
        if (desc) reply += `   _${desc}_\n`;
        reply += "\n";
      });
      reply += `قول "آخر" باش نوريك كتاب ثاني 🎲\nولا "قايمة الكتب" باش تشوف كل ${catBooks.length} كتاب في ${detectedCat}!`;
      return reply;
    }
  }

  //   Study tips
  if (/(دراسة|مذاكرة|مراجعة|امتحان|نصايح|study|exam|revision)/i.test(low)) {
    return (
      ROASTS_STUDY[Math.floor(Math.random() * ROASTS_STUDY.length)] +
      "\n\n💡 تحب كتاب يعاونك في المذاكرة؟ قلي المادة و نلوجلك على حاجة تناسبك!"
    );
  }

  // ── Fun fact ──
  if (/(نكتة|طرفة|حاجة مضحكة|معلومة|فاكت|fact|did you know)/i.test(low)) {
    return (
      "🤓 **معلومة من BIB Assistant:**\n" +
      FUN_FACTS[Math.floor(Math.random() * FUN_FACTS.length)]
    );
  }

  // ── Thanks ──
  if (/(شكرا|يعيشك|مرسي|برافو|كيما|thanks|thank you)/i.test(low)) {
    return "ما بيناتناش يا صاحبي! 😊\nعادي، أنا موجود باش نخدم — مش كيما الـ WiFi في ISSAT 😂\nفما شي آخر نعملو؟";
  }

  //  Library page navigation
  if (
    /(وريني الكتب|افتح المكتبة|شوف الكتب|هزني للكمتبة|show books|open library|library page)/i.test(
      low,
    )
  ) {
    return "واه! نروح معاك لصفحة الكتب كيما السيارة في طريق سريع 🚀...";
  }

  //  Try direct title match — only if input looks like a title (short, no verb phrases)
  const possibleTitle = low.replace(/[؟?!،,]/g, "").trim();
  const SENTENCE_WORDS =
    /(كيفاش|شنو|واش|علاش|وريني|افتح|كل|قايمة|نعمل|تعمل|يعمل|تحكي|نحكي|نروح|تروح|تحب|نحب|يحب|شنية|فاما|صاحبي|وقتاش|علاش|قداش|مشكلة|مشكلتي|نخدم|يخدم)/i;
  const wordCount = possibleTitle.split(/\s+/).length;
  if (
    possibleTitle.length > 2 &&
    possibleTitle.length < 60 &&
    wordCount <= 5 &&
    !SENTENCE_WORDS.test(low)
  ) {
    const found = findBook(possibleTitle);
    if (found)
      return `${formatBookStatus(found)}\n\nتبغي توصيات أخرى في **${found.category}**؟`;
  }

  // ── Fallback ──
  const fallbacks = [
    `واااه، كلامك هذا كيما الـ WiFi في ISSAT — موجود بالاسم بس ما يخدمش 😂\nجرب واحدة من هاذي:\n• 📋 "قايمة الكتب" — كل الكتب\n• 🔍 اسم الكتاب مباشرة\n• 🧙 "توصيات فانتازيا / رومانس / رعب..."\n• 📖 "شروط الإعارة"`,
    `صاحبي، أنا مش ChatGPT ومش عرّاف 🔮😂\nأنا آسيستنت مكتبة — قوليلي اسم كتاب ولا تصنيف وأنا نلقاهولك فالحال!`,
    `هاذي الجملة عدّت عليّ كيما قطار صفاقس — ما فهمتش والو 😅\nقول "قايمة الكتب" ولا "فاجئني" وأنا نكمل معاك 📚`,
    `أخي، كلمتني بلغة ما تعلمتهاش حتى في ISSAT 😂\nكتبها بشكل آخر ولا قول "مساعدة" باش نوريك 
     نقدر نعمل!`,
    `يا سيدي، دماغي دارت دورة كيما الـ fan في الصيف وما لقيتش حاجة 🌀😂\nجرب: اسم الكتاب، تصنيف، ولا "كتاب اليوم" — وأنا حاضر!`,
    `والله ما فهمت، وأنا عادةً نفهم حتى لهجة الشّناوى 😂\nقول "قايمة الكتب" ولا اسألني على كتاب بالاسم — عمرو ما نخذلك 📖`,
  ];
  return fallbacks[Math.floor(Math.random() * fallbacks.length)];
}

//  11. Send Message
async function sendMessage(text) {
  text = text.trim();
  if (!text || isLoading) return;

  isLoading = true;
  sendBtn.disabled = true;
  hideSuggestions();
  appendMessage("user", text);
  chatInput.value = "";
  chatInput.style.height = "auto";
  conversationHistory.push({ role: "user", content: text });

  // Library redirect
  if (
    /(وريني الكتب|افتح المكتبة|شوف الكتب|روح للكتب|show books|open library|library page)/i.test(
      text,
    )
  ) {
    const reply = "واه! نروح معاك لصفحة الكتب 🚀...";
    appendMessage("bot", reply);
    conversationHistory.push({ role: "assistant", content: reply });
    setTimeout(() => (window.location.href = "library.html"), 1200);
    isLoading = false;
    sendBtn.disabled = false;
    return;
  }

  showTyping();
  // Slight delay for realism
  const delay = 400 + Math.floor(Math.random() * 400);
  setTimeout(() => {
    const reply = generateBotResponse(text);
    hideTyping();
    appendMessage("bot", reply);
    conversationHistory.push({ role: "assistant", content: reply });
    isLoading = false;
    sendBtn.disabled = false;
    chatInput.focus();
  }, delay);
}

// ── 12. Welcome Message
function showWelcome() {
  const catCounts = {};
  booksCatalog.forEach((b) => {
    catCounts[b.category] = (catCounts[b.category] || 0) + 1;
  });
  const totalCats = Object.keys(catCounts).length;
  const availableCount = booksCatalog.filter((b) => b.available).length;

  const hour = new Date().getHours();
  const timeGreet =
    hour < 5
      ? "ليلة سعيدة 🌙"
      : hour < 12
        ? "صباح الخير ☀️"
        : hour < 17
          ? "مساء النور 🌤️"
          : "مساء الخير 🌙";

  const funLines = [
    "ما نتعبش ومش محتاج قهوة كيفك 😂",
    "خدمتك شرف… حتى كيف  يقص الـ Wi-Fi  😅",
    "أسرع من أستاذ يرد على إيميل 😂",
    "موجود 24/7 — حتى وقت الامتحانات 📖",
  ];
  const funLine = funLines[Math.floor(Math.random() * funLines.length)];

  const welcome = `${timeGreet}! 👋 أنا **BIB Assistant** 🤖
${funLine}
-----------------------------------


📚 **${booksCatalog.length} كتاب** في **${totalCats} تصنيف** — منهم **${availableCount} متاح** الآن ✅

**🔍 البحث:**
• اسم كتاب مباشرة ← "Harry Potter متاح؟"
• "قايمة الكتب" ← كل الكتاب
• "متاح فقط" ← اللي تنجم تتسلفو الآن
-----------------------------------
**🎯 التوصيات:**
• "توصيات فانتازيا / رومانس / رعب / برمجة..."
• "أنا زهقان / حزين / فرحان" ← حسب مزاجك 😄
• "فاجئني" ← كتاب عشوائي
• "كتاب اليوم" ← توصية يومية
-----------------------------------
**🧠 المعرفة:**
• "كاتب Orwell" ← معلومات عن الكاتب
• "Dune vs Foundation" ← مقارنة بين كتابين
• "كم وقت نقرا Dune؟" ← تقدير وقت القراءة
• "كويز" ← اختبر معرفتك 🎯
-----------------------------------
**📖 المكتبة:**
• "شروط الإعارة" ← لازم تعرفها 😅
• "أفضل كتاب" ← أشهر كتاب في كل تصنيف

-----------------------------------
💡 قول "مساعدة" أي وقت باش ترجع لهذه القايمة!`;

  appendMessage("bot", welcome);
}
//  13. Clear Chat
function clearChat() {
  conversationHistory = [];
  lastRecommendationCategory = null;
  lastRecommendationIndex = 0;
  chatMessages.innerHTML = "";
  if (suggestionsEl) suggestionsEl.style.display = "flex";
  showWelcome();
}

function hideSuggestions() {
  if (suggestionsEl) suggestionsEl.style.display = "none";
}

// ── 14. Utilities
function getCurrentTime() {
  return new Date().toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
}
function scrollToBottom() {
  if (chatMessages) chatMessages.scrollTop = chatMessages.scrollHeight;
}
function autoResizeTextarea() {
  chatInput.style.height = "auto";
  chatInput.style.height = Math.min(chatInput.scrollHeight, 140) + "px";
}
function setStatus(online, label) {
  if (statusDot) statusDot.style.background = online ? "#4caf50" : "#e05a5a";
  if (statusText)
    statusText.textContent = label || (online ? "متصل" : "وضع بلا سيرفر");
}

let typingRow = null;
function showTyping() {
  if (typingRow) typingRow.remove();
  typingRow = document.createElement("div");
  typingRow.className = "msg-row bot";
  typingRow.id = "typingRow";
  const icon = document.createElement("div");
  icon.className = "msg-icon bot-icon";
  icon.textContent = "📚";
  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";
  const ind = document.createElement("div");
  ind.className = "typing-indicator";
  ind.innerHTML = "<span></span><span></span><span></span>";
  bubble.appendChild(ind);
  typingRow.appendChild(icon);
  typingRow.appendChild(bubble);
  chatMessages.appendChild(typingRow);
  scrollToBottom();
}
function hideTyping() {
  if (typingRow) {
    typingRow.remove();
    typingRow = null;
  }
}

function appendMessage(role, text) {
  const isBot = role === "bot";
  const row = document.createElement("div");
  row.className = `msg-row ${isBot ? "bot" : "user"}`;
  const icon = document.createElement("div");
  icon.className = `msg-icon ${isBot ? "bot-icon" : "user-icon"}`;
  icon.textContent = isBot ? "📚" : "👤";
  const wrapper = document.createElement("div");
  const bubble = document.createElement("div");
  bubble.className = "msg-bubble";
  bubble.innerHTML = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/\n/g, "<br>");
  const time = document.createElement("div");
  time.className = "msg-time";
  time.textContent = getCurrentTime();
  wrapper.appendChild(bubble);
  wrapper.appendChild(time);
  row.appendChild(icon);
  row.appendChild(wrapper);
  chatMessages.appendChild(row);
  scrollToBottom();
  return bubble;
}

//  15. Event Listeners
sendBtn.addEventListener("click", () => sendMessage(chatInput.value));
chatInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage(chatInput.value);
  }
});
chatInput.addEventListener("input", autoResizeTextarea);
clearBtn.addEventListener("click", clearChat);
document.querySelectorAll(".suggestion-chip").forEach((chip) => {
  chip.addEventListener("click", () => {
    if (chip.dataset.msg) sendMessage(chip.dataset.msg);
  });
});

// 16. Bootstrap
(async () => {
  showWelcome();
  chatInput.focus();
  await loadBooksFromBackend();
})();
