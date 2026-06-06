// ══════════════════════════════════════════════════════════════════════════
//  BOOK-ORA  ·  Professional Library Search System
//  · Full overlay panel with instant results as user types
//  · Click any result → navigate to produit.html
//  · Searches title, author, category (static + API books)
//  · Keyboard navigation ↑ ↓ Enter Escape · Ctrl+K shortcut
// ══════════════════════════════════════════════════════════════════════════
(function () {
  "use strict";

  /* ── Styles ─────────────────────────────────────────────────────────────── */
  const STYLES = `
    #searchOverlay {
      position:fixed;inset:0;z-index:8000;
      background:rgba(6,4,2,0.75);
      backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);
      opacity:0;pointer-events:none;transition:opacity .25s ease;
    }
    #searchOverlay.open { opacity:1;pointer-events:all; }

    #searchPanel {
      position:fixed;top:0;left:50%;
      transform:translateX(-50%) translateY(-16px);
      width:min(800px,96vw);z-index:8100;
      opacity:0;pointer-events:none;
      transition:opacity .25s ease,transform .3s cubic-bezier(.34,1.3,.64,1);
    }
    #searchPanel.open { opacity:1;pointer-events:all;transform:translateX(-50%) translateY(0); }

    #searchBar {
      display:flex;align-items:center;gap:12px;
      background:#13100a;
      border:1.5px solid rgba(212,168,75,.4);
      border-radius:14px 14px 0 0;
      padding:14px 20px;
      box-shadow:0 8px 40px rgba(0,0,0,.65);
      margin-top:60px;
    }
    #searchBar .s-icon { font-size:1.3rem;color:#d4a84b;flex-shrink:0; }
    #searchMainInput {
      flex:1;background:transparent;border:none;outline:none;
      font-family:'Cinzel','Lato',serif;font-size:1.05rem;
      color:#f0e0c0;letter-spacing:.3px;
    }
    #searchMainInput::placeholder { color:#4a3a2a; }
    #srClearBtn {
      background:rgba(200,147,58,.12);border:1px solid rgba(200,147,58,.25);
      border-radius:6px;color:#b08840;font-size:.75rem;
      padding:4px 10px;cursor:pointer;transition:all .15s;
      display:none;align-items:center;gap:4px;white-space:nowrap;
    }
    #srClearBtn:hover { background:rgba(200,147,58,.25);color:#e8c070; }

    #searchResults {
      background:#0e0b07;
      border:1.5px solid rgba(212,168,75,.2);border-top:none;
      border-radius:0 0 14px 14px;
      max-height:66vh;overflow-y:auto;
      box-shadow:0 28px 70px rgba(0,0,0,.75);
    }
    #searchResults::-webkit-scrollbar{width:5px}
    #searchResults::-webkit-scrollbar-track{background:transparent}
    #searchResults::-webkit-scrollbar-thumb{background:rgba(212,168,75,.25);border-radius:3px}

    #srStats {
      display:none;align-items:center;justify-content:space-between;
      padding:8px 18px;
      background:rgba(212,168,75,.05);
      border-bottom:1px solid rgba(212,168,75,.1);
      font-size:.72rem;color:#6a5a40;letter-spacing:.4px;
    }
    #srStats .cnt { color:#d4a84b;font-weight:700; }
    .sr-kb { display:inline-flex;align-items:center;gap:3px;font-size:.68rem;color:#5a4a38; }
    .sr-kb kbd {
      background:rgba(212,168,75,.1);border:1px solid rgba(212,168,75,.2);
      border-radius:3px;padding:1px 5px;font-size:.6rem;color:#8a7050;font-family:monospace;
    }

    .sr-group {
      font-size:.66rem;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;
      color:#6a5030;padding:10px 18px 5px;
      display:flex;align-items:center;gap:8px;
      border-top:1px solid rgba(212,168,75,.07);margin-top:4px;
    }
    .sr-group:first-child{border-top:none;margin-top:0}
    .sr-group::after{content:'';flex:1;height:1px;background:rgba(212,168,75,.08)}

    .sr-row {
      display:flex;align-items:center;gap:14px;
      padding:10px 18px;cursor:pointer;
      transition:background .1s;position:relative;
    }
    .sr-row:hover,.sr-row.active{background:rgba(212,168,75,.09)}
    .sr-row.active::before {
      content:'';position:absolute;left:0;top:0;bottom:0;
      width:3px;background:#d4a84b;border-radius:0 2px 2px 0;
    }
    .sr-thumb {
      width:40px;height:56px;object-fit:cover;
      border-radius:4px;flex-shrink:0;
      background:#1a100a;box-shadow:2px 2px 10px rgba(0,0,0,.5);
    }
    .sr-thumb-ph {
      width:40px;height:56px;flex-shrink:0;
      background:linear-gradient(135deg,#1e1208,#2e1e10);
      border-radius:4px;display:flex;align-items:center;
      justify-content:center;color:#4a3020;font-size:1.1rem;
    }
    .sr-info{flex:1;min-width:0}
    .sr-title {
      font-size:.9rem;font-weight:600;color:#e8d8b0;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.35;
    }
    .sr-title mark,.sr-author mark {
      background:rgba(212,168,75,.32);color:#ffe090;
      border-radius:2px;padding:0 1px;font-style:normal;
    }
    .sr-author {
      font-size:.75rem;color:#8a7458;margin-top:2px;
      white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
    }
    .sr-tags{display:flex;align-items:center;gap:5px;margin-top:5px}
    .sr-tag {
      font-size:.6rem;padding:2px 7px;border-radius:20px;
      border:1px solid rgba(212,168,75,.18);color:#7a6040;
      background:rgba(212,168,75,.06);white-space:nowrap;
    }
    .sr-tag.api {
      border-color:rgba(42,173,110,.28);color:#50c890;
      background:rgba(42,173,110,.07);
    }
    .sr-arrow {
      font-size:.9rem;color:#3a2818;flex-shrink:0;
      transition:color .12s,transform .12s;
    }
    .sr-row:hover .sr-arrow,.sr-row.active .sr-arrow{color:#d4a84b;transform:translateX(3px)}

    #srEmpty{padding:24px 18px}
    .sre-label{font-size:.66rem;font-weight:700;letter-spacing:1px;text-transform:uppercase;color:#5a4030;margin-bottom:8px}
    .sre-chips{display:flex;flex-wrap:wrap;gap:7px;margin-bottom:20px}
    .sre-chip {
      padding:5px 13px;border-radius:20px;
      border:1px solid rgba(212,168,75,.18);
      background:rgba(212,168,75,.05);
      color:#7a6040;font-size:.74rem;cursor:pointer;transition:all .15s;
    }
    .sre-chip:hover{background:rgba(212,168,75,.16);color:#d4a84b;border-color:rgba(212,168,75,.4)}
    .sre-shortcuts{display:flex;gap:16px;flex-wrap:wrap}

    #srNone {
      display:none;flex-direction:column;align-items:center;
      padding:52px 20px;gap:10px;color:#4a3828;
    }
    #srNone i{font-size:3rem;color:#2a1e12}
    #srNone p{font-size:.9rem}
    #srNone strong{color:#c8a84a}
    #srNone small{font-size:.75rem;color:#3a2a1a}
  `;

  const sEl = document.createElement("style");
  sEl.textContent = STYLES;
  document.head.appendChild(sEl);

  /* ── HTML ──────────────────────────────────────────────────────────────── */
  const HTML = `
    <div id="searchOverlay"></div>
    <div id="searchPanel">
      <div id="searchBar">
        <i class="bx bx-search s-icon"></i>
        <input id="searchMainInput" type="text" autocomplete="off" spellcheck="false"
               placeholder="Search by title, author or category…" />
        <button id="srClearBtn"><i class="bx bx-x"></i> Clear</button>
      </div>
      <div id="searchResults">
        <div id="srStats"></div>
        <div id="srEmpty">
          <div class="sre-label">Browse by Category</div>
          <div class="sre-chips" id="sreCats"></div>
          <div class="sre-label">Keyboard Shortcuts</div>
          <div class="sre-shortcuts">
            <span class="sr-kb"><kbd>↑</kbd><kbd>↓</kbd> Navigate</span>
            <span class="sr-kb"><kbd>Enter</kbd> Open book</span>
            <span class="sr-kb"><kbd>Esc</kbd> Close</span>
            <span class="sr-kb"><kbd>Ctrl</kbd><kbd>K</kbd> Open search</span>
          </div>
        </div>
        <div id="srList" style="display:none"></div>
        <div id="srNone">
          <i class="bx bx-book-open"></i>
          <p>No results for <strong id="srNoneQ"></strong></p>
          <small>Try a different title, author, or category</small>
        </div>
      </div>
    </div>
  `;

  /* ── State ─────────────────────────────────────────────────────────────── */
  let isOpen    = false;
  let activeIdx = -1;
  let items     = [];   // current result set

  /* ── Bootstrap ─────────────────────────────────────────────────────────── */
  document.addEventListener("DOMContentLoaded", () => {
    document.body.insertAdjacentHTML("beforeend", HTML);

    // Category chips
    const cats = [...new Set(
      [...document.querySelectorAll(".products-grid[data-category]")]
        .map(g => g.dataset.category).filter(Boolean)
    )];
    const chipsEl = document.getElementById("sreCats");
    cats.forEach(cat => {
      const chip = document.createElement("button");
      chip.className   = "sre-chip";
      chip.textContent = cat;
      chip.addEventListener("click", () => {
        document.getElementById("searchMainInput").value = cat;
        runSearch(cat);
      });
      chipsEl.appendChild(chip);
    });

    // Hook header search input + icon
    const headerInput = document.querySelector(".search-box input[type='search']");
    if (headerInput) {
      headerInput.addEventListener("focus", openSearch);
      headerInput.addEventListener("click", openSearch);
      headerInput.addEventListener("input", () => {
        openSearch();
        document.getElementById("searchMainInput").value = headerInput.value;
        runSearch(headerInput.value);
      });
    }
    document.querySelectorAll(".search-box .material-symbols-outlined").forEach(icon => {
      if (!icon.classList.contains("mic")) {
        icon.style.cursor = "pointer";
        icon.addEventListener("click", openSearch);
      }
    });

    // Panel controls
    document.getElementById("searchMainInput").addEventListener("input", e => runSearch(e.target.value));
    document.getElementById("searchMainInput").addEventListener("keydown", onKey);
    document.getElementById("srClearBtn").addEventListener("click", () => {
      document.getElementById("searchMainInput").value = "";
      runSearch("");
      document.getElementById("searchMainInput").focus();
    });
    document.getElementById("searchOverlay").addEventListener("click", closeSearch);

    // Global keyboard
    document.addEventListener("keydown", e => {
      if ((e.ctrlKey && e.key === "k") || (e.key === "/" && !isOpen && !["INPUT","TEXTAREA"].includes(document.activeElement.tagName))) {
        e.preventDefault();
        openSearch();
      }
      if (e.key === "Escape" && isOpen) closeSearch();
    });
  });

  /* ── Open / Close ──────────────────────────────────────────────────────── */
  function openSearch() {
    if (isOpen) return;
    isOpen = true;
    document.getElementById("searchOverlay").classList.add("open");
    document.getElementById("searchPanel").classList.add("open");
    document.body.style.overflow = "hidden";
    setTimeout(() => document.getElementById("searchMainInput").focus(), 50);
  }

  function closeSearch() {
    if (!isOpen) return;
    isOpen = false;
    document.getElementById("searchOverlay").classList.remove("open");
    document.getElementById("searchPanel").classList.remove("open");
    document.body.style.overflow = "";
    activeIdx = -1;
    const hi = document.querySelector(".search-box input[type='search']");
    if (hi) hi.value = "";
  }

  /* ── Keyboard navigation ───────────────────────────────────────────────── */
  function onKey(e) {
    if (e.key === "Escape") { closeSearch(); return; }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIdx = Math.min(activeIdx + 1, items.length - 1);
      paintActive();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIdx = Math.max(activeIdx - 1, -1);
      paintActive();
    } else if (e.key === "Enter") {
      e.preventDefault();
      if (activeIdx >= 0 && items[activeIdx]) go(items[activeIdx]);
    }
  }

  function paintActive() {
    document.querySelectorAll(".sr-row").forEach((r, i) => {
      r.classList.toggle("active", i === activeIdx);
      if (i === activeIdx) r.scrollIntoView({ block: "nearest" });
    });
  }

  /* ── Build index from current DOM (static + API cards) ─────────────────── */
  function buildIndex() {
    const idx = [];
    document.querySelectorAll(".pro-container").forEach(card => {
      const titleEl  = card.querySelector(".book-title, h4");
      const authorEl = card.querySelector("h5");
      const imgEl    = card.querySelector("img");
      const grid     = card.closest(".products-grid");
      const isApi    = card.classList.contains("db-book");

      const title    = (titleEl?.dataset?.originalText || titleEl?.textContent || "").trim();
      const author   = (authorEl?.textContent || "").trim();
      const category = grid?.dataset?.category || "";
      const cover    = imgEl?.src || null;

      // href from onclick or constructed
      let href = "";
      const oc = card.getAttribute("onclick") || "";
      const m  = oc.match(/location\.href\s*=\s*['"]([^'"]+)['"]/);
      if (m) {
        href = m[1];
      } else if (isApi) {
        href = `produit.html?title=${encodeURIComponent(title)}`;
      }

      if (title && href) idx.push({ title, author, category, cover, href, isApi });
    });
    return idx;
  }

  /* ── Run search ────────────────────────────────────────────────────────── */
  function runSearch(raw) {
    const q = raw.trim();
    document.getElementById("srClearBtn").style.display = q ? "inline-flex" : "none";

    if (!q) { showEmpty(); return; }

    const ql  = q.toLowerCase();
    const all = buildIndex();

    const scored = all.map(b => {
      const tl = b.title.toLowerCase();
      const al = b.author.toLowerCase();
      const cl = b.category.toLowerCase();
      let s = 0;
      if (tl === ql)         s += 100;
      if (tl.startsWith(ql)) s +=  60;
      if (tl.includes(ql))   s +=  30;
      if (al.includes(ql))   s +=  20;
      if (cl.includes(ql))   s +=  10;
      return { ...b, score: s };
    }).filter(b => b.score > 0).sort((a, b) => b.score - a.score);

    items     = scored;
    activeIdx = -1;

    if (!scored.length) { showNone(raw); return; }

    // Group by category
    const groups = {};
    scored.forEach(b => {
      if (!groups[b.category]) groups[b.category] = [];
      groups[b.category].push(b);
    });

    const list = document.getElementById("srList");
    list.innerHTML = "";

    Object.entries(groups).forEach(([cat, books]) => {
      const label = document.createElement("div");
      label.className   = "sr-group";
      label.textContent = cat;
      list.appendChild(label);
      books.forEach((book, i) => list.appendChild(makeRow(book, ql, /* globalIdx */ list.querySelectorAll(".sr-row").length)));
    });

    // stats bar
    const stats = document.getElementById("srStats");
    stats.innerHTML = `
      <span><span class="cnt">${scored.length}</span> result${scored.length!==1?"s":""} for "<strong style="color:#d4a84b">${esc(raw)}</strong>"</span>
      <span class="sr-kb"><kbd>↑</kbd><kbd>↓</kbd> navigate &nbsp;·&nbsp; <kbd>Enter</kbd> open</span>
    `;
    stats.style.display = "flex";

    document.getElementById("srEmpty").style.display = "none";
    document.getElementById("srNone").style.display  = "none";
    list.style.display = "block";
  }

  /* ── Build a result row ────────────────────────────────────────────────── */
  function makeRow(book, ql) {
    const row = document.createElement("div");
    row.className = "sr-row";

    // thumbnail
    let thumb;
    if (book.cover && book.cover.length > 10 && !book.cover.includes("undefined")) {
      thumb = document.createElement("img");
      thumb.className = "sr-thumb";
      thumb.src = book.cover;
      thumb.alt = book.title;
      thumb.onerror = () => {
        const ph = document.createElement("div");
        ph.className = "sr-thumb-ph";
        ph.innerHTML = '<i class="bx bx-book"></i>';
        thumb.replaceWith(ph);
      };
    } else {
      thumb = document.createElement("div");
      thumb.className = "sr-thumb-ph";
      thumb.innerHTML = '<i class="bx bx-book"></i>';
    }

    // info
    const info = document.createElement("div");
    info.className = "sr-info";
    info.innerHTML = `
      <div class="sr-title">${hi(book.title, ql)}</div>
      <div class="sr-author">${hi(book.author, ql)}</div>
      <div class="sr-tags">
        <span class="sr-tag">${esc(book.category)}</span>
        ${book.isApi ? '<span class="sr-tag api"><i class="bx bx-cloud-upload" style="font-size:.65rem"></i> Uploaded</span>' : ""}
      </div>
    `;

    const arrow = document.createElement("i");
    arrow.className = "bx bx-chevron-right sr-arrow";

    row.appendChild(thumb);
    row.appendChild(info);
    row.appendChild(arrow);

    row.addEventListener("click", () => go(book));
    row.addEventListener("mouseenter", () => {
      activeIdx = [...document.querySelectorAll(".sr-row")].indexOf(row);
      paintActive();
    });

    return row;
  }

  /* ── Navigate ──────────────────────────────────────────────────────────── */
  function go(book) {
    closeSearch();
    window.location.href = book.href;
  }

  /* ── UI state helpers ──────────────────────────────────────────────────── */
  function showEmpty() {
    document.getElementById("srStats").style.display  = "none";
    document.getElementById("srList").style.display   = "none";
    document.getElementById("srNone").style.display   = "none";
    document.getElementById("srEmpty").style.display  = "block";
    document.getElementById("srClearBtn").style.display = "none";
    items = [];
  }

  function showNone(raw) {
    document.getElementById("srStats").style.display  = "none";
    document.getElementById("srList").style.display   = "none";
    document.getElementById("srEmpty").style.display  = "none";
    document.getElementById("srNoneQ").textContent    = `"${raw}"`;
    document.getElementById("srNone").style.display   = "flex";
  }

  /* ── Highlight query in string ─────────────────────────────────────────── */
  function hi(text, query) {
    if (!text || !query) return esc(text || "");
    const i = text.toLowerCase().indexOf(query);
    if (i === -1) return esc(text);
    return esc(text.slice(0, i))
      + `<mark>${esc(text.slice(i, i + query.length))}</mark>`
      + esc(text.slice(i + query.length));
  }

  /* ── Escape HTML ───────────────────────────────────────────────────────── */
  function esc(s) {
    return (s || "").replace(/[&<>"']/g, m => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#039;"}[m]));
  }

})();