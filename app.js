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
const STORAGE_TAB = "rashidRibbonTab";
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

/* Change this with every update, together with the ?v= in index.html,
   so phones load the new files and Abbu sees "new update" once. */
const APP_VERSION = "2026-12-26";
const STORAGE_VERSION = "rashidAppVersion";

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

/* Words for the Excel-style screen, photos and shop tools */
Object.assign(TEXT.bn, {
    appName: "রশিদ নোটস",
    tabHome: "হোম", tabInsert: "যোগ করুন", tabData: "সাজান", tabView: "মাপ", tabShop: "🏷️ দোকান", tabFile: "ফাইল",
    undo: "আগের মতো", redo: "আবার",
    addRow: "লাইন", addColumn: "কলাম", deleteRow: "লাইন মুছুন", deleteColumn: "কলাম মুছুন",
    bold: "মোটা", italic: "বাঁকা", underline: "নিচে দাগ", smaller: "ছোট", bigger: "বড়",
    textColor: "লেখার রং", fillColor: "ঘরের রং", clearCell: "ঘর খালি",
    photoNew: "ছবি দিয়ে জিনিস", photoRow: "এই লাইনে ছবি",
    rowAbove: "উপরে লাইন", rowBelow: "নিচে লাইন", colLeft: "বামে কলাম", colRight: "ডানে কলাম",
    duplicateRow: "লাইন কপি", moveUp: "উপরে সরান", moveDown: "নিচে সরান", insertDate: "আজকের তারিখ",
    sortAsc: "ছোট থেকে বড়", sortDesc: "বড় থেকে ছোট", totals: "মোট দেখান", totalsOn: "মোট লুকান", find: "খুঁজুন",
    colWidth: "↔️ কলাম", rowHeight: "↕️ লাইন", pageFont: "🔤 পুরো পাতার লেখা", settings: "Settings",
    shopLabels: "দামের লেবেল", shopPoster: "অফার পোস্টার", shopShare: "দামের তালিকা ছবি",
    print: "Print A4", excel: "Excel নামান", openExcel: "Excel খুলুন", backup: "ব্যাকআপ", restore: "ব্যাকআপ ফেরত", copyPage: "পাতার কপি",
    currentPage: "পাতার নাম",
    editorPlaceholder: "কোনো ঘরে টাচ করুন, এখানে বড় করে লিখতে পারবেন",
    photoCellHint: "এটা ছবির ঘর। টাচ করলে ছবি বড় দেখাবে বা নতুন ছবি তোলা যাবে।",
    headerWord: "কলামের নাম",
    statusRows: (n) => `এই পাতায় ${n}টি লাইনে লেখা আছে · কোনো কলামের ঘরে টাচ করলে যোগফল দেখাবে`,
    statusFilled: (n) => `${n}টি ঘরে লেখা`,
    statusSum: "যোগফল", statusAvg: "গড়",
    newPage: "নতুন পাতা",

    photoTitle: "📷 ছবি থেকে জিনিস",
    photoName: "জিনিসের নাম", photoPrice: "দাম (না দিলেও চলবে)",
    photoSave: "✓ লাইনে বসান", cancel: "বাতিল",
    photoRemove: "🗑️ ছবি মুছুন", photoReplace: "📷 নতুন ছবি",
    photoColumn: "ছবি",
    photoAdded: "ছবি লাইনে বসানো হয়েছে",
    photoBad: "ছবিটা খোলা গেল না।",
    ocrLoading: "ছবির লেখা পড়ার জন্য তৈরি হচ্ছে… (প্রথমবার ইন্টারনেট লাগে, একটু সময় লাগতে পারে)",
    ocrReading: "ছবির লেখা পড়া হচ্ছে…",
    ocrDone: "ছবিতে এই লেখাগুলো পাওয়া গেছে। ঠিক নামটায় টাচ করুন, বা নিচে নিজে ঠিক করে লিখুন।",
    ocrNothing: "ছবিতে পড়ার মতো লেখা পাওয়া যায়নি। নিচে নামটা নিজে লিখুন।",
    ocrFailed: "এখন ছবির লেখা পড়া গেল না (ইন্টারনেট লাগবে)। নিচে নামটা নিজে লিখুন।",
    storageAlmostFull: "অনেক ছবি হয়ে গেছে, ফোনের জায়গা প্রায় ভরে আসছে। একটা ব্যাকআপ রাখুন।",

    shopLabelsTitle: "🏷️ দামের লেবেল",
    shopPosterTitle: "🎉 অফার পোস্টার",
    shopShareTitle: "📲 দামের তালিকা ছবি",
    labelIntro: "এই পাতার প্রতিটা লাইন থেকে একটা লেবেল হবে। প্রিন্ট করে দাগ বরাবর কেটে জিনিসের সামনে লাগান। আগের দাম দিলে লেবেলে কাটা দাম আর কত % ছাড় দেখাবে।",
    posterIntro: "দোকানে টাঙানোর জন্য বড় A4 পোস্টার। আগের দাম থাকলে ছাড় লাল করে দেখাবে।",
    shareIntro: "দামের তালিকার একটা সুন্দর ছবি হবে, যেটা WhatsApp বা Facebook এ কাস্টমারদের পাঠাতে পারবেন।",
    labelOldCol: "আগের দাম কোন কলামে? (অফারের জন্য)",
    labelShop: "দোকানের নাম",
    posterHeading: "বড় লেখা (শিরোনাম)",
    posterFooter: "নিচের লেখা (ঠিকানা / মোবাইল)",
    posterDefault: "আজকের অফার",
    shareDefault: "আজকের দামের তালিকা",
    labelPhoto: "ছবি দেখান",
    offerOnly: "শুধু অফারের জিনিস",
    printPoster: "🖨️ পোস্টার প্রিন্ট করুন",
    shareImage: "📲 ছবি শেয়ার / সেভ করুন",
    offBadge: (n) => `${n}% ছাড়`,
    noOffers: "কোনো জিনিসে আগের দাম এখনকার দামের চেয়ে বেশি নেই, তাই অফার নেই।",
    posterCount: (n) => `পোস্টারে ${n}টি জিনিস`,
    posterTooMany: (n) => `${n}টি জিনিস আছে, পোস্টারে প্রথম ১৪টি আসবে`,
    shareCount: (n) => `ছবিতে ${n}টি জিনিস (সর্বোচ্চ ৪০টি)`,
    shareSaved: "ছবিটা ফোনে সেভ হয়েছে। WhatsApp থেকে পাঠাতে পারবেন।",
    shareFailed: "ছবি বানানো গেল না।",
    updateNews: "✨ নতুন আপডেট এসেছে: Excel-এর মতো টুল, জিনিসের ছবি, অফার লেবেল, পোস্টার আর দামের তালিকা ছবি। আগের সব লেখা আছে।"
});

Object.assign(TEXT.en, {
    appName: "Rashid Notes",
    tabHome: "Home", tabInsert: "Insert", tabData: "Sort", tabView: "Size", tabShop: "🏷️ Shop", tabFile: "File",
    undo: "Undo", redo: "Redo",
    addRow: "Row", addColumn: "Column", deleteRow: "Delete row", deleteColumn: "Delete column",
    bold: "Bold", italic: "Italic", underline: "Underline", smaller: "Smaller", bigger: "Bigger",
    textColor: "Text colour", fillColor: "Box colour", clearCell: "Clear box",
    photoNew: "Item from photo", photoRow: "Photo for row",
    rowAbove: "Row above", rowBelow: "Row below", colLeft: "Column left", colRight: "Column right",
    duplicateRow: "Copy row", moveUp: "Move up", moveDown: "Move down", insertDate: "Today's date",
    sortAsc: "Small to big", sortDesc: "Big to small", totals: "Show totals", totalsOn: "Hide totals", find: "Find",
    colWidth: "↔️ Column", rowHeight: "↕️ Row", pageFont: "🔤 Page font", settings: "Settings",
    shopLabels: "Price labels", shopPoster: "Offer poster", shopShare: "Price list picture",
    print: "Print A4", excel: "Save Excel", openExcel: "Open Excel", backup: "Backup", restore: "Restore", copyPage: "Copy page",
    currentPage: "Page name",
    editorPlaceholder: "Tap a box, then type here in big letters",
    photoCellHint: "This is a photo box. Tap it to see the photo big or take a new one.",
    headerWord: "column name",
    statusRows: (n) => `${n} rows have writing on this page · tap a box in a column to see its sum`,
    statusFilled: (n) => `${n} boxes filled`,
    statusSum: "Sum", statusAvg: "Average",
    newPage: "New page",

    photoTitle: "📷 Item from photo",
    photoName: "Item name", photoPrice: "Price (optional)",
    photoSave: "✓ Put in row", cancel: "Cancel",
    photoRemove: "🗑️ Delete photo", photoReplace: "📷 New photo",
    photoColumn: "Photo",
    photoAdded: "Photo added to the row",
    photoBad: "This photo couldn't be opened.",
    ocrLoading: "Getting ready to read the photo… (needs internet the first time, may take a moment)",
    ocrReading: "Reading the words in the photo…",
    ocrDone: "These words were found in the photo. Tap the right name, or fix it below.",
    ocrNothing: "No readable words were found. Type the name below.",
    ocrFailed: "Couldn't read the photo right now (needs internet). Type the name below.",
    storageAlmostFull: "Lots of photos now; the phone's space for the app is nearly full. Save a backup.",

    shopLabelsTitle: "🏷️ Price labels",
    shopPosterTitle: "🎉 Offer poster",
    shopShareTitle: "📲 Price list picture",
    labelIntro: "Each row on this page becomes a label. Print, cut along the lines and stick them in front of the items. With an old price, the label shows it crossed out and the % off.",
    posterIntro: "A big A4 poster to hang in the shop. Items with an old price show their discount in red.",
    shareIntro: "Makes a nice picture of your price list to send to customers on WhatsApp or Facebook.",
    labelOldCol: "Which column has the old price? (for offers)",
    labelShop: "Shop name",
    posterHeading: "Big heading",
    posterFooter: "Bottom line (address / mobile)",
    posterDefault: "Today's offer",
    shareDefault: "Today's price list",
    labelPhoto: "Show photos",
    offerOnly: "Only items on offer",
    printPoster: "🖨️ Print poster",
    shareImage: "📲 Share / save picture",
    offBadge: (n) => `${n}% off`,
    noOffers: "No item has an old price higher than its price, so there are no offers.",
    posterCount: (n) => `${n} items on the poster`,
    posterTooMany: (n) => `${n} items; the poster shows the first 14`,
    shareCount: (n) => `${n} items in the picture (40 at most)`,
    shareSaved: "The picture is saved on the phone. You can send it from WhatsApp.",
    shareFailed: "Couldn't make the picture.",
    updateNews: "✨ New update: Excel-style tools, item photos, offer labels, a poster and a price list picture. All your notes are still here."
});


Object.assign(TEXT.bn, {
    stepColour: "রং বাছুন", stepWords: "উপরের লেখা", stepItems: "জিনিস আর দাম লিখুন", stepPreview: "দেখতে কেমন হবে",
    itemsHelp: "এখানে যা লিখবেন, নিচের ছবিতে সাথে সাথে দেখা যাবে, আর পাতার টেবিলেও বসে যাবে। আগের দাম লিখলে সেটা কাটা দাগ দিয়ে আর কত % ছাড় দেখাবে। বাম পাশের টিক তুলে দিলে সেই জিনিস প্রিন্টে আসবে না।",
    ieName: "জিনিসের নাম", iePrice: "দাম", ieOld: "আগের দাম", ieExtra: "ছোট লেখা",
    iePh_name: "যেমন: মিনিকেট চাল", iePh_price: "যেমন: 75", iePh_old: "অফার হলে", iePh_extra: "যেমন: প্রতি কেজি",
    ieInclude: "প্রিন্টে রাখুন",
    addItem: "＋ নতুন জিনিস",
    oldPriceHeader: "আগের দাম", extraHeader: "একক",
    advancedCols: "⚙️ টেবিলের কোন কলাম থেকে নাম আর দাম নেবে (সাধারণত বদলাতে হয় না)",
    labelExtraCol: "ছোট লেখা কোন কলামে? (যেমন: প্রতি কেজি)",
    theme_green: "সবুজ", theme_red: "লাল", theme_blue: "নীল", theme_orange: "কমলা",
    theme_purple: "বেগুনি", theme_pink: "গোলাপি", theme_black: "কালো",
    labelEmpty: "উপরে কোনো জিনিসের নাম নেই। ৩ নম্বর ধাপে জিনিসের নাম আর দাম লিখুন।",
    updateNews: "✨ নতুন আপডেট: দামের লেবেল আর অফার পোস্টার এখন আরও সহজ, সেখানেই লিখলে সাথে সাথে দেখা যায়, আর অনেক রং বাছা যায়।"
});

Object.assign(TEXT.en, {
    stepColour: "Pick a colour", stepWords: "Words on top", stepItems: "Write items and prices", stepPreview: "How it will look",
    itemsHelp: "What you type here shows in the picture below right away, and goes into the page's table too. Add an old price to show it crossed out with the % off. Untick an item to leave it out of the print.",
    ieName: "Item name", iePrice: "Price", ieOld: "Old price", ieExtra: "Small text",
    iePh_name: "e.g. Miniket rice", iePh_price: "e.g. 75", iePh_old: "if on offer", iePh_extra: "e.g. per kg",
    ieInclude: "Keep in print",
    addItem: "＋ New item",
    oldPriceHeader: "Old price", extraHeader: "Unit",
    advancedCols: "⚙️ Which table columns the name and price come from (usually no need to change)",
    labelExtraCol: "Which column has the small text? (e.g. per kg)",
    theme_green: "Green", theme_red: "Red", theme_blue: "Blue", theme_orange: "Orange",
    theme_purple: "Purple", theme_pink: "Pink", theme_black: "Black",
    labelEmpty: "No item names yet. Write item names and prices in step 3.",
    updateNews: "✨ New update: price labels and the offer poster are easier now; type right there, see it at once, and pick from many colours."
});

Object.assign(TEXT.bn, {
    print: "প্রিন্ট (A4)", printShort: "প্রিন্ট", printTip: "এই পাতার টেবিল প্রিন্ট করুন",
    printInApp: "এই অ্যাপের ভেতরের ব্রাউজারে প্রিন্ট হয় না। লিংকটা Chrome-এ খুলে প্রিন্ট চাপুন।",
    updateNews: "✨ নতুন আপডেট: টেবিল প্রিন্ট করার বোতাম এখন উপরেই, সবুজ অংশে \"🖨️ প্রিন্ট\"।"
});

Object.assign(TEXT.en, {
    print: "Print (A4)", printShort: "Print", printTip: "Print this page's table",
    printInApp: "This app's built-in browser can't print. Open the link in Chrome, then tap Print.",
    updateNews: "✨ New update: the Print button for the table is now at the top, in the green bar (\"🖨️ Print\")."
});

Object.assign(TEXT.bn, {
    paintTextOn: "🎨 লেখার রং চালু: এখন যে ঘরে লিখবেন বা টাচ করবেন, লেখা এই রঙে হবে। বন্ধ করতে আবার \"লেখার রং\" চাপুন।",
    paintFillOn: "🎨 ঘরের রং চালু: এখন যে ঘরে লিখবেন বা টাচ করবেন, ঘর এই রঙে হবে। বন্ধ করতে আবার \"ঘরের রং\" চাপুন।",
    paintTextOff: "লেখার রং বন্ধ হলো।",
    paintFillOff: "ঘরের রং বন্ধ হলো।",
    paintOffTip: "রং চালু আছে। বন্ধ করতে চাপুন।",
    updateNews: "✨ নতুন আপডেট: লেখার রং বা ঘরের রং একবার বাছলে সেটা চালু থাকে, যতক্ষণ না আবার বোতাম চাপেন। অন্য পাতায় গেলে নতুন করে শুরু হয়।"
});

Object.assign(TEXT.en, {
    paintTextOn: "🎨 Text colour is on: every box you type in or tap gets this colour. Press \"Text colour\" again to stop.",
    paintFillOn: "🎨 Box colour is on: every box you type in or tap gets this colour. Press \"Box colour\" again to stop.",
    paintTextOff: "Text colour is off.",
    paintFillOff: "Box colour is off.",
    paintOffTip: "Colour is on. Press to turn it off.",
    updateNews: "✨ New update: a text or box colour you pick now stays on until you press the button again. Another page starts fresh."
});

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
    // a colour left on stays on for this page (also after undo); another page starts fresh
    if (paintPageId !== currentPageId) { clearPaint(); paintPageId = currentPageId; }
    setupResizeHandles();
    refreshTotals();
    renderPages();
    updateStyleButtons();
    updateEntryBar();
    updateScrollPadding();
    const container = document.getElementById("tableContainer");
    if (container) { container.scrollTop = 0; container.scrollLeft = 0; }
}

function matchOption(select, value) {
    const option = Array.from(select.options).find(item => parseInt(item.value) === Math.round(value));
    return option ? option.value : "";
}

/* Keeps row 1 (and any box you tap) out from under the sticky
   column-name row: the browser scrolls boxes into view below it. */
function updateScrollPadding() {
    const container = document.getElementById("tableContainer");
    if (!container) return;
    const head = table.querySelector("thead");
    const foot = table.querySelector("tfoot");
    const headH = head ? head.getBoundingClientRect().height : 0;
    const footH = foot ? foot.getBoundingClientRect().height : 0;
    container.style.scrollPaddingTop = Math.ceil(26 + headH) + "px";
    container.style.scrollPaddingBottom = Math.ceil(footH) + "px";
    container.style.scrollPaddingLeft = "46px";
}

window.addEventListener("resize", updateScrollPadding);

/* Re-reads the table after a change, saves it, keeps handles/totals right */
function afterChange(quiet) {
    setupResizeHandles();
    refreshTotals();
    saveCurrentPage(quiet !== false);
    updateEntryBar();
    updateScrollPadding();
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
    if (stack.length > 40) stack.shift();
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
    const photoCol = photoColumnIndex();
    for (let i = 0; i < columnCount; i++) {
        const cell = document.createElement("td");
        cell.setAttribute("contenteditable", "true");
        styleCell(cell, page);
        if (i === photoCol) makePhotoCell(cell);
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
    header.setAttribute("contenteditable", "true");
    header.textContent = t("newColumn");
    styleCell(header, page);

    const headerRow = table.querySelector("thead tr");
    headerRow.insertBefore(header, headerRow.cells[index] || null);

    table.querySelectorAll("tbody tr").forEach(row => {
        const cell = document.createElement("td");
        cell.setAttribute("contenteditable", "true");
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

function sortByColumn(direction) {
    const col = selectedColumnIndex();
    if (col < 0) { showToast(t("tapCellFirst"), true); return; }

    const dir = direction === -1 || direction === 1 ? direction
        : ((lastSort.col === col && lastSort.dir === 1) ? -1 : 1);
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
    if (isPhotoCell(selectedCell)) selectedCell.querySelectorAll("img").forEach(i => i.remove());
    else selectedCell.textContent = "";
    afterChange();
}

function insertToday() {
    if (!selectedCell || !table.contains(selectedCell) || isPhotoCell(selectedCell)) { showToast(t("tapCellFirst"), true); return; }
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
    updateScrollPadding();
}

function updateTotalsButton() {
    const btn = document.getElementById("totalsBtn");
    const page = getCurrentPage();
    if (!btn) return;
    const on = !!(page && page.showTotals);
    const label = btn.querySelector("span") || btn;
    label.textContent = on ? t("totalsOn") : t("totals");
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
    updateEntryBar();
}

table.addEventListener("pointerdown", event => {
    if (event.target.classList.contains("column-resizer") || event.target.classList.contains("row-resizer")) return;
    const cell = event.target.closest("td, th");
    if (cell) {
        selectCell(cell);
        if (paintCell(cell, true)) saveCurrentPage();
    }
});

table.addEventListener("focusin", event => {
    const cell = event.target.closest("td, th");
    if (!cell || cell.closest("tfoot")) return;
    selectCell(cell);
    pendingTypingSnapshot = snapshot();
});

table.addEventListener("input", event => {
    if (pendingTypingSnapshot) { pushUndo(pendingTypingSnapshot); pendingTypingSnapshot = null; }
    paintCell(event.target.closest && event.target.closest("td, th"), false);
    refreshTotals();
    saveCurrentPage();
    updateEntryBar();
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
    if (!cell || cell.closest("tfoot") || isPhotoCell(cell)) return;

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
            if (target && !isPhotoCell(target)) target.textContent = value;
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
    updateScrollPadding();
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
        handle.setAttribute("contenteditable", "false");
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
        handle.setAttribute("contenteditable", "false");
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
   EXCEL-STYLE SCREEN: ribbon tabs, colour palette,
   entry bar (fx) and the status bar under the grid
========================================================= */

function showTab(name) {
    document.querySelectorAll(".rtab").forEach(b => b.classList.toggle("active", b.dataset.tab === name));
    document.querySelectorAll(".rpanel").forEach(p => p.classList.toggle("show", p.dataset.panel === name));
    quietSet(STORAGE_TAB, name);
    closePalette();
}

const PALETTE = {
    text: ["", "#c0261b", "#1d4ed8", "#15803d", "#b45309", "#7e22ce"],
    fill: ["", "#fff3a3", "#c9f2d3", "#ffd6dc", "#d4e6ff", "#ffe2c2"]
};

/* "Paint mode": a picked text or box colour stays on for this page.
   Every box you tap or type in gets it, until you press the same
   colour button again. Another page starts fresh. */
var paint = { text: "", fill: "" };
var paintPageId;

function setPaint(kind, color) {
    paint[kind] = color || "";
    updatePaintButtons();
}

function clearPaint() {
    if (!paint) return;
    paint.text = "";
    paint.fill = "";
    updatePaintButtons();
}

function updatePaintButtons() {
    [["text", "textPaintBtn"], ["fill", "fillPaintBtn"]].forEach(([kind, id]) => {
        const b = document.getElementById(id);
        if (!b) return;
        const on = !!paint[kind];
        b.classList.toggle("painting", on);
        if (on) b.style.setProperty("--paint", paint[kind]); else b.style.removeProperty("--paint");
        b.title = on ? t("paintOffTip") : "";
    });
}

/* gives a box the colours that are switched on; true if anything changed */
function paintCell(cell, withUndo) {
    if (!cell || !table.contains(cell) || cell.closest("tfoot")) return false;
    const wantText = paint.text && !isPhotoCell(cell) && cell.style.color !== cssColor(paint.text);
    const wantFill = paint.fill && cell.style.backgroundColor !== cssColor(paint.fill);
    if (!wantText && !wantFill) return false;
    if (withUndo) pushUndo();
    if (wantText) cell.style.color = paint.text;
    if (wantFill) cell.style.backgroundColor = paint.fill;
    return true;
}

/* the browser keeps colours as rgb(...), so compare in that form */
function cssColor(color) {
    const probe = document.createElement("span");
    probe.style.color = color;
    return probe.style.color;
}

function togglePalette(kind, button) {
    const box = document.getElementById("palette");
    if (paint[kind]) {
        // pressing the colour button again switches the colour off
        setPaint(kind, "");
        closePalette();
        showToast(t(kind === "text" ? "paintTextOff" : "paintFillOff"));
        return;
    }
    if (box.classList.contains("show") && box.dataset.kind === kind) { closePalette(); return; }

    box.dataset.kind = kind;
    box.innerHTML = PALETTE[kind].map(c =>
        `<button class="swatch${c ? "" : " none"}" style="--c:${c || "#ffffff"}" data-c="${c}">${c ? "" : "✕"}</button>`
    ).join("");
    box.querySelectorAll("button").forEach(b => {
        b.onclick = () => {
            const c = b.dataset.c;
            const hasCell = selectedCell && table.contains(selectedCell);
            if (hasCell || !c) { if (kind === "text") setTextColor(c); else setFillColor(c); }
            setPaint(kind, c);
            closePalette();
            if (c) showToast(t(kind === "text" ? "paintTextOn" : "paintFillOn"));
        };
    });

    const r = button.getBoundingClientRect();
    box.style.left = Math.max(8, Math.min(window.innerWidth - 290, r.left)) + "px";
    box.style.top = (r.bottom + window.scrollY + 4) + "px";
    box.classList.add("show");
}

function closePalette() {
    const box = document.getElementById("palette");
    if (box) box.classList.remove("show");
}

document.addEventListener("pointerdown", event => {
    if (!event.target.closest("#palette") && !event.target.closest(".rb")) closePalette();
});

function columnLetter(index) {
    let s = "";
    index += 1;
    while (index > 0) {
        const m = (index - 1) % 26;
        s = String.fromCharCode(65 + m) + s;
        index = Math.floor((index - 1) / 26);
    }
    return s;
}

/* shows the tapped box's place (B3) and its text in the entry bar */
function updateEntryBar() {
    const ref = document.getElementById("cellRef");
    const editor = document.getElementById("cellEditor");
    const cell = selectedCell && table.contains(selectedCell) ? selectedCell : null;

    if (!cell) {
        ref.textContent = "—";
        editor.value = "";
        editor.disabled = false;
        updateStatusBar();
        return;
    }

    const col = cell.cellIndex;
    const rowIndex = cell.tagName === "TH" ? 0 : Array.from(table.querySelectorAll("tbody tr")).indexOf(cell.parentElement) + 1;
    ref.textContent = cell.tagName === "TH" ? `${columnLetter(col)} · ${t("headerWord")}` : `${columnLetter(col)}${rowIndex}`;

    if (isPhotoCell(cell)) {
        editor.value = "";
        editor.disabled = true;
        editor.placeholder = t("photoCellHint");
    } else {
        editor.disabled = false;
        editor.placeholder = t("editorPlaceholder");
        if (document.activeElement !== editor) editor.value = cellText(cell);
    }
    updateStatusBar();
}

const cellEditor = document.getElementById("cellEditor");
let editorSnapshot = null;

cellEditor.addEventListener("focus", () => { editorSnapshot = snapshot(); });
cellEditor.addEventListener("input", () => {
    const cell = selectedCell && table.contains(selectedCell) ? selectedCell : null;
    if (!cell || isPhotoCell(cell)) return;
    if (editorSnapshot) { pushUndo(editorSnapshot); editorSnapshot = null; }
    // keep the resize handle that lives inside the box
    const handles = Array.from(cell.querySelectorAll(".row-resizer, .column-resizer"));
    cell.textContent = cellEditor.value;
    handles.forEach(h => cell.appendChild(h));
    paintCell(cell, false);
    refreshTotals();
    updateStatusBar();
    saveCurrentPage();
});
cellEditor.addEventListener("keydown", event => {
    if (event.key !== "Enter") return;
    event.preventDefault();
    const cell = selectedCell;
    if (!cell || !table.contains(cell)) return;
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const col = cell.cellIndex;
    let next;
    if (cell.tagName === "TH") next = rows[0];
    else next = rows[rows.indexOf(cell.parentElement) + 1] || addRow();
    if (next && next.cells[col]) { selectCell(next.cells[col]); cellEditor.focus(); cellEditor.select(); }
});

/* Status bar: what is in the tapped column */
function updateStatusBar() {
    const bar = document.getElementById("statusBar");
    const col = selectedColumnIndex();
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const filledRows = rows.filter(r => Array.from(r.cells).some(c => cellText(c) || c.querySelector("img"))).length;

    if (col < 0) {
        bar.textContent = t("statusRows")(localDigits(filledRows));
        return;
    }

    let count = 0, sum = 0, nums = 0;
    rows.forEach(r => {
        const text = cellText(r.cells[col]);
        if (text) count++;
        const n = parseNumber(text);
        if (n !== null) { sum += n; nums++; }
    });

    const name = cellText(table.querySelector(`thead th:nth-child(${col + 1})`)) || columnLetter(col);
    let text = `${columnLetter(col)} · ${name} — ${t("statusFilled")(localDigits(count))}`;
    if (nums) text += ` · ${t("statusSum")}: ${formatNumber(sum)} · ${t("statusAvg")}: ${formatNumber(sum / nums)}`;
    bar.textContent = text;
}


/* =========================================================
   PRODUCT PHOTOS
   A photo is kept small inside its row (in the "ছবি" column).
   The name is read from words printed on the package with
   free text recognition (Tesseract), which needs internet the
   first time. Abbu can always fix or type the name himself.
========================================================= */

const PHOTO_WORDS = ["ছবি", "photo", "picture", "image"];
let photoTarget = { mode: "new", row: null };
let photoData = { thumb: "", big: null };
let viewerCell = null;

function isPhotoCell(cell) {
    return !!(cell && cell.classList && cell.classList.contains("photo-cell"));
}

function photoColumnIndex() {
    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    return headers.findIndex(h => PHOTO_WORDS.some(w => h.toLowerCase().includes(w)));
}

function makePhotoCell(cell) {
    cell.setAttribute("contenteditable", "false");
    cell.classList.add("photo-cell");
    return cell;
}

/* adds a "ছবি" column at the left the first time a photo is used */
function ensurePhotoColumn() {
    let col = photoColumnIndex();
    if (col >= 0) return col;

    const page = getCurrentPage();
    const header = document.createElement("th");
    header.setAttribute("contenteditable", "true");
    header.textContent = t("photoColumn");
    styleCell(header, page);
    header.style.width = header.style.minWidth = "90px";
    const headRow = table.querySelector("thead tr");
    headRow.insertBefore(header, headRow.cells[0]);

    table.querySelectorAll("tbody tr").forEach(row => {
        const cell = makePhotoCell(document.createElement("td"));
        styleCell(cell, page);
        cell.style.width = cell.style.minWidth = "90px";
        row.insertBefore(cell, row.cells[0]);
    });
    return 0;
}

function startPhoto(mode, row) {
    if (mode === "row") {
        row = row || selectedBodyRow();
        if (!row) { showToast(t("tapRowFirst"), true); return; }
    }
    photoTarget = { mode, row: row || null };
    document.getElementById("photoInput").click();
}

function loadImage(file) {
    return new Promise((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const img = new Image();
        img.onload = () => { resolve(img); setTimeout(() => URL.revokeObjectURL(url), 1000); };
        img.onerror = reject;
        img.src = url;
    });
}

function drawScaled(img, maxSide) {
    const scale = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(img.naturalWidth * scale));
    canvas.height = Math.max(1, Math.round(img.naturalHeight * scale));
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return canvas;
}

async function photoPicked(event) {
    const file = event.target.files && event.target.files[0];
    event.target.value = "";
    if (!file) return;

    try {
        const img = await loadImage(file);
        photoData.thumb = drawScaled(img, 180).toDataURL("image/jpeg", 0.72);
        photoData.big = drawScaled(img, 1400);
    } catch (error) {
        showToast(t("photoBad"), true);
        return;
    }

    // a photo for an existing row only replaces the picture
    if (photoTarget.mode === "row" && photoTarget.row) {
        putPhotoInRow(photoTarget.row, photoData.thumb);
        showToast(t("photoAdded"));
        return;
    }

    document.getElementById("photoPreview").src = photoData.thumb;
    document.getElementById("photoNameInput").value = "";
    document.getElementById("photoPriceInput").value = "";
    document.getElementById("ocrChoices").innerHTML = "";
    document.getElementById("photoBox").classList.add("show");
    readTextFromPhoto(photoData.big);
}

function closePhoto() {
    document.getElementById("photoBox").classList.remove("show");
    ocrRun++;
}

function putPhotoInRow(row, dataUrl) {
    pushUndo();
    const col = ensurePhotoColumn();
    const cell = row.cells[col];
    makePhotoCell(cell);
    cell.querySelectorAll("img").forEach(i => i.remove());
    const img = document.createElement("img");
    img.className = "thumb";
    img.src = dataUrl;
    img.alt = "";
    cell.insertBefore(img, cell.firstChild);
    afterChange();
    checkStorageRoom();
}

function savePhoto() {
    const name = document.getElementById("photoNameInput").value.trim();
    const price = document.getElementById("photoPriceInput").value.trim();
    const page = getCurrentPage();

    pushUndo();
    const photoCol = ensurePhotoColumn();

    // use the first empty row, otherwise add one at the end
    const tbody = table.querySelector("tbody");
    let row = Array.from(tbody.rows).find(r =>
        Array.from(r.cells).every(c => !cellText(c) && !c.querySelector("img")));
    if (!row) { row = makeRow(page); tbody.appendChild(row); }

    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    const nameCol = guessColumn(headers, NAME_WORDS, photoCol === 0 ? 1 : 0, photoCol);
    const priceCol = guessColumn(headers, PRICE_WORDS, -1, photoCol);

    const cell = makePhotoCell(row.cells[photoCol]);
    const img = document.createElement("img");
    img.className = "thumb";
    img.src = photoData.thumb;
    img.alt = "";
    cell.insertBefore(img, cell.firstChild);

    if (name && row.cells[nameCol]) row.cells[nameCol].textContent = name;
    if (price && priceCol >= 0 && row.cells[priceCol]) row.cells[priceCol].textContent = price;

    afterChange();
    closePhoto();
    checkStorageRoom();
    focusCell(row.cells[nameCol] || row.cells[0]);
    showToast(t("photoAdded"));
}

/* ---------- reading the name printed on the package ---------- */

let ocrRun = 0;
let ocrWorkerPromise = null;

function loadScript(src) {
    return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = resolve;
        s.onerror = reject;
        document.head.appendChild(s);
    });
}

function getOcrWorker(onProgress) {
    if (!ocrWorkerPromise) {
        ocrWorkerPromise = (async () => {
            if (typeof Tesseract === "undefined") {
                await loadScript("https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js");
            }
            return Tesseract.createWorker(["eng", "ben"], 1, {
                logger: m => { if (ocrProgress) ocrProgress(m); }
            });
        })();
        ocrWorkerPromise.catch(() => { ocrWorkerPromise = null; });
    }
    ocrProgress = onProgress;
    return ocrWorkerPromise;
}

let ocrProgress = null;

async function readTextFromPhoto(canvas) {
    const run = ++ocrRun;
    const status = document.getElementById("ocrStatus");
    const choices = document.getElementById("ocrChoices");
    status.className = "ocr-status busy";
    status.textContent = t("ocrLoading");

    try {
        const worker = await getOcrWorker(m => {
            if (run !== ocrRun) return;
            if (m.status === "recognizing text") status.textContent = `${t("ocrReading")} ${localDigits(Math.round((m.progress || 0) * 100))}%`;
            else status.textContent = t("ocrLoading");
        });
        const { data } = await worker.recognize(canvas);
        if (run !== ocrRun) return;

        const lines = (data.lines && data.lines.length ? data.lines.map(l => l.text) : String(data.text || "").split("\n"))
            .map(s => s.replace(/[|_~^`]/g, " ").replace(/\s+/g, " ").trim())
            .filter(s => s.length >= 2 && /[A-Za-z\u0980-\u09FF]{2,}/.test(s));

        const priceMatch = String(data.text || "").match(/(?:৳|tk\.?|mrp|টাকা|price|দাম)\s*[:.]?\s*([0-9০-৯]+(?:[.,][0-9০-৯]+)?)/i);
        if (priceMatch && !document.getElementById("photoPriceInput").value) {
            document.getElementById("photoPriceInput").value = toEnglishDigits(priceMatch[1]).replace(",", ".");
        }

        if (!lines.length) {
            status.className = "ocr-status";
            status.textContent = t("ocrNothing");
            return;
        }

        // longest clear line is usually the product name
        const best = lines.slice().sort((a, b) => b.length - a.length)[0];
        const nameInput = document.getElementById("photoNameInput");
        if (!nameInput.value) nameInput.value = best;

        status.className = "ocr-status ok";
        status.textContent = t("ocrDone");
        choices.innerHTML = "";
        lines.slice(0, 8).forEach(line => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "chip";
            b.textContent = line;
            b.onclick = () => { nameInput.value = line; };
            choices.appendChild(b);
        });
    } catch (error) {
        if (run !== ocrRun) return;
        status.className = "ocr-status";
        status.textContent = t("ocrFailed");
    }
}

/* ---------- big view of a photo ---------- */

function openViewer(cell) {
    const img = cell.querySelector("img");
    if (!img) return;
    viewerCell = cell;
    document.getElementById("viewerImg").src = img.src;
    document.getElementById("viewerBox").classList.add("show");
}

function closeViewer() {
    document.getElementById("viewerBox").classList.remove("show");
    viewerCell = null;
}

function removePhoto() {
    if (!viewerCell) return;
    pushUndo();
    viewerCell.querySelectorAll("img").forEach(i => i.remove());
    closeViewer();
    afterChange();
}

function replacePhoto() {
    if (!viewerCell) return;
    const row = viewerCell.closest("tr");
    closeViewer();
    startPhoto("row", row);
}

table.addEventListener("click", event => {
    const cell = event.target.closest("td");
    if (!cell || !isPhotoCell(cell) || cell.closest("tfoot")) return;
    if (event.target.classList.contains("row-resizer")) return;
    if (cell.querySelector("img")) openViewer(cell);
    else startPhoto("row", cell.closest("tr"));
});

function checkStorageRoom() {
    try {
        const size = (store.getItem(STORAGE_PAGES) || "").length;
        if (size > 3800000) showToast(t("storageAlmostFull"), true);
    } catch (e) { /* not important */ }
}


/* =========================================================
   SHOP: price labels, offer poster, price list picture
========================================================= */

const LABEL_SIZES = {
    small: { perPage: 24 },
    medium: { perPage: 15 },
    large: { perPage: 8 }
};

const NAME_WORDS = ["নাম", "পণ্য", "জিনিস", "মাল", "আইটেম", "name", "item", "product"];
const PRICE_WORDS = ["দাম", "মূল্য", "মুল্য", "দর", "টাকা", "price", "rate", "taka", "tk"];
const OLD_PRICE_WORDS = ["আগের দাম", "পুরাতন দাম", "পুরনো দাম", "আসল দাম", "mrp", "old price", "regular", "was"];
const EXTRA_WORDS = ["একক", "প্রতি", "unit", "per"];

let shopMode = "labels";
let labelSettings = { size: "medium", taka: true, copies: 1, shop: "", photo: false, heading: "", footer: "", offerOnly: false, theme: "green" };
try { Object.assign(labelSettings, JSON.parse(store.getItem(STORAGE_LABELS) || "{}")); } catch (e) { /* defaults */ }

function saveLabelSettings() {
    quietSet(STORAGE_LABELS, JSON.stringify(labelSettings));
}

function guessColumn(headers, words, fallback, skip) {
    const i = headers.findIndex((h, idx) => idx !== skip && words.some(w => h.toLowerCase().includes(w)));
    return i >= 0 ? i : fallback;
}

/* ---------- colours for labels, poster and picture ---------- */

const THEMES = {
    green:  { main: "#1e6b45", accent: "#ffd23f", soft: "#e6f2eb" },
    red:    { main: "#c0261b", accent: "#ffd23f", soft: "#fdecea" },
    blue:   { main: "#1d4ed8", accent: "#fbbf24", soft: "#e0ebff" },
    orange: { main: "#c2410c", accent: "#fde047", soft: "#ffedd5" },
    purple: { main: "#7e22ce", accent: "#f9a8d4", soft: "#f3e8ff" },
    pink:   { main: "#be185d", accent: "#fde68a", soft: "#fce7f3" },
    black:  { main: "#111827", accent: "#facc15", soft: "#f3f4f6" }
};

function currentTheme() {
    return THEMES[labelSettings.theme] || THEMES.green;
}

function themeStyle() {
    const th = currentTheme();
    return `--tm:${th.main};--ta:${th.accent};--ts:${th.soft}`;
}

function renderThemeChoice() {
    const box = document.getElementById("themeChoice");
    box.innerHTML = "";
    Object.keys(THEMES).forEach(key => {
        const th = THEMES[key];
        const b = document.createElement("button");
        b.type = "button";
        b.className = "theme-btn" + ((labelSettings.theme || "green") === key ? " active" : "");
        b.style.setProperty("--tm", th.main);
        b.style.setProperty("--ta", th.accent);
        b.innerHTML = `<span class="tb-dot"></span><span>${escapeHTML(t("theme_" + key))}</span>`;
        b.onclick = () => setTheme(key);
        box.appendChild(b);
    });
}

function setTheme(key) {
    labelSettings.theme = THEMES[key] ? key : "green";
    saveLabelSettings();
    renderThemeChoice();
    renderShopPreview();
}


/* ---------- items typed right in the dialog ----------
   Each line here is a row of the page's table: what is typed goes
   straight into the table, so there is only one list to keep. */

const KIND_SELECT = { name: "labelNameCol", price: "labelPriceCol", old: "labelOldCol", extra: "labelExtraCol" };
const KINDS = ["name", "price", "old", "extra"];
let shopExcluded = new WeakSet();
let shopFreshRows = new WeakSet();
let ieSnapshot = null;

function kindCol(kind) {
    const v = parseInt(document.getElementById(KIND_SELECT[kind]).value);
    return isNaN(v) ? -1 : v;
}

function refreshColumnSelects(overrides) {
    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    const values = {};
    KINDS.forEach(k => { values[k] = overrides && overrides[k] !== undefined ? overrides[k] : kindCol(k); });
    fillColumnSelect("labelNameCol", headers, values.name, false);
    fillColumnSelect("labelPriceCol", headers, values.price, true);
    fillColumnSelect("labelOldCol", headers, values.old, true);
    fillColumnSelect("labelExtraCol", headers, values.extra, true);
    rememberColumns();
}

function rememberColumns() {
    const page = getCurrentPage();
    if (!page) return;
    page.labelColumns = { name: kindCol("name"), price: kindCol("price"), old: kindCol("old"), extra: kindCol("extra") };
    savePages();
}

function columnsChanged() {
    rememberColumns();
    renderItemEditor();
    renderShopPreview();
}

/* adds a column at the end of the table, e.g. "আগের দাম", the first time it is needed */
function appendKindColumn(kind) {
    const page = getCurrentPage();
    const names = { name: t("ieName"), price: t("iePrice"), old: t("oldPriceHeader"), extra: t("extraHeader") };
    const header = document.createElement("th");
    header.setAttribute("contenteditable", "true");
    header.textContent = names[kind];
    styleCell(header, page);
    table.querySelector("thead tr").appendChild(header);
    table.querySelectorAll("tbody tr").forEach(row => {
        const cell = document.createElement("td");
        cell.setAttribute("contenteditable", "true");
        styleCell(cell, page);
        row.appendChild(cell);
    });
    const index = table.querySelectorAll("thead th").length - 1;
    setupResizeHandles();
    refreshColumnSelects({ [kind]: index });
    return index;
}

function rowHasItem(row) {
    return KINDS.some(k => { const c = kindCol(k); return c >= 0 && cellText(row.cells[c]); });
}

function renderItemEditor() {
    const box = document.getElementById("itemRows");
    box.innerHTML = "";
    const rows = Array.from(table.querySelectorAll("tbody tr")).filter(r => rowHasItem(r) || shopFreshRows.has(r));
    rows.forEach(row => box.appendChild(makeEditorRow(row)));
    if (!rows.length) addShopItem(true);
}

function makeEditorRow(row) {
    const line = document.createElement("div");
    line.className = "ie-row";

    const check = document.createElement("input");
    check.type = "checkbox";
    check.checked = !shopExcluded.has(row);
    check.title = t("ieInclude");
    check.onchange = () => {
        if (check.checked) shopExcluded.delete(row); else shopExcluded.add(row);
        line.classList.toggle("off", !check.checked);
        renderShopPreview();
    };
    line.appendChild(check);
    line.classList.toggle("off", !check.checked);

    KINDS.forEach(kind => {
        const input = document.createElement("input");
        input.type = "text";
        input.className = "ie-" + kind + (kind === "extra" ? " mode-labels" : "");
        if (kind === "price" || kind === "old") input.inputMode = "decimal";
        const col = kindCol(kind);
        input.value = col >= 0 ? cellText(row.cells[col]) : "";
        input.placeholder = t("iePh_" + kind);
        input.addEventListener("focus", () => { ieSnapshot = snapshot(); });
        input.addEventListener("input", () => editorTyped(row, kind, input.value));
        line.appendChild(input);
    });
    return line;
}

function editorTyped(row, kind, value) {
    if (ieSnapshot) { pushUndo(ieSnapshot); ieSnapshot = null; }
    let col = kindCol(kind);
    if (col < 0) {
        if (!value.trim()) return;
        col = appendKindColumn(kind);
    }
    const cell = row.cells[col];
    if (!cell || isPhotoCell(cell)) return;
    const handles = Array.from(cell.querySelectorAll(".row-resizer, .column-resizer"));
    cell.textContent = value;
    handles.forEach(h => cell.appendChild(h));
    refreshTotals();
    saveCurrentPage(true);
    updateStatusBar();
    renderShopPreview();
}

function addShopItem(quiet) {
    const page = getCurrentPage();
    const tbody = table.querySelector("tbody");
    let row = Array.from(tbody.rows).find(r => !rowHasItem(r) && !shopFreshRows.has(r) &&
        !Array.from(r.cells).some(c => cellText(c) || c.querySelector("img")));
    if (!row) {
        pushUndo();
        row = makeRow(page);
        tbody.appendChild(row);
        setupResizeHandles();
        saveCurrentPage(true);
    }
    shopFreshRows.add(row);
    const line = makeEditorRow(row);
    document.getElementById("itemRows").appendChild(line);
    if (!quiet) {
        const first = line.querySelector(".ie-name");
        if (first) first.focus();
    }
}


/* ---------- the dialog itself ---------- */

function openShop(mode) {
    saveCurrentPage(true);
    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    const rows = Array.from(table.querySelectorAll("tbody tr"));
    const photoCol = photoColumnIndex();

    const oldCol = guessColumn(headers, OLD_PRICE_WORDS, -1, photoCol);
    const numberCol = headers.findIndex((_, col) => col !== photoCol && col !== oldCol &&
        rows.some(r => parseNumber(cellText(r.cells[col])) !== null));
    const nameCol = guessColumn(headers, NAME_WORDS, photoCol === 0 ? Math.min(1, headers.length - 1) : 0, photoCol);
    let priceCol = headers.findIndex((h, i) => i !== photoCol && i !== oldCol && PRICE_WORDS.some(w => h.toLowerCase().includes(w)));
    if (priceCol < 0) priceCol = numberCol;
    if (priceCol === nameCol) priceCol = -1;
    const extraCol = guessColumn(headers, EXTRA_WORDS, -1, photoCol);

    const page = getCurrentPage();
    const saved = (page && page.labelColumns) || {};
    const pick = (key, value) => (saved[key] !== undefined && saved[key] < headers.length ? saved[key] : value);

    shopExcluded = new WeakSet();
    shopFreshRows = new WeakSet();
    refreshColumnSelects({ name: pick("name", nameCol), price: pick("price", priceCol), old: pick("old", oldCol), extra: pick("extra", extraCol) });

    document.getElementById("labelShop").value = labelSettings.shop || "";
    document.getElementById("posterHeading").value = labelSettings.heading || "";
    document.getElementById("posterFooter").value = labelSettings.footer || "";
    document.getElementById("labelTaka").checked = labelSettings.taka !== false;
    document.getElementById("labelPhoto").checked = !!labelSettings.photo;
    document.getElementById("offerOnly").checked = !!labelSettings.offerOnly;
    document.getElementById("labelCopies").value = String(labelSettings.copies || 1);

    document.getElementById("shopOverlay").classList.add("show");
    document.getElementById("shopSheet").classList.add("show");
    document.body.classList.add("sheet-open");
    renderThemeChoice();
    renderItemEditor();
    setLabelSize(labelSettings.size || "medium", true);
    setShopMode(mode || shopMode);
}

/* kept so older buttons/links still work */
function openLabels() { openShop("labels"); }
function closeLabels() { closeShop(); }

function closeShop() {
    document.getElementById("shopOverlay").classList.remove("show");
    document.getElementById("shopSheet").classList.remove("show");
    document.body.classList.remove("sheet-open");
    afterChange();
}

function setShopMode(mode) {
    shopMode = ["labels", "poster", "share"].includes(mode) ? mode : "labels";
    const sheet = document.getElementById("shopSheet");
    sheet.dataset.mode = shopMode;
    document.querySelectorAll(".shop-modes button").forEach(b => b.classList.toggle("active", b.dataset.mode === shopMode));

    const titles = { labels: "shopLabelsTitle", poster: "shopPosterTitle", share: "shopShareTitle" };
    const actions = { labels: "printLabels", poster: "printPoster", share: "shareImage" };
    document.getElementById("shopTitle").textContent = t(titles[shopMode]);
    document.getElementById("shopAction").textContent = t(actions[shopMode]);
    document.getElementById("posterHeading").placeholder = shopMode === "poster" ? t("posterDefault") : t("shareDefault");
    renderShopPreview();
}

function fillColumnSelect(id, headers, selected, allowNone) {
    const select = document.getElementById(id);
    select.innerHTML = "";
    if (allowNone) select.add(new Option(t("noneOption"), "-1"));
    headers.forEach((h, i) => select.add(new Option(h || `${t("columnWord")} ${columnLetter(i)}`, String(i))));
    let value = String(selected >= headers.length ? -1 : selected);
    if (!allowNone && value === "-1") value = "0";
    select.value = value;
}

function setLabelSize(size, quiet) {
    labelSettings.size = LABEL_SIZES[size] ? size : "medium";
    document.querySelectorAll(".size-choice button").forEach(b => b.classList.toggle("active", b.dataset.size === labelSettings.size));
    if (!quiet) renderShopPreview();
}

function withTaka(price) {
    if (!price) return "";
    return (labelSettings.taka && !/৳|টাকা|tk|taka/i.test(price)) ? "৳ " + price : price;
}

/* reads the current page into a list of items for labels / poster / picture */
function collectItems() {
    const nameCol = parseInt(document.getElementById("labelNameCol").value);
    const priceCol = parseInt(document.getElementById("labelPriceCol").value);
    const oldCol = parseInt(document.getElementById("labelOldCol").value);
    const extraCol = parseInt(document.getElementById("labelExtraCol").value);

    labelSettings.shop = document.getElementById("labelShop").value.trim();
    labelSettings.heading = document.getElementById("posterHeading").value.trim();
    labelSettings.footer = document.getElementById("posterFooter").value.trim();
    labelSettings.taka = document.getElementById("labelTaka").checked;
    labelSettings.photo = document.getElementById("labelPhoto").checked;
    labelSettings.offerOnly = document.getElementById("offerOnly").checked;
    labelSettings.copies = parseInt(document.getElementById("labelCopies").value) || 1;
    saveLabelSettings();

    const photoCol = photoColumnIndex();
    const items = [];
    table.querySelectorAll("tbody tr").forEach(row => {
        if (shopExcluded.has(row)) return;
        const name = cellText(row.cells[nameCol]);
        if (!name) return;
        const priceText = priceCol >= 0 ? cellText(row.cells[priceCol]) : "";
        const oldText = oldCol >= 0 ? cellText(row.cells[oldCol]) : "";
        const price = parseNumber(priceText), old = parseNumber(oldText);
        const offer = price !== null && old !== null && old > price;
        const img = photoCol >= 0 && row.cells[photoCol] ? row.cells[photoCol].querySelector("img") : null;
        items.push({
            name,
            price: withTaka(priceText),
            old: offer ? withTaka(oldText) : "",
            off: offer ? Math.round((old - price) / old * 100) : 0,
            extra: extraCol >= 0 ? cellText(row.cells[extraCol]) : "",
            photo: img ? img.src : ""
        });
    });
    return items;
}

function labelHTML(item) {
    const shop = labelSettings.shop ? `<div class="lb-shop">${escapeHTML(labelSettings.shop)}</div>` : "";
    const photo = labelSettings.photo && item.photo ? `<img class="lb-photo" src="${escapeHTML(item.photo)}" alt="">` : "";
    const badge = item.off ? `<div class="lb-badge">${escapeHTML(t("offBadge")(localDigits(item.off)))}</div>` : "";
    const old = item.old ? `<div class="lb-old">${escapeHTML(item.old)}</div>` : "";
    const price = item.price ? `<div class="lb-price">${escapeHTML(item.price)}</div>` : "";
    const extra = item.extra ? `<div class="lb-extra">${escapeHTML(item.extra)}</div>` : "";
    return `<div class="lb${item.off ? " offer" : ""}">${badge}${shop}${photo}<div class="lb-name">${escapeHTML(item.name)}</div>${old}${price}${extra}</div>`;
}

function posterHTML(items) {
    const heading = labelSettings.heading || t("posterDefault");
    const shop = labelSettings.shop ? `<div class="ps-shop">${escapeHTML(labelSettings.shop)}</div>` : "";
    const footer = labelSettings.footer ? `<div class="ps-footer">${escapeHTML(labelSettings.footer)}</div>` : "";
    const rows = items.slice(0, 14).map(item => {
        const photo = labelSettings.photo && item.photo ? `<img src="${escapeHTML(item.photo)}" alt="">` : "";
        const badge = item.off ? `<span class="ps-badge">${escapeHTML(t("offBadge")(localDigits(item.off)))}</span>` : "";
        const old = item.old ? `<s>${escapeHTML(item.old)}</s>` : "";
        return `<div class="ps-row">${photo}<span class="ps-name">${escapeHTML(item.name)} ${badge}</span><span class="ps-price">${old}<b>${escapeHTML(item.price)}</b></span></div>`;
    }).join("");
    return `<div class="poster">${shop}<div class="ps-heading">${escapeHTML(heading)}</div><div class="ps-date">${escapeHTML(longToday())}</div><div class="ps-list">${rows}</div>${footer}</div>`;
}

function shopItems() {
    let items = collectItems();
    if (shopMode !== "labels" && labelSettings.offerOnly) items = items.filter(i => i.off);
    return items;
}

let shareDrawTimer = null;

function renderShopPreview() {
    const items = shopItems();
    const preview = document.getElementById("shopPreview");
    const count = document.getElementById("labelCount");
    preview.setAttribute("style", themeStyle());

    if (!items.length) {
        count.textContent = labelSettings.offerOnly && shopMode !== "labels" ? t("noOffers") : t("labelEmpty");
        preview.innerHTML = "";
        preview.className = "shop-preview";
        return;
    }

    if (shopMode === "labels") {
        const all = [];
        items.forEach(i => { for (let k = 0; k < labelSettings.copies; k++) all.push(i); });
        const perPage = LABEL_SIZES[labelSettings.size].perPage;
        count.textContent = t("labelCount")(localDigits(all.length), localDigits(Math.ceil(all.length / perPage)));
        preview.className = `shop-preview labels-preview labels-${labelSettings.size}`;
        preview.innerHTML = all.slice(0, 12).map(labelHTML).join("") +
            (all.length > 12 ? `<div class="lb-more">${escapeHTML(t("labelMore")(localDigits(all.length - 12)))}</div>` : "");
    } else if (shopMode === "poster") {
        count.textContent = items.length > 14 ? t("posterTooMany")(localDigits(items.length)) : t("posterCount")(localDigits(items.length));
        preview.className = "shop-preview poster-preview";
        preview.innerHTML = posterHTML(items);
    } else {
        count.textContent = t("shareCount")(localDigits(items.length));
        preview.className = "shop-preview share-preview";
        clearTimeout(shareDrawTimer);
        shareDrawTimer = setTimeout(() => {
            drawPriceListImage(items).then(canvas => {
                canvas.className = "share-canvas";
                preview.innerHTML = "";
                preview.appendChild(canvas);
            });
        }, 200);
    }
}

function shopAction() {
    if (shopMode === "labels") printLabels();
    else if (shopMode === "poster") printPoster();
    else sharePriceList();
}

function printWithArea(html, className) {
    const area = document.getElementById("printArea");
    area.className = `print-area ${className}`;
    area.setAttribute("style", themeStyle());
    area.innerHTML = html;
    document.body.classList.add("printing-special");
    const cleanup = () => {
        document.body.classList.remove("printing-special");
        window.removeEventListener("afterprint", cleanup);
    };
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1500);
}

function printLabels() {
    const items = collectItems();
    if (!items.length) { showToast(t("labelEmpty"), true); return; }
    const all = [];
    items.forEach(i => { for (let k = 0; k < labelSettings.copies; k++) all.push(i); });
    printWithArea(all.map(labelHTML).join(""), `labels-print labels-${labelSettings.size}`);
}

function printPoster() {
    const items = shopItems();
    if (!items.length) { showToast(t("labelEmpty"), true); return; }
    printWithArea(posterHTML(items), "poster-print");
}

/* ---------- price list picture for WhatsApp / Facebook ---------- */

function loadImg(src) {
    return new Promise(resolve => {
        if (!src) { resolve(null); return; }
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

function fitText(ctx, text, maxWidth) {
    if (ctx.measureText(text).width <= maxWidth) return text;
    let s = text;
    while (s.length > 1 && ctx.measureText(s + "…").width > maxWidth) s = s.slice(0, -1);
    return s + "…";
}

async function drawPriceListImage(items) {
    const W = 1080, pad = 60, rowH = labelSettings.photo ? 120 : 92;
    const list = items.slice(0, 40);
    const headH = 300, footH = labelSettings.footer ? 150 : 90;
    const H = headH + list.length * rowH + footH;
    const font = '"Hind Siliguri", "Noto Sans Bengali", sans-serif';
    const th = currentTheme();

    const canvas = document.createElement("canvas");
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    if (!ctx) return canvas;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, W, H);

    // header band
    ctx.fillStyle = th.main;
    ctx.fillRect(0, 0, W, headH - 40);
    ctx.fillStyle = th.accent;
    ctx.fillRect(0, headH - 40, W, 10);

    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = `600 40px ${font}`;
    if (labelSettings.shop) ctx.fillText(fitText(ctx, labelSettings.shop, W - 2 * pad), W / 2, 80);
    ctx.font = `700 72px ${font}`;
    ctx.fillText(fitText(ctx, labelSettings.heading || t("shareDefault"), W - 2 * pad), W / 2, labelSettings.shop ? 165 : 140);
    ctx.font = `400 32px ${font}`;
    ctx.fillText(longToday(), W / 2, labelSettings.shop ? 218 : 200);

    // rows
    const images = await Promise.all(list.map(i => loadImg(labelSettings.photo ? i.photo : "")));
    let y = headH;
    list.forEach((item, i) => {
        if (i % 2 === 1) { ctx.fillStyle = th.soft; ctx.fillRect(0, y, W, rowH); }
        let x = pad;
        const img = images[i];
        if (img) {
            const s = rowH - 20;
            ctx.save();
            ctx.beginPath();
            ctx.rect(x, y + 10, s, s);
            ctx.clip();
            const r = Math.max(s / img.width, s / img.height);
            ctx.drawImage(img, x + (s - img.width * r) / 2, y + 10 + (s - img.height * r) / 2, img.width * r, img.height * r);
            ctx.restore();
            x += s + 24;
        }

        const mid = y + rowH / 2 + 14;
        ctx.textAlign = "right";
        ctx.fillStyle = item.off ? th.main : "#111827";
        ctx.font = `700 44px ${font}`;
        const price = item.price || "";
        ctx.fillText(price, W - pad, mid);
        let priceLeft = W - pad - ctx.measureText(price).width - 20;

        if (item.old) {
            ctx.font = `400 32px ${font}`;
            ctx.fillStyle = "#6b7280";
            const ow = ctx.measureText(item.old).width;
            ctx.fillText(item.old, priceLeft, mid);
            ctx.fillRect(priceLeft - ow, mid - 11, ow, 3);
            priceLeft -= ow + 20;
        }

        ctx.textAlign = "left";
        ctx.fillStyle = "#111827";
        ctx.font = `500 40px ${font}`;
        let name = item.name;
        let badgeW = 0;
        if (item.off) {
            const badge = t("offBadge")(localDigits(item.off));
            ctx.font = `700 26px ${font}`;
            badgeW = ctx.measureText(badge).width + 24;
            ctx.font = `500 40px ${font}`;
        }
        name = fitText(ctx, name, priceLeft - x - badgeW - 20);
        ctx.fillText(name, x, mid);

        if (item.off) {
            const nx = x + ctx.measureText(name).width + 14;
            const badge = t("offBadge")(localDigits(item.off));
            ctx.fillStyle = th.accent;
            ctx.fillRect(nx, mid - 34, badgeW, 40);
            ctx.fillStyle = "#111827";
            ctx.font = `700 26px ${font}`;
            ctx.fillText(badge, nx + 12, mid - 5);
        }

        ctx.fillStyle = "#e5e7eb";
        ctx.fillRect(pad, y + rowH - 2, W - 2 * pad, 2);
        y += rowH;
    });

    // footer
    ctx.fillStyle = th.main;
    ctx.fillRect(0, H - footH + 20, W, footH - 20);
    ctx.fillStyle = "#ffffff";
    ctx.textAlign = "center";
    ctx.font = `500 34px ${font}`;
    if (labelSettings.footer) ctx.fillText(fitText(ctx, labelSettings.footer, W - 2 * pad), W / 2, H - footH + 80);
    ctx.font = `400 24px ${font}`;
    ctx.globalAlpha = 0.8;
    ctx.fillText(t("appName"), W / 2, H - 24);
    ctx.globalAlpha = 1;

    return canvas;
}

async function sharePriceList() {
    const items = shopItems();
    if (!items.length) { showToast(t("labelEmpty"), true); return; }

    const canvas = await drawPriceListImage(items);
    const name = `${fileSafeName(labelSettings.shop || pageTitle.value || "price-list")}_${isoToday()}.png`;

    canvas.toBlob(async blob => {
        if (!blob) { showToast(t("shareFailed"), true); return; }
        const file = new File([blob], name, { type: "image/png" });

        try {
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({ files: [file], title: labelSettings.heading || t("shareDefault") });
                return;
            }
        } catch (error) {
            if (error && error.name === "AbortError") return;
        }

        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 3000);
        showToast(t("shareSaved"), true);
    }, "image/png");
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

function inAppBrowser() {
    return /FBAN|FBAV|FB_IAB|Instagram|Messenger|Line\/|; wv\)/i.test(navigator.userAgent || "");
}

function printTable() {
    saveCurrentPage(true);
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    document.body.classList.remove("printing-special");
    document.body.dataset.printDate = `${t("printedOn")}: ${todayString()}`;
    if (typeof window.print !== "function" || inAppBrowser()) {
        showToast(t("printInApp"), true);
        return;
    }
    try {
        window.print();
    } catch (error) {
        showToast(t("printInApp"), true);
    }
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
    const allowed = new Set(["THEAD", "TBODY", "TR", "TH", "TD", "BR", "B", "STRONG", "I", "U", "DIV", "SPAN", "FONT", "IMG"]);

    tbl.querySelectorAll("*").forEach(el => {
        if (!allowed.has(el.tagName)) { el.remove(); return; }
        if (el.tagName === "IMG" && !/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(el.getAttribute("src") || "")) { el.remove(); return; }
        Array.from(el.attributes).forEach(attr => {
            const name = attr.name.toLowerCase();
            const keep = name === "style" || name === "contenteditable" || name === "data-fs" ||
                (name === "src" && el.tagName === "IMG") ||
                (name === "class" && /^(photo-cell|thumb)$/.test(attr.value));
            if (!keep || (name !== "src" && /url\s*\(|expression|javascript:/i.test(attr.value))) el.removeAttribute(attr.name);
        });
    });
    tbl.querySelectorAll("tfoot").forEach(el => el.remove());
    tbl.querySelectorAll("th, td").forEach(cell => {
        cell.setAttribute("contenteditable", cell.classList.contains("photo-cell") ? "false" : "true");
    });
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
    ["খরচ", "Expenses"], ["পণ্য", "Product"], ["ছবি", "Photo"], ["আগের দাম", "Old price"], ["একক", "Unit"]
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

    updateEntryBar();
    refreshTotals();
    if (pages.length) renderPages();
    if (searchInput.value.trim()) runSearch();
    if (document.getElementById("shopSheet").classList.contains("show")) openShop(shopMode);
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

function announceUpdate() {
    const seen = store.getItem(STORAGE_VERSION);
    const hadNotes = !!store.getItem(STORAGE_PAGES);
    quietSet(STORAGE_VERSION, APP_VERSION);
    if (seen !== APP_VERSION && hadNotes) {
        setTimeout(() => showToast(t("updateNews"), true), 900);
        setTimeout(() => showToast(t("updateNews"), true), 4500);
    }
}

function startApp() {
    announceUpdate();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(updateScrollPadding);
    showTab(store.getItem(STORAGE_TAB) || "home");
    applyLanguage();
    loadPages();
    translateDefaultNames();

    if (store.getItem(STORAGE_RESIZE) === "true") {
        resizeCheckbox.checked = true;
        document.body.classList.add("resize-mode");
    }
}

startApp();
