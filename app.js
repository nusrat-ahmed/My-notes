/* =========================================================
   রশিদ নোটস — Rashid Notes
   Saved in this browser (localStorage) in the same format as
   the earlier versions ("rashidNotesPages"), so old pages
   keep working.
========================================================= */

const table = document.getElementById("notesTable");
const pagesList = document.getElementById("pagesList");
const pageTitle = document.getElementById("pageTitle");
const settingsPanel = document.getElementById("settingsPanel");
const resizeCheckbox = document.getElementById("resizeMode");
const pageFontSize = document.getElementById("pageFontSize");
const columnWidthSelect = document.getElementById("columnWidthSelect");
const rowHeightSelect = document.getElementById("rowHeightSelect");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const toastEl = document.getElementById("toast");

const STORAGE_PAGES = "rashidNotesPages";
const STORAGE_CURRENT = "rashidCurrentPage";
const STORAGE_OLD_TABLE = "rashidNotesTable";
const STORAGE_RESIZE = "rashidResizeMode";
const STORAGE_LANG = "rashidLang";
const STORAGE_TOOLBAR = "rashidToolbarHidden";
const STORAGE_LABELS = "rashidLabelSettings";

/* Storage that never crashes the app: if the browser blocks
   localStorage (private mode, embedded preview), notes are kept
   in memory for this visit instead. */
const store = (() => {
    const memory = {};
    let real = null;
    try {
        real = window.localStorage;
        const probe = "__rashid_probe__";
        real.setItem(probe, "1");
        real.removeItem(probe);
    } catch (error) {
        real = null;
    }
    return {
        available: !!real,
        getItem(key) {
            if (real) { try { return real.getItem(key); } catch (e) { /* use memory */ } }
            return key in memory ? memory[key] : null;
        },
        setItem(key, value) {
            value = String(value);
            if (real) { real.setItem(key, value); return; } // may throw when full
            memory[key] = value;
        }
    };
})();

function quietSet(key, value) {
    try { store.setItem(key, value); } catch (e) { /* not important */ }
}

const NEW_PAGE_DEFAULTS = { fontSize: 18, columnWidth: 180, rowHeight: 45 };

let pages = [];
let currentPageId = null;
let selectedCell = null;
let lang = store.getItem(STORAGE_LANG) === "en" ? "en" : "bn";


/* =========================================================
   TEXT (Bangla / English)
========================================================= */

const TEXT = {
    bn: {
        appName: "📒 রশিদ নোটস",
        subtitle: "সহজে হিসাব লিখুন, সংরক্ষণ করুন ও Print করুন",
        myPages: "📚 আমার পাতা",
        newPage: "নতুন পাতা",
        searchPlaceholder: "🔍 সব পাতায় খুঁজুন",
        labelCta: "দামের লেবেল বানান ও প্রিন্ট করুন",
        labelCtaDesc: "জিনিসের নাম আর দাম দিয়ে কেটে লাগানোর মতো লেবেল",
        showTools: "🧰 সব টুল দেখান ▾",
        hideTools: "🧰 টুল লুকান ▴",
        grpTable: "📋 টেবিল",
        addRow: "＋ লাইন",
        addColumn: "＋ কলাম",
        deleteRow: "− লাইন",
        deleteColumn: "− কলাম",
        grpEdit: "✏️ এডিট",
        undo: "↩️ আগের মতো",
        redo: "↪️ আবার করুন",
        rowAbove: "⬆️ উপরে লাইন",
        rowBelow: "⬇️ নিচে লাইন",
        moveUp: "🔼 লাইন উপরে নিন",
        moveDown: "🔽 লাইন নিচে নিন",
        duplicateRow: "📑 লাইন কপি",
        colLeft: "⬅️ বামে কলাম",
        colRight: "➡️ ডানে কলাম",
        sort: "🔤 সাজান",
        clearCell: "🧹 ঘর খালি",
        insertDate: "📅 আজকের তারিখ",
        editHelp: "আগে যে লাইন বা কলামে কাজ করবেন তার একটা ঘরে টাচ করুন।",
        grpSize: "📐 মাপ",
        colWidth: "↔️ কলাম:",
        rowHeight: "↕️ লাইন:",
        choose: "বাছুন",
        cw80: "ছোট — 80 px", cw120: "মাঝারি — 120 px", cw180: "বড় — 180 px",
        cw250: "অনেক বড় — 250 px", cw300: "সবচেয়ে বড় — 300 px",
        rh35: "ছোট — 35 px", rh45: "সাধারণ — 45 px", rh60: "মাঝারি — 60 px",
        rh80: "বড় — 80 px", rh100: "অনেক বড় — 100 px", rh150: "সবচেয়ে বড় — 150 px",
        grpFont: "🔤 লেখা",
        pageFont: "পুরো পাতার লেখা:",
        alignLeft: "বামে", alignCenter: "মাঝে", alignRight: "ডানে",
        fontHelp: "A− / A+ / B / I / U, লেখা সাজানো আর রং শুধু যে ঘরে টাচ করেছেন সেটায় লাগে।",
        grpColor: "🎨 রং",
        textColor: "লেখার রং:",
        fillColor: "ঘরের রং:",
        grpMore: "📦 আরও",
        excel: "📥 Excel",
        print: "🖨️ Print A4",
        totals: "∑ মোট দেখান",
        totalsOn: "∑ মোট লুকান",
        openExcel: "📤 Excel খুলুন",
        backup: "💾 ব্যাকআপ",
        restore: "📂 ব্যাকআপ ফেরত",
        copyPage: "📄 পাতার কপি",
        settings: "⚙️ Settings",
        settingsTitle: "⚙️ টেবিল Settings",
        resizeLabel: "হাত দিয়ে টেনে কলাম ও লাইনের মাপ বদলান",
        resizeHelp: "Resize Mode ON করলে table-এর পাশে ↔️ এবং ↕️ handle দেখা যাবে।",
        done: "ঠিক আছে",
        currentPage: "এখনকার পাতা",
        addRowBig: "নতুন লাইন",
        autoSave: "💾 লেখা এবং পাতার settings নিজে থেকেই save হয়",

        labelTitle: "🏷️ দামের লেবেল",
        labelIntro: "এই পাতার প্রতিটা লাইন থেকে একটা করে লেবেল হবে। প্রিন্ট করে দাগ বরাবর কেটে জিনিসের সামনে লাগান।",
        labelNameCol: "নাম কোন কলামে?",
        labelPriceCol: "দাম কোন কলামে?",
        labelExtraCol: "আর কিছু দেখাবেন? (যেমন: প্রতি কেজি)",
        labelShop: "দোকানের নাম (না দিলেও চলবে)",
        labelSize: "লেবেলের মাপ",
        sizeSmall: "ছোট", sizeSmallDesc: "এক পাতায় ২৪টি",
        sizeMedium: "মাঝারি", sizeMediumDesc: "এক পাতায় ১৫টি",
        sizeLarge: "বড়", sizeLargeDesc: "এক পাতায় ৮টি",
        labelTaka: "দামের আগে ৳ চিহ্ন",
        labelCopies: "প্রতিটা কয়বার?",
        printLabels: "🖨️ লেবেল প্রিন্ট করুন",
        noneOption: "কিছু না",
        labelCount: (n, p) => `${n}টি লেবেল, A4 কাগজ লাগবে ${p} পাতা`,
        labelEmpty: "এই পাতায় নাম লেখা কোনো লাইন নেই। আগে জিনিসের নাম আর দাম লিখুন।",
        labelMore: (n) => `আরও ${n}টি লেবেল প্রিন্টে আসবে`,
        columnWord: "কলাম",

        langNote: "ভাষা: বাংলা",
        total: "মোট",
        saved: "✓ সেভ হয়েছে",
        untitled: "নাম ছাড়া পাতা",
        copyOf: "(কপি)",
        newColumn: "নতুন কলাম",
        pageWord: "পাতা",
        defaultHeaders: ["জিনিসের নাম", "দাম", "কলাম ৩", "কলাম ৪"],
        tapCellFirst: "আগে যে ঘরে কাজ করবেন সেখানে একবার টাচ করুন।",
        tapRowFirst: "আগে যে লাইনে কাজ করবেন তার একটা ঘরে টাচ করুন।",
        keepOnePage: "কমপক্ষে ১টি পাতা রাখতে হবে।",
        keepOneRow: "কমপক্ষে ১টি লাইন রাখতে হবে।",
        keepOneColumn: "কমপক্ষে ১টি কলাম রাখতে হবে।",
        confirmDeletePage: (t) => `"${t}" পাতাটা পুরোপুরি মুছে ফেলবেন?`,
        confirmDeleteRow: (n, s) => `${n} নম্বর লাইনটা মুছবেন?\n\n"${s}"`,
        confirmDeleteColumn: (t) => `"${t}" কলামটা মুছবেন? এই কলামের সব লেখা চলে যাবে।`,
        pageDeleted: "পাতা মুছে ফেলা হয়েছে",
        rowDeleted: "লাইন মুছে ফেলা হয়েছে। ভুল হলে ↩️ আগের মতো চাপুন।",
        columnDeleted: "কলাম মুছে ফেলা হয়েছে। ভুল হলে ↩️ আগের মতো চাপুন।",
        pageCopied: "পাতার কপি তৈরি হয়েছে",
        dateAdded: "তারিখ বসানো হয়েছে",
        nothingToUndo: "আর আগের অবস্থা নেই",
        nothingToRedo: "আবার করার মতো কিছু নেই",
        undone: "↩️ আগের মতো করা হয়েছে",
        redone: "↪️ আবার করা হয়েছে",
        sortedAsc: (c) => `"${c}" কলাম দিয়ে সাজানো হয়েছে (ছোট থেকে বড় / ক-খ)`,
        sortedDesc: (c) => `"${c}" কলাম দিয়ে উল্টো করে সাজানো হয়েছে`,
        noResults: "কিছু পাওয়া যায়নি",
        excelNotLoaded: "Excel চলছে না। ইন্টারনেট চালু করে আবার চেষ্টা করুন।",
        excelOpened: (n) => `Excel ফাইল থেকে নতুন পাতা "${n}" তৈরি হয়েছে`,
        excelBad: "এই ফাইলটা খোলা গেল না।",
        backupDone: "ব্যাকআপ ফাইল ডাউনলোড হয়েছে",
        restoreBad: "এই ফাইলটা রশিদ নোটসের ব্যাকআপ না।",
        restoreDone: (a, u) => `ব্যাকআপ থেকে ${a}টি নতুন পাতা এসেছে, ${u}টি পাতা আপডেট হয়েছে।`,
        confirmRestore: (n) => `ব্যাকআপে ${n}টি পাতা আছে। ফেরত আনবেন?\n(একই পাতা থাকলে ব্যাকআপের লেখা বসবে, অন্য পাতাগুলো থাকবে।)`,
        storageFull: "সেভ করা যাচ্ছে না, ফোনের জায়গা ভরে গেছে। একটা ব্যাকআপ রেখে পুরনো পাতা মুছে দিন।",
        printedOn: "তারিখ",
        yes: "হ্যাঁ",
        yesDelete: "হ্যাঁ, মুছুন",
        no: "না",
        deletePageTitle: "পাতা মুছুন"
    },

    en: {
        appName: "📒 Rashid Notes",
        subtitle: "Write your accounts easily, save them and print them",
        myPages: "📚 My pages",
        newPage: "New page",
        searchPlaceholder: "🔍 Search all pages",
        labelCta: "Make and print price labels",
        labelCtaDesc: "Cut-out labels with the item name and price",
        showTools: "🧰 Show all tools ▾",
        hideTools: "🧰 Hide tools ▴",
        grpTable: "📋 Table",
        addRow: "＋ Row",
        addColumn: "＋ Column",
        deleteRow: "− Row",
        deleteColumn: "− Column",
        grpEdit: "✏️ Edit",
        undo: "↩️ Undo",
        redo: "↪️ Redo",
        rowAbove: "⬆️ Row above",
        rowBelow: "⬇️ Row below",
        moveUp: "🔼 Move row up",
        moveDown: "🔽 Move row down",
        duplicateRow: "📑 Copy row",
        colLeft: "⬅️ Column left",
        colRight: "➡️ Column right",
        sort: "🔤 Sort",
        clearCell: "🧹 Clear box",
        insertDate: "📅 Today's date",
        editHelp: "First tap a box in the row or column you want to work on.",
        grpSize: "📐 Size",
        colWidth: "↔️ Column:",
        rowHeight: "↕️ Row:",
        choose: "Select",
        cw80: "Small — 80 px", cw120: "Medium — 120 px", cw180: "Large — 180 px",
        cw250: "Extra Large — 250 px", cw300: "Huge — 300 px",
        rh35: "Small — 35 px", rh45: "Normal — 45 px", rh60: "Medium — 60 px",
        rh80: "Large — 80 px", rh100: "Extra Large — 100 px", rh150: "Huge — 150 px",
        grpFont: "🔤 Font",
        pageFont: "Page font:",
        alignLeft: "Left", alignCenter: "Center", alignRight: "Right",
        fontHelp: "A− / A+ / B / I / U, alignment and colours apply to the box you tapped.",
        grpColor: "🎨 Colour",
        textColor: "Text colour:",
        fillColor: "Box colour:",
        grpMore: "📦 More",
        excel: "📥 Excel",
        print: "🖨️ Print A4",
        totals: "∑ Show totals",
        totalsOn: "∑ Hide totals",
        openExcel: "📤 Open Excel",
        backup: "💾 Backup",
        restore: "📂 Restore",
        copyPage: "📄 Copy page",
        settings: "⚙️ Settings",
        settingsTitle: "⚙️ Table Settings",
        resizeLabel: "Resize columns and rows by dragging",
        resizeHelp: "With Resize Mode ON, ↔️ and ↕️ handles show beside the table.",
        done: "Done",
        currentPage: "Current page",
        addRowBig: "New row",
        autoSave: "💾 Your writing and page settings save automatically",

        labelTitle: "🏷️ Price labels",
        labelIntro: "Each row on this page becomes one label. Print, cut along the lines and stick them in front of the items.",
        labelNameCol: "Which column has the name?",
        labelPriceCol: "Which column has the price?",
        labelExtraCol: "Show anything else? (e.g. per kg)",
        labelShop: "Shop name (optional)",
        labelSize: "Label size",
        sizeSmall: "Small", sizeSmallDesc: "24 per page",
        sizeMedium: "Medium", sizeMediumDesc: "15 per page",
        sizeLarge: "Large", sizeLargeDesc: "8 per page",
        labelTaka: "Put ৳ before the price",
        labelCopies: "Copies of each",
        printLabels: "🖨️ Print labels",
        noneOption: "Nothing",
        labelCount: (n, p) => `${n} labels, ${p} A4 page(s)`,
        labelEmpty: "No row on this page has a name yet. Write item names and prices first.",
        labelMore: (n) => `${n} more labels will print`,
        columnWord: "Column",

        total: "Total",
        saved: "✓ Saved",
        untitled: "Untitled page",
        copyOf: "(copy)",
        newColumn: "New column",
        pageWord: "Page",
        defaultHeaders: ["Item name", "Price", "Column 3", "Column 4"],
        tapCellFirst: "First tap the box you want to work on.",
        tapRowFirst: "First tap a box in the row you want to work on.",
        keepOnePage: "At least 1 page must stay.",
        keepOneRow: "At least 1 row must stay.",
        keepOneColumn: "At least 1 column must stay.",
        confirmDeletePage: (t) => `Delete the page "${t}" completely?`,
        confirmDeleteRow: (n, s) => `Delete row ${n}?\n\n"${s}"`,
        confirmDeleteColumn: (t) => `Delete the column "${t}"? Everything in it will be removed.`,
        pageDeleted: "Page deleted",
        rowDeleted: "Row deleted. Tap ↩️ Undo if that was a mistake.",
        columnDeleted: "Column deleted. Tap ↩️ Undo if that was a mistake.",
        pageCopied: "Copy made",
        dateAdded: "Date added",
        nothingToUndo: "Nothing more to undo",
        nothingToRedo: "Nothing to redo",
        undone: "↩️ Undone",
        redone: "↪️ Redone",
        sortedAsc: (c) => `Sorted by "${c}" (small to big / A to Z)`,
        sortedDesc: (c) => `Sorted by "${c}" in reverse`,
        noResults: "Nothing found",
        excelNotLoaded: "Excel isn't working. Turn on the internet and try again.",
        excelOpened: (n) => `Made a new page "${n}" from the Excel file`,
        excelBad: "This file couldn't be opened.",
        backupDone: "Backup file downloaded",
        restoreBad: "This file is not a Rashid Notes backup.",
        restoreDone: (a, u) => `Restored ${a} new page(s) and updated ${u} page(s) from the backup.`,
        confirmRestore: (n) => `The backup has ${n} page(s). Restore them?\n(Matching pages get the backup's text; other pages stay.)`,
        storageFull: "Can't save: this phone's storage for the app is full. Save a backup and delete old pages.",
        printedOn: "Date",
        yes: "Yes",
        yesDelete: "Yes, delete",
        no: "No",
        deletePageTitle: "Delete page"
    }
};

function t(key) {
    return TEXT[lang][key] !== undefined ? TEXT[lang][key] : TEXT.bn[key];
}


/* =========================================================
   NUMBERS, DATES, HELPERS
========================================================= */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

function toEnglishDigits(text) {
    return String(text).replace(/[০-৯]/g, d => BN_DIGITS.indexOf(d));
}

function localDigits(text) {
    if (lang !== "bn") return String(text);
    return String(text).replace(/[0-9]/g, d => BN_DIGITS[d]);
}

/* "1,250", "১২৫০", "৳ 500", "500/-", "500 টাকা" -> number, else null */
function parseNumber(text) {
    const s = toEnglishDigits(text || "")
        .toLowerCase()
        .replace(/[৳,\s]/g, "")
        .replace(/\/-$/, "")
        .replace(/(টাকা|tk\.?|taka|bdt)$/, "")
        .replace(/^(টাকা|tk\.?|taka|bdt)/, "");
    if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
    return parseFloat(s);
}

function formatNumber(num) {
    const rounded = Math.round(num * 100) / 100;
    return rounded.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN", { maximumFractionDigits: 2 });
}

function todayString() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return localDigits(`${dd}/${mm}/${d.getFullYear()}`);
}

function isoToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function longToday() {
    return new Date().toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
}

function createId() {
    return Date.now().toString() + Math.random().toString(36).substring(2, 8);
}

function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function cellText(cell) {
    if (!cell) return "";
    return (cell.innerText !== undefined ? cell.innerText : cell.textContent || "").trim();
}

function fileSafeName(text) {
    return (text || "Rashid_Notes").replace(/[\\/:*?"<>|]/g, "_");
}

let toastTimer = null;

function showToast(message, long) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), long ? 3500 : 1500);
}


/* =========================================================
   YES / NO DIALOG
========================================================= */

function askConfirm(message, danger) {
    return new Promise(resolve => {
        const box = document.getElementById("confirmBox");
        const yes = document.getElementById("confirmYes");
        const no = document.getElementById("confirmNo");

        document.getElementById("confirmText").textContent = message;
        yes.textContent = danger ? t("yesDelete") : t("yes");
        yes.className = "btn " + (danger ? "danger-solid" : "primary-solid");
        no.textContent = t("no");
        box.classList.add("show");
        no.focus();

        const done = answer => {
            box.classList.remove("show");
            yes.onclick = no.onclick = null;
            resolve(answer);
        };
        yes.onclick = () => done(true);
        no.onclick = () => done(false);
    });
}


/* =========================================================
   TABLE HTML (what gets saved)
========================================================= */

function getCleanTableHTML() {
    const clone = table.cloneNode(true);
    clone.querySelectorAll(".column-resizer, .row-resizer, tfoot").forEach(el => el.remove());
    clone.querySelectorAll(".cell-selected, .search-hit").forEach(cell => {
        cell.classList.remove("cell-selected", "search-hit");
        if (!cell.getAttribute("class")) cell.removeAttribute("class");
    });
    return clone.innerHTML;
}

function buildTableHTML(headers, rows) {
    const head = headers.map(h => `<th contenteditable="true">${escapeHTML(h)}</th>`).join("");
    const body = rows.map(row =>
        "<tr>" + headers.map((_, i) =>
            `<td contenteditable="true">${escapeHTML(row[i] === undefined ? "" : row[i])}</td>`
        ).join("") + "</tr>"
    ).join("");
    return `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
}

function createEmptyTableHTML() {
    return buildTableHTML(t("defaultHeaders"), [[], [], []]);
}

function createDefaultPage() {
    return {
        id: createId(),
        title: lang === "bn" ? "পাতা ১" : "Page 1",
        tableHTML: getCleanTableHTML(),
        ...NEW_PAGE_DEFAULTS
    };
}


/* =========================================================
   LOAD / SAVE
========================================================= */

function loadPages() {
    const savedPages = store.getItem(STORAGE_PAGES);

    if (savedPages) {
        try {
            pages = JSON.parse(savedPages);
            if (!Array.isArray(pages) || pages.length === 0) pages = [createDefaultPage()];
        } catch (error) {
            pages = [createDefaultPage()];
        }
    } else {
        const oldTable = store.getItem(STORAGE_OLD_TABLE);
        if (oldTable) {
            table.innerHTML = oldTable;
            pages = [{
                id: createId(), title: "Page 1", tableHTML: getCleanTableHTML(),
                fontSize: 16, columnWidth: 120, rowHeight: 45
            }];
        } else {
            pages = [createDefaultPage()];
        }
    }

    pages.forEach(page => {
        if (!page.id) page.id = createId();
        if (!page.title) page.title = t("untitled");
        if (!page.fontSize) page.fontSize = 16;
        if (!page.columnWidth) page.columnWidth = 120;
        if (!page.rowHeight) page.rowHeight = 45;
    });

    currentPageId = store.getItem(STORAGE_CURRENT);
    if (!pages.some(page => page.id === currentPageId)) currentPageId = pages[0].id;

    savePages();
    loadCurrentPage();
}

function savePages() {
    try {
        store.setItem(STORAGE_PAGES, JSON.stringify(pages));
        store.setItem(STORAGE_CURRENT, currentPageId);
        return true;
    } catch (error) {
        showToast(t("storageFull"), true);
        return false;
    }
}

function getCurrentPage() {
    return pages.find(page => page.id === currentPageId);
}

let savedToastTimer = null;

function saveCurrentPage(quiet) {
    const page = getCurrentPage();
    if (!page) return;

    page.tableHTML = getCleanTableHTML();
    page.title = pageTitle.value.trim() || t("untitled");

    if (savePages() && !quiet) {
        clearTimeout(savedToastTimer);
        savedToastTimer = setTimeout(() => showToast(t("saved")), 700);
    }
}

function loadCurrentPage() {
    const page = getCurrentPage();
    if (!page) return;

    table.innerHTML = page.tableHTML;
    pageTitle.value = page.title;

    applyPageFontSize(page.fontSize);
    applyColumnWidth(page.columnWidth);
    applyRowHeight(page.rowHeight);

    pageFontSize.value = matchOption(pageFontSize, page.fontSize);
    columnWidthSelect.value = matchOption(columnWidthSelect, page.columnWidth);
    rowHeightSelect.value = matchOption(rowHeightSelect, page.rowHeight);

    selectedCell = null;
    setupResizeHandles();
    refreshTotals();
    renderPages();
    updateStyleButtons();
}

function matchOption(select, value) {
    const option = Array.from(select.options).find(item => parseInt(item.value) === Math.round(value));
    return option ? option.value : "";
}

/* Re-reads the table after a change, saves it, keeps handles/totals right */
function afterChange(quiet) {
    setupResizeHandles();
    refreshTotals();
    saveCurrentPage(quiet !== false);
}


/* =========================================================
   UNDO / REDO (kept for this visit, per page)
========================================================= */

const undoStacks = {};
const redoStacks = {};
let pendingTypingSnapshot = null;

function snapshot() {
    const page = getCurrentPage();
    return JSON.stringify({
        tableHTML: getCleanTableHTML(),
        fontSize: page.fontSize,
        columnWidth: page.columnWidth,
        rowHeight: page.rowHeight,
        showTotals: !!page.showTotals
    });
}

function pushUndo(snap) {
    const stack = undoStacks[currentPageId] || (undoStacks[currentPageId] = []);
    const value = snap || snapshot();
    if (stack[stack.length - 1] !== value) stack.push(value);
    if (stack.length > 80) stack.shift();
    redoStacks[currentPageId] = [];
}

function restoreSnapshot(snap) {
    const page = getCurrentPage();
    const data = JSON.parse(snap);
    page.tableHTML = data.tableHTML;
    page.fontSize = data.fontSize;
    page.columnWidth = data.columnWidth;
    page.rowHeight = data.rowHeight;
    page.showTotals = data.showTotals;
    savePages();
    loadCurrentPage();
}

function undo() {
    const stack = undoStacks[currentPageId] || [];
    if (!stack.length) { showToast(t("nothingToUndo")); return; }
    (redoStacks[currentPageId] = redoStacks[currentPageId] || []).push(snapshot());
    restoreSnapshot(stack.pop());
    showToast(t("undone"));
}

function redo() {
    const stack = redoStacks[currentPageId] || [];
    if (!stack.length) { showToast(t("nothingToRedo")); return; }
    (undoStacks[currentPageId] = undoStacks[currentPageId] || []).push(snapshot());
    restoreSnapshot(stack.pop());
    showToast(t("redone"));
}

document.addEventListener("keydown", event => {
    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;
    const key = event.key.toLowerCase();
    if (key === "z" && !event.shiftKey) { event.preventDefault(); undo(); }
    else if (key === "y" || (key === "z" && event.shiftKey)) { event.preventDefault(); redo(); }
});


/* =========================================================
   PAGES
========================================================= */

function renderPages() {
    pagesList.innerHTML = "";

    pages.forEach(page => {
        const item = document.createElement("div");
        item.className = "page-item";
        if (page.id === currentPageId) item.classList.add("active");

        const name = document.createElement("button");
        name.type = "button";
        name.className = "page-name";
        name.textContent = "📄 " + page.title;
        name.onclick = () => switchPage(page.id);

        const del = document.createElement("button");
        del.type = "button";
        del.className = "page-delete";
        del.textContent = "×";
        del.title = t("deletePageTitle");
        del.setAttribute("aria-label", t("deletePageTitle"));
        del.onclick = event => { event.stopPropagation(); deletePage(page.id); };

        item.appendChild(name);
        item.appendChild(del);
        pagesList.appendChild(item);
    });

    const active = pagesList.querySelector(".active");
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest", inline: "center" });
}

function switchPage(pageId, highlight) {
    if (pageId !== currentPageId) {
        saveCurrentPage(true);
        currentPageId = pageId;
        savePages();
        loadCurrentPage();
    }
    if (highlight) highlightMatches(highlight);
}

function createNewPage() {
    saveCurrentPage(true);

    const newPage = {
        id: createId(),
        title: `${t("pageWord")} ${localDigits(pages.length + 1)}`,
        tableHTML: createEmptyTableHTML(),
        ...NEW_PAGE_DEFAULTS
    };

    pages.push(newPage);
    currentPageId = newPage.id;
    savePages();
    loadCurrentPage();
}

function copyCurrentPage() {
    saveCurrentPage(true);
    const page = getCurrentPage();
    if (!page) return;

    const copy = { ...page, id: createId(), title: `${page.title} ${t("copyOf")}` };
    pages.splice(pages.findIndex(p => p.id === page.id) + 1, 0, copy);
    currentPageId = copy.id;
    savePages();
    loadCurrentPage();
    showToast(t("pageCopied"));
}

async function deletePage(pageId) {
    if (pages.length <= 1) { showToast(t("keepOnePage"), true); return; }

    const page = pages.find(p => p.id === pageId);
    if (!page) return;
    if (!(await askConfirm(t("confirmDeletePage")(page.title), true))) return;

    if (pageId === currentPageId) saveCurrentPage(true);
    const index = pages.findIndex(p => p.id === pageId);
    pages = pages.filter(p => p.id !== pageId);

    if (pageId === currentPageId) {
        currentPageId = pages[Math.max(0, index - 1)].id;
        savePages();
        loadCurrentPage();
    } else {
        savePages();
        renderPages();
    }
    showToast(t("pageDeleted"));
}

function changePageTitle() {
    const page = getCurrentPage();
    if (!page) return;
    page.title = pageTitle.value || t("untitled");
    savePages();
    renderPages();
}


/* =========================================================
   ROWS & COLUMNS
========================================================= */

function styleCell(cell, page) {
    cell.style.width = page.columnWidth + "px";
    cell.style.minWidth = page.columnWidth + "px";
    cell.style.height = page.rowHeight + "px";
    cell.style.fontSize = page.fontSize + "px";
}

function makeRow(page) {
    const row = document.createElement("tr");
    row.style.height = page.rowHeight + "px";
    const columnCount = table.querySelectorAll("thead th").length;
    for (let i = 0; i < columnCount; i++) {
        const cell = document.createElement("td");
        cell.contentEditable = "true";
        styleCell(cell, page);
        // keep the column's own width if it was resized by hand
        const head = table.querySelector(`thead th:nth-child(${i + 1})`);
        if (head && head.style.width) {
            cell.style.width = head.style.width;
            cell.style.minWidth = head.style.minWidth || head.style.width;
        }
        row.appendChild(cell);
    }
    return row;
}

function focusCell(cell, scroll) {
    if (!cell) return;
    if (scroll !== false && cell.scrollIntoView) cell.scrollIntoView({ behavior: "smooth", block: "center", inline: "nearest" });
    cell.focus();
    selectCell(cell);
}

function selectedBodyRow() {
    if (!selectedCell || !table.contains(selectedCell)) return null;
    const row = selectedCell.closest("tbody tr");
    return row && table.querySelector("tbody").contains(row) ? row : null;
}

function selectedColumnIndex() {
    if (!selectedCell || !table.contains(selectedCell) || selectedCell.closest("tfoot")) return -1;
    return selectedCell.cellIndex;
}

/* ＋ Row: adds at the end, as before */
function addRow() {
    const page = getCurrentPage();
    if (!page) return null;
    pushUndo();
    const row = makeRow(page);
    table.querySelector("tbody").appendChild(row);
    afterChange();
    focusCell(row.cells[0]);
    return row;
}

function insertRow(where) {
    const page = getCurrentPage();
    const ref = selectedBodyRow();
    if (!page) return;
    if (!ref) { showToast(t("tapRowFirst"), true); return; }

    pushUndo();
    const col = Math.max(0, selectedColumnIndex());
    const row = makeRow(page);
    ref.parentNode.insertBefore(row, where === "above" ? ref : ref.nextSibling);
    afterChange();
    focusCell(row.cells[col] || row.cells[0]);
}

function duplicateRow() {
    const ref = selectedBodyRow();
    if (!ref) { showToast(t("tapRowFirst"), true); return; }
    pushUndo();
    const copy = ref.cloneNode(true);
    copy.querySelectorAll(".row-resizer, .column-resizer").forEach(h => h.remove());
    copy.querySelectorAll(".cell-selected, .search-hit").forEach(c => c.classList.remove("cell-selected", "search-hit"));
    ref.parentNode.insertBefore(copy, ref.nextSibling);
    afterChange();
    focusCell(copy.cells[Math.max(0, selectedColumnIndex())] || copy.cells[0]);
}

function moveRow(direction) {
    const row = selectedBodyRow();
    if (!row) { showToast(t("tapRowFirst"), true); return; }
    const target = direction < 0 ? row.previousElementSibling : row.nextElementSibling;
    if (!target) return;

    pushUndo();
    const col = Math.max(0, selectedColumnIndex());
    if (direction < 0) row.parentNode.insertBefore(row, target);
    else row.parentNode.insertBefore(target, row);
    afterChange();
    focusCell(row.cells[col], true);
}

/* ＋ Column: adds at the end, as before */
function addColumn() {
    insertColumnAt(table.querySelectorAll("thead th").length);
}

function insertColumn(side) {
    const col = selectedColumnIndex();
    if (col < 0) { showToast(t("tapCellFirst"), true); return; }
    insertColumnAt(side === "left" ? col : col + 1);
}

function insertColumnAt(index) {
    const page = getCurrentPage();
    if (!page) return;
    pushUndo();

    const header = document.createElement("th");
    header.contentEditable = "true";
    header.textContent = t("newColumn");
    styleCell(header, page);

    const headerRow = table.querySelector("thead tr");
    headerRow.insertBefore(header, headerRow.cells[index] || null);

    table.querySelectorAll("tbody tr").forEach(row => {
        const cell = document.createElement("td");
        cell.contentEditable = "true";
        styleCell(cell, page);
        row.insertBefore(cell, row.cells[index] || null);
    });

    afterChange();
    focusCell(header);
    selectAllText(header);
}

function selectAllText(el) {
    try {
        const range = document.createRange();
        range.selectNodeContents(el);
        const sel = window.getSelection();
        sel.removeAllRanges();
        sel.addRange(range);
    } catch (e) { /* not important */ }
}

/* − Row: deletes the row you tapped, or the last row as before */
async function deleteRow() {
    const tbody = table.querySelector("tbody");
    if (tbody.rows.length <= 1) { showToast(t("keepOneRow"), true); return; }

    const row = selectedBodyRow() || tbody.rows[tbody.rows.length - 1];
    const number = Array.from(tbody.rows).indexOf(row) + 1;
    const summary = Array.from(row.cells).map(cellText).filter(Boolean).join(" | ");

    if (summary && !(await askConfirm(t("confirmDeleteRow")(localDigits(number), summary.slice(0, 80)), true))) return;

    pushUndo();
    row.remove();
    selectedCell = null;
    afterChange();
    if (summary) showToast(t("rowDeleted"), true);
}

/* − Column: deletes the column you tapped, or the last column as before */
async function deleteColumn() {
    const headerRow = table.querySelector("thead tr");
    const count = headerRow.cells.length;
    if (count <= 1) { showToast(t("keepOneColumn"), true); return; }

    let index = selectedColumnIndex();
    if (index < 0) index = count - 1;

    const hasText = Array.from(table.querySelectorAll("tbody tr"))
        .some(row => row.cells[index] && cellText(row.cells[index]));
    const name = cellText(headerRow.cells[index]) || localDigits(index + 1);

    if (hasText && !(await askConfirm(t("confirmDeleteColumn")(name), true))) return;

    pushUndo();
    headerRow.deleteCell(index);
    table.querySelectorAll("tbody tr").forEach(row => { if (row.cells[index]) row.deleteCell(index); });
    selectedCell = null;
    afterChange();
    if (hasText) showToast(t("columnDeleted"), true);
}

let lastSort = { col: -1, dir: 1 };

function sortByColumn() {
    const col = selectedColumnIndex();
    if (col < 0) { showToast(t("tapCellFirst"), true); return; }

    const dir = (lastSort.col === col && lastSort.dir === 1) ? -1 : 1;
    lastSort = { col, dir };
    pushUndo();

    const tbody = table.querySelector("tbody");
    const rows = Array.from(tbody.rows);
    const value = row => cellText(row.cells[col]);

    rows.sort((a, b) => {
        const va = value(a), vb = value(b);
        if (!va && !vb) return 0;
        if (!va) return 1;           // empty rows always at the bottom
        if (!vb) return -1;
        const na = parseNumber(va), nb = parseNumber(vb);
        if (na !== null && nb !== null) return (na - nb) * dir;
        return va.localeCompare(vb, lang === "bn" ? "bn" : "en", { numeric: true }) * dir;
    });

    rows.forEach(row => tbody.appendChild(row));
    afterChange();

    const name = cellText(table.querySelector(`thead th:nth-child(${col + 1})`)) || localDigits(col + 1);
    showToast(dir === 1 ? t("sortedAsc")(name) : t("sortedDesc")(name), true);
}

function clearCell() {
    if (!selectedCell || !table.contains(selectedCell)) { showToast(t("tapCellFirst"), true); return; }
    pushUndo();
    selectedCell.textContent = "";
    afterChange();
}

function insertToday() {
    if (!selectedCell || !table.contains(selectedCell)) { showToast(t("tapCellFirst"), true); return; }
    pushUndo();
    const date = todayString();
    const existing = cellText(selectedCell);
    selectedCell.textContent = existing ? `${existing} ${date}` : date;
    afterChange();
    showToast(t("dateAdded"));
}


/* =========================================================
   TOTALS (optional, off unless turned on for a page)
========================================================= */

const NO_TOTAL_WORDS = ["তারিখ", "মোবাইল", "ফোন", "নম্বর", "নং", "ক্রম", "date", "mobile", "phone", "serial", "sl"];

function refreshTotals() {
    const old = table.querySelector("tfoot");
    if (old) old.remove();

    const page = getCurrentPage();
    updateTotalsButton();
    if (!page || !page.showTotals) return;

    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    const rows = Array.from(table.querySelectorAll("tbody tr"));

    const totals = headers.map((h, col) => {
        const lower = h.toLowerCase();
        if (NO_TOTAL_WORDS.some(w => lower.includes(w))) return null;
        let sum = 0, found = false;
        rows.forEach(row => {
            const n = row.cells[col] ? parseNumber(cellText(row.cells[col])) : null;
            if (n !== null) { sum += n; found = true; }
        });
        return found ? sum : null;
    });

    const tfoot = document.createElement("tfoot");
    const tr = document.createElement("tr");
    let labelPlaced = false;

    totals.forEach((value, col) => {
        const cell = document.createElement("td");
        styleCell(cell, page);
        const head = table.querySelector(`thead th:nth-child(${col + 1})`);
        if (head && head.style.width) { cell.style.width = head.style.width; cell.style.minWidth = head.style.minWidth; }

        if (value !== null) {
            cell.textContent = formatNumber(value);
            cell.className = "total-value";
        } else if (!labelPlaced) {
            cell.textContent = t("total") + " →";
            cell.className = "total-label";
            labelPlaced = true;
        }
        tr.appendChild(cell);
    });

    if (!labelPlaced && tr.cells[0]) tr.cells[0].textContent = `${t("total")}: ${tr.cells[0].textContent}`;
    tfoot.appendChild(tr);
    table.appendChild(tfoot);
}

function toggleTotals() {
    const page = getCurrentPage();
    if (!page) return;
    pushUndo();
    page.showTotals = !page.showTotals;
    refreshTotals();
    savePages();
}

function updateTotalsButton() {
    const btn = document.getElementById("totalsBtn");
    const page = getCurrentPage();
    if (!btn) return;
    const on = !!(page && page.showTotals);
    btn.textContent = on ? t("totalsOn") : t("totals");
    btn.classList.toggle("active", on);
}


/* =========================================================
   SELECT CELL, TYPING, ENTER, PASTE
========================================================= */

function selectCell(cell) {
    if (!cell || cell.closest("tfoot")) return;
    table.querySelectorAll(".cell-selected").forEach(item => item.classList.remove("cell-selected"));
    selectedCell = cell;
    cell.classList.add("cell-selected");
    updateStyleButtons();
}

table.addEventListener("pointerdown", event => {
    if (event.target.classList.contains("column-resizer") || event.target.classList.contains("row-resizer")) return;
    const cell = event.target.closest("td, th");
    if (cell) selectCell(cell);
});

table.addEventListener("focusin", event => {
    const cell = event.target.closest("td, th");
    if (!cell || cell.closest("tfoot")) return;
    selectCell(cell);
    pendingTypingSnapshot = snapshot();
});

table.addEventListener("input", () => {
    if (pendingTypingSnapshot) { pushUndo(pendingTypingSnapshot); pendingTypingSnapshot = null; }
    refreshTotals();
    saveCurrentPage();
});

/* Enter moves down (adds a row at the end). Shift+Enter = new line inside a box. */
table.addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.shiftKey) return;
    const cell = event.target.closest("td, th");
    if (!cell || cell.closest("tfoot")) return;
    event.preventDefault();

    const col = cell.cellIndex;
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    let target;
    if (cell.tagName === "TH") {
        target = rows[0] && rows[0].cells[col];
    } else {
        const next = rows[rows.indexOf(cell.parentElement) + 1] || addRow();
        target = next && next.cells[col];
    }
    if (target) focusCell(target);
});

/* Paste: always plain text. A copied block from Excel / a list fills the boxes. */
table.addEventListener("paste", event => {
    const cell = event.target.closest("td, th");
    if (!cell || cell.closest("tfoot")) return;

    const text = (event.clipboardData || window.clipboardData).getData("text");
    if (text === undefined || text === null) return;
    event.preventDefault();

    const lines = text.replace(/\r/g, "").replace(/\n+$/, "").split("\n");
    const isBlock = lines.length > 1 || text.includes("\t");

    pushUndo();
    if (!isBlock) {
        document.execCommand("insertText", false, text);
        afterChange();
        return;
    }

    const page = getCurrentPage();
    const tbody = table.querySelector("tbody");
    const startCol = cell.cellIndex;
    const grid = lines.map(line => line.split("\t").map(v => v.trim()));

    let rowEl;
    if (cell.tagName === "TH") {
        // first line becomes column names, the rest fills from the first row
        grid.shift().forEach((value, j) => {
            const th = table.querySelector(`thead th:nth-child(${startCol + j + 1})`);
            if (th) th.textContent = value;
        });
        rowEl = tbody.rows[0] || null;
    } else {
        rowEl = cell.parentElement;
    }

    grid.forEach(values => {
        if (!rowEl) { rowEl = makeRow(page); tbody.appendChild(rowEl); }
        values.forEach((value, j) => {
            const target = rowEl.cells[startCol + j];
            if (target) target.textContent = value;
        });
        rowEl = rowEl.nextElementSibling;
    });

    afterChange();
});


/* =========================================================
   FONT & STYLE (box you tapped)
========================================================= */

function needCell() {
    if (!selectedCell || !table.contains(selectedCell)) { showToast(t("tapCellFirst"), true); return false; }
    return true;
}

function changePageFontSize() {
    const size = parseInt(pageFontSize.value);
    const page = getCurrentPage();
    if (isNaN(size) || !page) return;
    pushUndo();
    page.fontSize = size;
    applyPageFontSize(size);
    afterChange();
}

function applyPageFontSize(size) {
    // boxes made bigger/smaller with A+ / A− keep their own size
    table.querySelectorAll("th, td").forEach(cell => {
        if (!cell.dataset.fs) cell.style.fontSize = size + "px";
    });
    pageFontSize.value = matchOption(pageFontSize, size);
}

function changeFontSize(amount) {
    if (!needCell()) return;
    pushUndo();
    let size = parseInt(window.getComputedStyle(selectedCell).fontSize);
    if (isNaN(size)) size = 16;
    const newSize = Math.min(72, Math.max(8, size + amount));
    selectedCell.style.fontSize = newSize + "px";
    selectedCell.dataset.fs = String(newSize);
    afterChange();
}

function decreaseFontSize() { changeFontSize(-2); }
function increaseFontSize() { changeFontSize(2); }

function isBold(cell) {
    const weight = window.getComputedStyle(cell).fontWeight;
    return weight === "bold" || parseInt(weight) >= 600;
}

function isHeaderCell(cell) {
    return cell.tagName === "TH";
}

function toggleBold() {
    if (!needCell()) return;
    pushUndo();
    if (isHeaderCell(selectedCell)) {
        selectedCell.style.fontWeight = selectedCell.style.fontWeight === "normal" ? "" : "normal";
    } else {
        selectedCell.style.fontWeight = isBold(selectedCell) ? "normal" : "bold";
    }
    updateStyleButtons();
    afterChange();
}

function toggleItalic() {
    if (!needCell()) return;
    pushUndo();
    selectedCell.style.fontStyle = selectedCell.style.fontStyle === "italic" ? "" : "italic";
    updateStyleButtons();
    afterChange();
}

function toggleUnderline() {
    if (!needCell()) return;
    pushUndo();
    selectedCell.style.textDecoration = selectedCell.style.textDecoration.includes("underline") ? "" : "underline";
    updateStyleButtons();
    afterChange();
}

function setAlign(value) {
    if (!needCell()) return;
    pushUndo();
    selectedCell.style.textAlign = value === "left" ? "" : value;
    afterChange();
}

function setTextColor(color) {
    if (!needCell()) return;
    pushUndo();
    selectedCell.style.color = color;
    afterChange();
}

function setFillColor(color) {
    if (!needCell()) return;
    pushUndo();
    selectedCell.style.backgroundColor = color;
    afterChange();
}

function updateStyleButtons() {
    const c = selectedCell && table.contains(selectedCell) ? selectedCell : null;
    const set = (id, on) => { const b = document.getElementById(id); if (b) b.classList.toggle("active", !!on); };
    set("boldBtn", c && isBold(c));
    set("italicBtn", c && c.style.fontStyle === "italic");
    set("underlineBtn", c && c.style.textDecoration.includes("underline"));
}


/* =========================================================
   SIZE
========================================================= */

function changeColumnWidth() {
    const width = parseInt(columnWidthSelect.value);
    const page = getCurrentPage();
    if (isNaN(width) || !page) return;
    pushUndo();
    page.columnWidth = width;
    applyColumnWidth(width);
    afterChange();
}

function applyColumnWidth(width) {
    table.querySelectorAll("th, td").forEach(cell => {
        cell.style.width = width + "px";
        cell.style.minWidth = width + "px";
    });
}

function changeRowHeight() {
    const height = parseInt(rowHeightSelect.value);
    const page = getCurrentPage();
    if (isNaN(height) || !page) return;
    pushUndo();
    page.rowHeight = height;
    applyRowHeight(height);
    afterChange();
}

function applyRowHeight(height) {
    table.querySelectorAll("tr").forEach(row => {
        row.style.height = height + "px";
        Array.from(row.cells).forEach(cell => { cell.style.height = height + "px"; });
    });
}


/* =========================================================
   SETTINGS & RESIZE (as before)
========================================================= */

function toggleSettings() {
    settingsPanel.classList.toggle("show");
}

function toggleResizeMode() {
    const enabled = resizeCheckbox.checked;
    document.body.classList.toggle("resize-mode", enabled);
    quietSet(STORAGE_RESIZE, enabled);
}

function setupResizeHandles() {
    table.querySelectorAll(".column-resizer, .row-resizer").forEach(h => h.remove());

    table.querySelectorAll("thead th").forEach((header, columnIndex) => {
        const handle = document.createElement("span");
        handle.className = "column-resizer";
        handle.contentEditable = "false";
        header.appendChild(handle);

        let startX = 0, startWidth = 0, before = null;

        handle.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
            before = snapshot();
            handle.setPointerCapture(event.pointerId);
            handle.classList.add("active");
            startX = event.clientX;
            startWidth = header.getBoundingClientRect().width;
        });

        handle.addEventListener("pointermove", event => {
            if (!handle.hasPointerCapture(event.pointerId)) return;
            const newWidth = Math.max(60, startWidth + event.clientX - startX);
            const page = getCurrentPage();
            if (page) page.columnWidth = Math.round(newWidth);
            table.querySelectorAll(`tr > *:nth-child(${columnIndex + 1})`).forEach(cell => {
                cell.style.width = newWidth + "px";
                cell.style.minWidth = newWidth + "px";
            });
        });

        handle.addEventListener("pointerup", event => {
            handle.classList.remove("active");
            if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
            if (before) { pushUndo(before); before = null; }
            const page = getCurrentPage();
            if (page) columnWidthSelect.value = matchOption(columnWidthSelect, page.columnWidth);
            saveCurrentPage(true);
        });
    });

    table.querySelectorAll("tbody tr").forEach(row => {
        const firstCell = row.cells[0];
        if (!firstCell) return;

        const handle = document.createElement("span");
        handle.className = "row-resizer";
        handle.contentEditable = "false";
        firstCell.appendChild(handle);

        let startY = 0, startHeight = 0, before = null;

        handle.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
            before = snapshot();
            handle.setPointerCapture(event.pointerId);
            handle.classList.add("active");
            startY = event.clientY;
            startHeight = row.getBoundingClientRect().height;
        });

        handle.addEventListener("pointermove", event => {
            if (!handle.hasPointerCapture(event.pointerId)) return;
            const newHeight = Math.max(35, startHeight + event.clientY - startY);
            const page = getCurrentPage();
            if (page) page.rowHeight = Math.round(newHeight);
            Array.from(row.cells).forEach(cell => { cell.style.height = newHeight + "px"; });
        });

        handle.addEventListener("pointerup", event => {
            handle.classList.remove("active");
            if (handle.hasPointerCapture(event.pointerId)) handle.releasePointerCapture(event.pointerId);
            if (before) { pushUndo(before); before = null; }
            const page = getCurrentPage();
            if (page) rowHeightSelect.value = matchOption(rowHeightSelect, page.rowHeight);
            saveCurrentPage(true);
        });
    });
}

function toggleToolbar() {
    const hidden = !document.body.classList.contains("toolbar-hidden");
    document.body.classList.toggle("toolbar-hidden", hidden);
    quietSet(STORAGE_TOOLBAR, hidden);
    updateToolbarToggle();
}

function updateToolbarToggle() {
    const hidden = document.body.classList.contains("toolbar-hidden");
    document.getElementById("toolbarToggle").textContent = hidden ? t("showTools") : t("hideTools");
}


/* =========================================================
   SEARCH (all pages)
========================================================= */

function runSearch() {
    const query = searchInput.value.trim();
    searchResults.innerHTML = "";
    table.querySelectorAll(".search-hit").forEach(c => c.classList.remove("search-hit"));

    if (!query) { searchResults.classList.remove("show"); return; }

    saveCurrentPage(true);
    const q = toEnglishDigits(query).toLowerCase();
    const parser = new DOMParser();
    const results = [];

    pages.forEach(page => {
        const doc = parser.parseFromString(`<table>${page.tableHTML}</table>`, "text/html");
        doc.querySelectorAll("tbody tr").forEach((row, rowIndex) => {
            const line = Array.from(row.cells).map(c => (c.textContent || "").trim()).filter(Boolean).join("  |  ");
            if (line && toEnglishDigits(line).toLowerCase().includes(q)) results.push({ page, rowIndex, line });
        });
    });

    if (!results.length) {
        searchResults.innerHTML = `<div class="no-result">${escapeHTML(t("noResults"))}</div>`;
    } else {
        results.slice(0, 30).forEach(r => {
            const item = document.createElement("button");
            item.type = "button";
            item.className = "result";
            item.innerHTML =
                `<span class="result-page">📄 ${escapeHTML(r.page.title)} · ${localDigits(r.rowIndex + 1)}</span>` +
                `<span class="result-line">${escapeHTML(r.line)}</span>`;
            item.onclick = () => {
                switchPage(r.page.id, query);
                const row = table.querySelectorAll("tbody tr")[r.rowIndex];
                if (row && row.scrollIntoView) row.scrollIntoView({ behavior: "smooth", block: "center" });
            };
            searchResults.appendChild(item);
        });
    }
    searchResults.classList.add("show");
}

function highlightMatches(query) {
    const q = toEnglishDigits(query).toLowerCase();
    table.querySelectorAll("tbody td").forEach(cell => {
        cell.classList.toggle("search-hit", toEnglishDigits(cellText(cell)).toLowerCase().includes(q));
    });
}


/* =========================================================
   PRICE LABELS
========================================================= */

const LABEL_SIZES = {
    small: { perPage: 24 },
    medium: { perPage: 15 },
    large: { perPage: 8 }
};

const NAME_WORDS = ["নাম", "পণ্য", "জিনিস", "মাল", "আইটেম", "name", "item", "product"];
const PRICE_WORDS = ["দাম", "মূল্য", "মুল্য", "দর", "টাকা", "price", "rate", "mrp", "taka", "tk"];

let labelSettings = { size: "medium", taka: true, copies: 1, shop: "" };
try { Object.assign(labelSettings, JSON.parse(store.getItem(STORAGE_LABELS) || "{}")); } catch (e) { /* defaults */ }

function saveLabelSettings() {
    quietSet(STORAGE_LABELS, JSON.stringify(labelSettings));
}

function guessColumn(headers, words, fallback) {
    const i = headers.findIndex(h => words.some(w => h.toLowerCase().includes(w)));
    return i >= 0 ? i : fallback;
}

function openLabels() {
    saveCurrentPage(true);
    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    const rows = Array.from(table.querySelectorAll("tbody tr"));

    // a price column is one with a price word, else the first column holding numbers
    const numberCol = headers.findIndex((_, col) => rows.some(r => parseNumber(cellText(r.cells[col])) !== null));
    const nameCol = guessColumn(headers, NAME_WORDS, 0);
    let priceCol = guessColumn(headers, PRICE_WORDS, numberCol >= 0 ? numberCol : Math.min(1, headers.length - 1));
    if (priceCol === nameCol && headers.length > 1) priceCol = nameCol === 0 ? 1 : 0;

    const page = getCurrentPage();
    const saved = (page && page.labelColumns) || {};

    fillColumnSelect("labelNameCol", headers, saved.name !== undefined ? saved.name : nameCol, false);
    fillColumnSelect("labelPriceCol", headers, saved.price !== undefined ? saved.price : priceCol, true);
    fillColumnSelect("labelExtraCol", headers, saved.extra !== undefined ? saved.extra : -1, true);

    document.getElementById("labelShop").value = labelSettings.shop || "";
    document.getElementById("labelTaka").checked = labelSettings.taka !== false;
    document.getElementById("labelCopies").value = String(labelSettings.copies || 1);
    setLabelSize(labelSettings.size || "medium");

    document.getElementById("labelsOverlay").classList.add("show");
    document.getElementById("labelsSheet").classList.add("show");
    document.body.classList.add("sheet-open");
}

function closeLabels() {
    document.getElementById("labelsOverlay").classList.remove("show");
    document.getElementById("labelsSheet").classList.remove("show");
    document.body.classList.remove("sheet-open");
}

function fillColumnSelect(id, headers, selected, allowNone) {
    const select = document.getElementById(id);
    select.innerHTML = "";
    if (allowNone) select.add(new Option(t("noneOption"), "-1"));
    headers.forEach((h, i) => select.add(new Option(h || `${t("columnWord")} ${localDigits(i + 1)}`, String(i))));
    const value = String(selected >= headers.length ? -1 : selected);
    select.value = (!allowNone && value === "-1") ? "0" : value;
}

function setLabelSize(size) {
    labelSettings.size = LABEL_SIZES[size] ? size : "medium";
    document.querySelectorAll(".size-choice button").forEach(b => {
        b.classList.toggle("active", b.dataset.size === labelSettings.size);
    });
    renderLabelPreview();
}

function collectLabels() {
    const nameCol = parseInt(document.getElementById("labelNameCol").value);
    const priceCol = parseInt(document.getElementById("labelPriceCol").value);
    const extraCol = parseInt(document.getElementById("labelExtraCol").value);

    labelSettings.shop = document.getElementById("labelShop").value.trim();
    labelSettings.taka = document.getElementById("labelTaka").checked;
    labelSettings.copies = parseInt(document.getElementById("labelCopies").value) || 1;
    saveLabelSettings();

    const page = getCurrentPage();
    if (page) { page.labelColumns = { name: nameCol, price: priceCol, extra: extraCol }; savePages(); }

    const labels = [];
    table.querySelectorAll("tbody tr").forEach(row => {
        const name = cellText(row.cells[nameCol]);
        if (!name) return;
        let price = priceCol >= 0 ? cellText(row.cells[priceCol]) : "";
        if (price && labelSettings.taka && !/৳|টাকা|tk|taka/i.test(price)) price = "৳ " + price;
        const extra = extraCol >= 0 ? cellText(row.cells[extraCol]) : "";
        for (let i = 0; i < labelSettings.copies; i++) labels.push({ name, price, extra });
    });
    return labels;
}

function labelHTML(label) {
    const shop = labelSettings.shop ? `<div class="lb-shop">${escapeHTML(labelSettings.shop)}</div>` : "";
    const extra = label.extra ? `<div class="lb-extra">${escapeHTML(label.extra)}</div>` : "";
    const price = label.price ? `<div class="lb-price">${escapeHTML(label.price)}</div>` : "";
    return `<div class="lb">${shop}<div class="lb-name">${escapeHTML(label.name)}</div>${price}${extra}</div>`;
}

function renderLabelPreview() {
    const labels = collectLabels();
    const preview = document.getElementById("labelPreview");
    const count = document.getElementById("labelCount");
    const perPage = LABEL_SIZES[labelSettings.size].perPage;

    preview.className = `label-preview labels-${labelSettings.size}`;

    if (!labels.length) {
        count.textContent = t("labelEmpty");
        preview.innerHTML = "";
        return;
    }

    count.textContent = t("labelCount")(localDigits(labels.length), localDigits(Math.ceil(labels.length / perPage)));
    const shown = labels.slice(0, 12).map(labelHTML).join("");
    const more = labels.length > 12 ? `<div class="lb-more">${escapeHTML(t("labelMore")(localDigits(labels.length - 12)))}</div>` : "";
    preview.innerHTML = shown + more;
}

function printLabels() {
    const labels = collectLabels();
    if (!labels.length) { showToast(t("labelEmpty"), true); return; }

    const area = document.getElementById("labelPrintArea");
    area.className = `label-print-area labels-${labelSettings.size}`;
    area.innerHTML = labels.map(labelHTML).join("");

    document.body.classList.add("printing-labels");
    const cleanup = () => {
        document.body.classList.remove("printing-labels");
        window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1500);
}


/* =========================================================
   EXCEL, PRINT, BACKUP
========================================================= */

function downloadExcel() {
    if (typeof XLSX === "undefined") { showToast(t("excelNotLoaded"), true); return; }
    saveCurrentPage(true);

    const clone = table.cloneNode(true);
    clone.querySelectorAll(".column-resizer, .row-resizer").forEach(h => h.remove());

    const worksheet = XLSX.utils.table_to_sheet(clone);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet,
        (pageTitle.value || "Rashid Notes").replace(/[\\/?*[\]:]/g, " ").substring(0, 31));
    XLSX.writeFile(workbook, `${fileSafeName(pageTitle.value)}_${isoToday()}.xlsx`);
}

function openExcelFile(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;
    if (typeof XLSX === "undefined") { showToast(t("excelNotLoaded"), true); return; }

    const reader = new FileReader();
    reader.onload = () => {
        try {
            const workbook = XLSX.read(new Uint8Array(reader.result), { type: "array" });
            const sheet = workbook.Sheets[workbook.SheetNames[0]];
            const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, raw: false, defval: "" })
                .filter(r => r.some(v => String(v).trim() !== ""));
            if (!rows.length) throw new Error("empty");

            const width = Math.max(...rows.map(r => r.length));
            const headers = Array.from({ length: width }, (_, i) =>
                String(rows[0][i] || "").trim() || `${t("columnWord")} ${localDigits(i + 1)}`);
            const body = rows.slice(1).map(r => Array.from({ length: width }, (_, i) => String(r[i] || "").trim()));
            if (!body.length) body.push([]);

            saveCurrentPage(true);
            const title = file.name.replace(/\.[^.]+$/, "").slice(0, 60) || t("untitled");
            const page = { id: createId(), title, tableHTML: buildTableHTML(headers, body), ...NEW_PAGE_DEFAULTS };
            pages.push(page);
            currentPageId = page.id;
            savePages();
            loadCurrentPage();
            showToast(t("excelOpened")(title), true);
        } catch (error) {
            showToast(t("excelBad"), true);
        }
    };
    reader.readAsArrayBuffer(file);
}

function printTable() {
    saveCurrentPage(true);
    document.body.classList.remove("printing-labels");
    document.body.dataset.printDate = `${t("printedOn")}: ${todayString()}`;
    window.print();
}

function downloadBackup() {
    saveCurrentPage(true);
    const data = { app: "rashid-notes", version: 3, savedAt: new Date().toISOString(), pages };
    const blob = new Blob([JSON.stringify(data, null, 1)], { type: "application/json" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = `Rashid-Notes-backup_${isoToday()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
    showToast(t("backupDone"));
}

function restoreBackup(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async () => {
        let incoming;
        try {
            const data = JSON.parse(reader.result);
            incoming = Array.isArray(data) ? data : data.pages;
        } catch (error) {
            incoming = null;
        }

        const valid = Array.isArray(incoming) && incoming.length > 0 &&
            incoming.every(p => p && typeof p.tableHTML === "string");
        if (!valid) { showToast(t("restoreBad"), true); return; }

        if (!(await askConfirm(t("confirmRestore")(localDigits(incoming.length)), false))) return;

        saveCurrentPage(true);
        let added = 0, updated = 0;
        incoming.forEach(p => {
            const page = {
                id: String(p.id || createId()),
                title: String(p.title || t("untitled")),
                tableHTML: sanitizeTableHTML(p.tableHTML),
                fontSize: parseInt(p.fontSize) || 16,
                columnWidth: parseInt(p.columnWidth) || 120,
                rowHeight: parseInt(p.rowHeight) || 45,
                showTotals: !!p.showTotals
            };
            const index = pages.findIndex(x => x.id === page.id);
            if (index >= 0) { pages[index] = page; updated++; } else { pages.push(page); added++; }
        });

        savePages();
        loadCurrentPage();
        showToast(t("restoreDone")(localDigits(added), localDigits(updated)), true);
    };
    reader.readAsText(file);
}

/* Keeps only the table, its text and simple styling from a backup file */
function sanitizeTableHTML(html) {
    const doc = new DOMParser().parseFromString(`<table>${html}</table>`, "text/html");
    const tbl = doc.querySelector("table");
    const allowed = new Set(["THEAD", "TBODY", "TR", "TH", "TD", "BR", "B", "STRONG", "I", "U", "DIV", "SPAN", "FONT"]);

    tbl.querySelectorAll("*").forEach(el => {
        if (!allowed.has(el.tagName)) { el.remove(); return; }
        Array.from(el.attributes).forEach(attr => {
            const name = attr.name.toLowerCase();
            const keep = name === "style" || name === "contenteditable" || name === "data-fs";
            if (!keep || /url\s*\(|expression|javascript:/i.test(attr.value)) el.removeAttribute(attr.name);
        });
    });
    tbl.querySelectorAll("tfoot").forEach(el => el.remove());
    tbl.querySelectorAll("th, td").forEach(cell => cell.setAttribute("contenteditable", "true"));
    return tbl.innerHTML;
}


/* =========================================================
   DEFAULT NAMES FOLLOW THE LANGUAGE
   Column and page names the app made itself (Column 1, Page 2,
   New column, Item name, Price...) switch with the language.
   Anything typed by hand stays as it is.
========================================================= */

const NAME_PAIRS = [
    ["জিনিসের নাম", "Item name"], ["দাম", "Price"], ["নতুন কলাম", "New column"],
    ["তারিখ", "Date"], ["বিবরণ", "Details"], ["পরিমাণ", "Quantity"], ["দর", "Rate"],
    ["মোট টাকা", "Total"], ["নাম", "Name"], ["মোবাইল", "Mobile"], ["বাকি", "Due"],
    ["জমা", "Paid"], ["খরচের বিবরণ", "Expense details"], ["টাকা", "Amount"],
    ["নাম ছাড়া পাতা", "Untitled page"], ["বিক্রি", "Sales"], ["বাকির খাতা", "Credit book"],
    ["খরচ", "Expenses"], ["পণ্য", "Product"]
];
const EXTRA_EN = { "new column": "নতুন কলাম", "untitled page": "নাম ছাড়া পাতা", "item": "জিনিসের নাম", "expense": "খরচ" };

function translateName(text, toLang) {
    const raw = String(text).trim();
    if (!raw) return null;

    let suffix = "";
    let base = raw;
    const copy = base.match(/^(.*?)\s*\((কপি|copy)\)$/i);
    if (copy) { base = copy[1]; suffix = toLang === "bn" ? " (কপি)" : " (copy)"; }

    const numbered = base.match(/^(কলাম|column|পাতা|page|বিক্রি|sales|বাকির খাতা|credit book|খরচ|expenses)\s*([0-9০-৯]+)$/i);
    let out = null;

    if (numbered) {
        const word = numbered[1].toLowerCase();
        const n = toEnglishDigits(numbered[2]);
        const map = {
            "কলাম": ["কলাম", "Column"], "column": ["কলাম", "Column"],
            "পাতা": ["পাতা", "Page"], "page": ["পাতা", "Page"],
            "বিক্রি": ["বিক্রি", "Sales"], "sales": ["বিক্রি", "Sales"],
            "বাকির খাতা": ["বাকির খাতা", "Credit book"], "credit book": ["বাকির খাতা", "Credit book"],
            "খরচ": ["খরচ", "Expenses"], "expenses": ["খরচ", "Expenses"]
        }[word];
        out = toLang === "bn" ? `${map[0]} ${n.replace(/[0-9]/g, d => BN_DIGITS[d])}` : `${map[1]} ${n}`;
    } else {
        const lower = base.toLowerCase();
        const pair = NAME_PAIRS.find(([bn, en]) => bn === base || en.toLowerCase() === lower);
        if (pair) out = toLang === "bn" ? pair[0] : pair[1];
        else if (toLang === "bn" && EXTRA_EN[lower]) out = EXTRA_EN[lower];
    }

    if (out === null && !copy) return null;
    const result = (out === null ? base : out) + suffix;
    return result === raw ? null : result;
}

function translateDefaultNames() {
    saveCurrentPage(true);
    const parser = new DOMParser();
    let changed = false;

    pages.forEach(page => {
        const title = translateName(page.title, lang);
        if (title) { page.title = title; changed = true; }

        const doc = parser.parseFromString(`<table>${page.tableHTML}</table>`, "text/html");
        let tableChanged = false;
        doc.querySelectorAll("thead th").forEach(th => {
            if (th.children.length) return;          // has its own formatting, leave it
            const name = translateName(th.textContent, lang);
            if (name) { th.textContent = name; tableChanged = true; }
        });
        if (tableChanged) {
            page.tableHTML = doc.querySelector("table").innerHTML;
            changed = true;
        }
    });

    if (changed) {
        savePages();
        loadCurrentPage();
    }
}


/* =========================================================
   LANGUAGE
========================================================= */

function applyLanguage() {
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const value = t(el.dataset.i18n);
        if (typeof value === "string") el.textContent = value;
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => { el.placeholder = t(el.dataset.i18nPlaceholder); });
    document.querySelectorAll("[data-i18n-title]").forEach(el => { el.title = t(el.dataset.i18nTitle); });

    document.getElementById("langBn").classList.toggle("active", lang === "bn");
    document.getElementById("langEn").classList.toggle("active", lang === "en");
    document.getElementById("todayText").textContent = longToday();
    document.title = lang === "bn" ? "রশিদ নোটস" : "Rashid Notes";
    pageTitle.placeholder = t("currentPage");

    updateToolbarToggle();
    refreshTotals();
    if (pages.length) renderPages();
    if (searchInput.value.trim()) runSearch();
    if (document.getElementById("labelsSheet").classList.contains("show")) openLabels();
}

function setLanguage(value) {
    lang = value === "en" ? "en" : "bn";
    quietSet(STORAGE_LANG, lang);
    applyLanguage();
    translateDefaultNames();
}


/* =========================================================
   START
========================================================= */

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeLabels();
        settingsPanel.classList.remove("show");
    }
});

function startApp() {
    if (store.getItem(STORAGE_TOOLBAR) === "true") document.body.classList.add("toolbar-hidden");
    applyLanguage();
    loadPages();
    translateDefaultNames();

    if (store.getItem(STORAGE_RESIZE) === "true") {
        resizeCheckbox.checked = true;
        document.body.classList.add("resize-mode");
    }
}

startApp();
