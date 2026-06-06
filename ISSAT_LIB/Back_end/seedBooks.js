require("dotenv").config();
const mongoose = require("mongoose");
const Book = require("./bookSchema"); // adjust path if needed

const MONGO_URI =
  process.env.MONGO_URI || "mongodb://localhost:27017/issat-bib";

// ── All 28 books from library.html ─────────────────────────
const books = [
  /* ══════════════════  FANTASY  ══════════════════ */
  {
    title: "Harry Potter and the Philosopher's Stone",
    author: "J.K. Rowling",
    category: "Fantasy",
    coverImage: "../photos/fantasy/Harry_Poter.jpg",
  },
  {
    title: "The Lord of the Rings",
    author: "J.R.R. Tolkien",
    category: "Fantasy",
    coverImage: "../photos/fantasy/lord_of_rings.png",
  },
  {
    title: "Pride & Prejudice",
    author: "Jane Austen",
    category: "Fantasy",
    coverImage: "../photos/fantasy/Pride_et_Prejedice.png",
  },
  {
    title: "The World of Ice & Fire",
    author: "George R.R. Martin",
    category: "Fantasy",
    coverImage: "../photos/fantasy/ice_fire.png",
  },
  {
    title: "Game of Thrones",
    author: "George R.R. Martin",
    category: "Fantasy",
    coverImage: "../photos/fantasy/got.png",
  },
  {
    title: "The Hunger Games",
    author: "Suzanne Collins",
    category: "Fantasy",
    coverImage: "../photos/fantasy/hg.jpg",
  },
  {
    title: "The Witcher",
    author: "Andrzej Sapkowski",
    category: "Fantasy",
    coverImage: "../photos/fantasy/the_witcher.png",
  },
  {
    title: "Le Chat botté",
    author: "Charles Perrault",
    category: "Fantasy",
    coverImage: "../photos/fantasy/chat_botte.jpg",
  },
  {
    title: "أرض زيكولا",
    author: "عمرو عبد الحميد",
    category: "Fantasy",
    coverImage: "../photos/fantasy/zicola-Photoroom.png",
  },
  {
    title: "أماريتا",
    author: "عمرو عبد الحميد",
    category: "Fantasy",
    coverImage: "../photos/fantasy/amarita.png",
  },
  {
    title: "مدينة الجدران",
    author: "تميم البرغوثي",
    category: "Fantasy",
    coverImage: "../photos/fantasy/tamim.jpg",
  },
  {
    title: "ساعة الكوكو",
    author: "ميخائيل نعيمة",
    category: "Fantasy",
    coverImage: "../photos/fantasy/coucou.jpg",
  },

  /* ══════════════  SCIENCE FICTION  ══════════════ */
  {
    title: "Dune",
    author: "Frank Herbert",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/dune.jpg",
  },
  {
    title: "Foundation",
    author: "Isaac Asimov",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/foundation.webp",
  },
  {
    title: "الانسان الرقمي",
    author: "دانيال كوهين",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/humanNum.jpg",
  },
  {
    title: "التيه",
    author: "حسونة المصباحي",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/lost.jpg",
  },
  {
    title: "Neuromancer",
    author: "William Gibson",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/neuromancer.jpg",
  },
  {
    title: "رحلة البحث عن الفضائيين",
    author: "محمود الصديقي",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/astro.jpg",
  },
  {
    title: "The World of Science Fiction",
    author: "Souvik Chakraborty",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/scienceFic.jpg",
  },
  {
    title: "The Science of Interstellar",
    author: "Christopher Nolan",
    category: "Science Fiction",
    coverImage: "../photos/science fiction/intersteller.jpg",
  },

  /* ════════════════  MYSTERY  ════════════════════ */
  {
    title: "الامن السيبراني و حماية امن المعلومات",
    author: "Unknown",
    category: "Mystery",
    coverImage: "../photos/mistery/cyber.jpg",
  },
  {
    title: "The Art of Hacking",
    author: "Jon Erikson",
    category: "Mystery",
    coverImage: "../photos/mistery/artOfHack.jpg",
  },
  {
    title: "The Penetration Tester's Guide",
    author: "Georgia Weidman",
    category: "Mystery",
    coverImage: "../photos/mistery/penetrationHack.jpg",
  },
  {
    title: "Hacker's Handbook",
    author: "Erick Garcia",
    category: "Mystery",
    coverImage: "../photos/mistery/hackerHandBook.jpg",
  },
  {
    title: "Penetration Testing",
    author: "Georgia Weidman",
    category: "Mystery",
    coverImage: "../photos/mistery/handOnHack.jpg",
  },
  {
    title: "Ethical Hacker",
    author: "Gray Rivlin",
    category: "Mystery",
    coverImage: "../photos/mistery/ethicalHacker.jpg",
  },
  {
    title: "كتاب الامن السيبراني",
    author: "د.امين عساف",
    category: "Mystery",
    coverImage: "../photos/mistery/cyberSec.jpg",
  },
  {
    title: "مقدمة في الامن السيبراني",
    author: "محي الدين شوقي",
    category: "Mystery",
    coverImage: "../photos/mistery/intro.webp",
  },
];

// Books start as pending — admin must approve them
const seededBooks = books.map((b) => ({ ...b }));

// ── Run ────────────────────────────────────────────────────
async function seed() {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ Connected to MongoDB:", MONGO_URI);

    // Skip books that already exist (match by title + author)
    let inserted = 0;
    let skipped = 0;

    for (const bookData of seededBooks) {
      const exists = await Book.findOne({
        title: bookData.title,
        author: bookData.author,
      });

      if (exists) {
        console.log(`  ⏭  Skipped (already exists): "${bookData.title}"`);
        skipped++;
      } else {
        await Book.create(bookData);
        console.log(
          `  ✔  Inserted: "${bookData.title}" [${bookData.category}]`,
        );
        inserted++;
      }
    }

    console.log(`\n📚 Done — ${inserted} inserted, ${skipped} skipped.`);
  } catch (err) {
    console.error("❌ Seed failed:", err.message);
  } finally {
    await mongoose.disconnect();
    console.log("🔌 Disconnected.");
  }
}

seed();
