/* =========================================================
   রশিদ নোটস — Rashid Notes
   Data is kept in this browser's localStorage, in the same
   format as earlier versions ("rashidNotesPages"), so old
   pages keep working.
========================================================= */

const table = document.getElementById("notesTable");
const pagesList = document.getElementById("pagesList");
const pageTitle = document.getElementById("pageTitle");
const resizeCheckbox = document.getElementById("resizeMode");
const columnWidthSelect = document.getElementById("columnWidthSelect");
const rowHeightSelect = document.getElementById("rowHeightSelect");
const fontSizeLabel = document.getElementById("fontSizeLabel");
const searchInput = document.getElementById("searchInput");
const searchResults = document.getElementById("searchResults");
const balanceBox = document.getElementById("balanceBox");
const toastEl = document.getElementById("toast");

const STORAGE_PAGES = "rashidNotesPages";
const STORAGE_CURRENT = "rashidCurrentPage";
const STORAGE_OLD_TABLE = "rashidNotesTable";
const STORAGE_RESIZE = "rashidResizeMode";
const STORAGE_LANG = "rashidLang";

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
            if (real) { try { return real.getItem(key); } catch (e) { /* fall through */ } }
            return key in memory ? memory[key] : null;
        },
        setItem(key, value) {
            value = String(value);
            if (real) { real.setItem(key, value); return; } // may throw when full
            memory[key] = value;
        }
    };
})();

const NEW_PAGE_DEFAULTS = { fontSize: 20, columnWidth: 150, rowHeight: 56 };

let pages = [];
let currentPageId = null;
let selectedCell = null;
let lang = store.getItem(STORAGE_LANG) === "en" ? "en" : "bn";


/* =========================================================
   TEXT (Bangla / English)
========================================================= */

const TEXT = {
    bn: {
        appName: "রশিদ নোটস",
        myPages: "📚 আমার পাতাগুলো",
        newPage: "নতুন পাতা",
        searchPlaceholder: "🔍 খুঁজুন (নাম, জিনিস, টাকা...)",
        pageName: "পাতার নাম",
        addRow: "নতুন লাইন",
        insertDate: "আজকের তারিখ",
        print: "প্রিন্ট",
        more: "আরও",
        hint: "যে ঘরে লিখতে চান সেখানে টাচ করুন। টাকার কলামের মোট নিচে নিজে থেকেই হিসাব হবে।",
        autoSave: "💾 সব লেখা নিজে থেকেই এই ফোনে সেভ হয়।",
        newPageTitle: "কোন ধরনের পাতা?",
        tplSale: "বিক্রির হিসাব",
        tplSaleDesc: "তারিখ, জিনিস, পরিমাণ, দর, মোট",
        tplDue: "বাকির খাতা",
        tplDueDesc: "তারিখ, নাম, মোবাইল, বাকি, জমা",
        tplExpense: "খরচের হিসাব",
        tplExpenseDesc: "তারিখ, খরচের বিবরণ, টাকা",
        tplBlank: "খালি পাতা",
        tplBlankDesc: "নিজের মতো কলাম বানান",
        moreTitle: "আরও অপশন",
        grpTable: "লাইন ও কলাম",
        addColumn: "➕ কলাম যোগ",
        deleteRow: "🗑️ লাইন মুছুন",
        deleteColumn: "🗑️ কলাম মুছুন",
        deleteHelp: "যে লাইন বা কলাম মুছতে চান, আগে তার কোনো ঘরে টাচ করুন। না করলে একদম শেষেরটা মুছবে।",
        grpText: "লেখার আকার",
        textHelp: "A− / A+ পুরো পাতার লেখা ছোট বা বড় করে। B চাপলে বাছাই করা ঘরের লেখা মোটা হয়।",
        grpSize: "ঘরের মাপ",
        colWidth: "কলাম কতটা চওড়া",
        rowHeight: "লাইন কতটা উঁচু",
        choose: "বাছুন",
        sz1: "খুব ছোট", sz2: "ছোট", sz3: "মাঝারি", sz4: "বড়", sz5: "অনেক বড়", sz6: "সবচেয়ে বড়",
        resizeLabel: "আঙুল দিয়ে টেনে মাপ বদলাতে চাই",
        grpSave: "সেভ ও ব্যাকআপ",
        excel: "📥 Excel ফাইল",
        backup: "💾 ব্যাকআপ রাখুন",
        restore: "📂 ব্যাকআপ ফেরত আনুন",
        backupHelp: "ফোন বদলালে বা ব্রাউজারের ডেটা মুছে গেলে লেখা হারাতে পারে। মাঝে মাঝে ব্যাকআপ ফাইল রেখে দিন।",
        grpPage: "এই পাতা",
        copyPage: "📄 পাতার কপি বানান",
        deletePage: "🗑️ এই পাতা মুছুন",
        langButton: "English",

        total: "মোট",
        saved: "✓ সেভ হয়েছে",
        pageWord: "পাতা",
        untitled: "নাম ছাড়া পাতা",
        copyOf: "(কপি)",
        newColumn: "নতুন কলাম",
        tapCellFirst: "আগে যে ঘরে চান সেখানে একবার টাচ করুন।",
        keepOnePage: "কমপক্ষে ১টি পাতা রাখতে হবে।",
        keepOneRow: "কমপক্ষে ১টি লাইন রাখতে হবে।",
        keepOneColumn: "কমপক্ষে ১টি কলাম রাখতে হবে।",
        confirmDeletePage: (t) => `"${t}" পাতাটা পুরোপুরি মুছে ফেলবেন?`,
        confirmDeleteRow: (n) => `${n} নম্বর লাইনটা মুছবেন?`,
        confirmDeleteRowFilled: (n, s) => `${n} নম্বর লাইনটা মুছবেন?\n\n"${s}"`,
        confirmDeleteColumn: (t) => `"${t}" কলামটা মুছবেন? এই কলামের সব লেখা চলে যাবে।`,
        pageDeleted: "পাতা মুছে ফেলা হয়েছে",
        rowDeleted: "লাইন মুছে ফেলা হয়েছে",
        columnDeleted: "কলাম মুছে ফেলা হয়েছে",
        pageCopied: "পাতার কপি তৈরি হয়েছে",
        dateAdded: "তারিখ বসানো হয়েছে",
        noResults: "কিছু পাওয়া যায়নি",
        excelNotLoaded: "Excel খোলা যাচ্ছে না। ইন্টারনেট চালু করে আবার চেষ্টা করুন।",
        backupDone: "ব্যাকআপ ফাইল ডাউনলোড হয়েছে",
        restoreBad: "এই ফাইলটা রশিদ নোটসের ব্যাকআপ না।",
        restoreDone: (a, u) => `ব্যাকআপ থেকে ${a}টি নতুন পাতা এসেছে, ${u}টি পাতা আপডেট হয়েছে।`,
        confirmRestore: (n) => `ব্যাকআপে ${n}টি পাতা আছে। ফেরত আনবেন?\n(একই পাতা থাকলে ব্যাকআপের লেখা বসবে, অন্য পাতাগুলো থাকবে।)`,
        storageFull: "সেভ করা যাচ্ছে না, ফোনের জায়গা ভরে গেছে। একটা ব্যাকআপ রেখে পুরনো পাতা মুছে দিন।",
        balanceDue: "মোট বাকি",
        balancePaid: "মোট জমা",
        balanceLeft: "এখনও পাওনা",
        printedOn: "তারিখ",
        yes: "হ্যাঁ",
        yesDelete: "হ্যাঁ, মুছুন",
        no: "না",

        headers: {
            sale: ["তারিখ", "জিনিসের নাম", "পরিমাণ", "দর", "মোট টাকা"],
            due: ["তারিখ", "নাম", "মোবাইল", "বাকি", "জমা"],
            expense: ["তারিখ", "খরচের বিবরণ", "টাকা"],
            blank: ["কলাম ১", "কলাম ২", "কলাম ৩", "কলাম ৪"]
        },
        pageNames: { sale: "বিক্রি", due: "বাকির খাতা", expense: "খরচ", blank: "পাতা" }
    },

    en: {
        appName: "Rashid Notes",
        myPages: "📚 My pages",
        newPage: "New page",
        searchPlaceholder: "🔍 Search (name, item, amount...)",
        pageName: "Page name",
        addRow: "New line",
        insertDate: "Today's date",
        print: "Print",
        more: "More",
        hint: "Tap a box to write in it. Money columns are added up automatically at the bottom.",
        autoSave: "💾 Everything is saved on this phone automatically.",
        newPageTitle: "What kind of page?",
        tplSale: "Sales",
        tplSaleDesc: "Date, item, quantity, rate, total",
        tplDue: "Credit (baki) book",
        tplDueDesc: "Date, name, mobile, due, paid",
        tplExpense: "Expenses",
        tplExpenseDesc: "Date, expense details, amount",
        tplBlank: "Blank page",
        tplBlankDesc: "Make your own columns",
        moreTitle: "More options",
        grpTable: "Lines and columns",
        addColumn: "➕ Add column",
        deleteRow: "🗑️ Delete line",
        deleteColumn: "🗑️ Delete column",
        deleteHelp: "Tap a box in the line or column you want to delete first. Otherwise the last one is deleted.",
        grpText: "Text size",
        textHelp: "A− / A+ makes the whole page's text smaller or bigger. B makes the selected box bold.",
        grpSize: "Box size",
        colWidth: "Column width",
        rowHeight: "Line height",
        choose: "Choose",
        sz1: "Very small", sz2: "Small", sz3: "Medium", sz4: "Large", sz5: "Very large", sz6: "Largest",
        resizeLabel: "Let me drag with a finger to resize",
        grpSave: "Save and backup",
        excel: "📥 Excel file",
        backup: "💾 Save a backup",
        restore: "📂 Restore a backup",
        backupHelp: "If you change phones or clear the browser, your notes can be lost. Save a backup file now and then.",
        grpPage: "This page",
        copyPage: "📄 Make a copy",
        deletePage: "🗑️ Delete this page",
        langButton: "বাংলা",

        total: "Total",
        saved: "✓ Saved",
        pageWord: "Page",
        untitled: "Untitled page",
        copyOf: "(copy)",
        newColumn: "New column",
        tapCellFirst: "First tap the box where you want it.",
        keepOnePage: "At least 1 page must stay.",
        keepOneRow: "At least 1 line must stay.",
        keepOneColumn: "At least 1 column must stay.",
        confirmDeletePage: (t) => `Delete the page "${t}" completely?`,
        confirmDeleteRow: (n) => `Delete line ${n}?`,
        confirmDeleteRowFilled: (n, s) => `Delete line ${n}?\n\n"${s}"`,
        confirmDeleteColumn: (t) => `Delete the column "${t}"? Everything in it will be removed.`,
        pageDeleted: "Page deleted",
        rowDeleted: "Line deleted",
        columnDeleted: "Column deleted",
        pageCopied: "Copy made",
        dateAdded: "Date added",
        noResults: "Nothing found",
        excelNotLoaded: "Excel can't open. Turn on the internet and try again.",
        backupDone: "Backup file downloaded",
        restoreBad: "This file is not a Rashid Notes backup.",
        restoreDone: (a, u) => `Restored ${a} new page(s) and updated ${u} page(s) from the backup.`,
        confirmRestore: (n) => `The backup has ${n} page(s). Restore them?\n(Matching pages get the backup's text; other pages stay.)`,
        storageFull: "Can't save: this phone's storage for the app is full. Save a backup and delete old pages.",
        balanceDue: "Total due",
        balancePaid: "Total paid",
        balanceLeft: "Still owed",
        printedOn: "Date",
        yes: "Yes",
        yesDelete: "Yes, delete",
        no: "No",

        headers: {
            sale: ["Date", "Item", "Quantity", "Rate", "Total"],
            due: ["Date", "Name", "Mobile", "Due", "Paid"],
            expense: ["Date", "Expense details", "Amount"],
            blank: ["Column 1", "Column 2", "Column 3", "Column 4"]
        },
        pageNames: { sale: "Sales", due: "Credit book", expense: "Expenses", blank: "Page" }
    }
};

function t(key) {
    return TEXT[lang][key] !== undefined ? TEXT[lang][key] : TEXT.bn[key];
}


/* =========================================================
   NUMBERS & DATES
========================================================= */

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";

function toEnglishDigits(text) {
    return String(text).replace(/[০-৯]/g, d => BN_DIGITS.indexOf(d));
}

function localDigits(text) {
    if (lang !== "bn") return String(text);
    return String(text).replace(/[0-9]/g, d => BN_DIGITS[d]);
}

/* Turns "1,250", "১২৫০", "৳ 500", "500/-", "500 টাকা" into a number.
   Returns null if the box doesn't hold just a number. */
function parseNumber(text) {
    let s = toEnglishDigits(text || "")
        .toLowerCase()
        .replace(/[৳,\s]/g, "")
        .replace(/\/-$/, "")
        .replace(/(টাকা|tk\.?|taka|bdt)$/, "")
        .replace(/^(টাকা|tk\.?|taka|bdt)/, "");

    if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
    return parseFloat(s);
}

function formatMoney(num) {
    const rounded = Math.round(num * 100) / 100;
    return rounded.toLocaleString(lang === "bn" ? "bn-BD" : "en-IN", {
        maximumFractionDigits: 2
    });
}

function todayString() {
    const d = new Date();
    const dd = String(d.getDate()).padStart(2, "0");
    const mm = String(d.getMonth() + 1).padStart(2, "0");
    return localDigits(`${dd}/${mm}/${d.getFullYear()}`);
}

function longToday() {
    return new Date().toLocaleDateString(lang === "bn" ? "bn-BD" : "en-GB", {
        weekday: "long", day: "numeric", month: "long", year: "numeric"
    });
}


/* =========================================================
   SMALL HELPERS
========================================================= */

function createId() {
    return Date.now().toString() + Math.random().toString(36).substring(2, 8);
}

function escapeHTML(text) {
    return String(text).replace(/[&<>"']/g, c => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[c]));
}

function cellText(cell) {
    return (cell.innerText || cell.textContent || "").trim();
}

let toastTimer = null;

function showToast(message, long) {
    toastEl.textContent = message;
    toastEl.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("show"), long ? 3500 : 1400);
}


/* =========================================================
   TABLE HTML (what gets saved)
========================================================= */

function getCleanTableHTML() {
    const clone = table.cloneNode(true);

    clone.querySelectorAll(".column-resizer, .row-resizer, tfoot")
        .forEach(el => el.remove());

    clone.querySelectorAll(".cell-selected, .search-hit").forEach(cell => {
        cell.classList.remove("cell-selected", "search-hit");
        if (!cell.getAttribute("class")) cell.removeAttribute("class");
    });

    return clone.innerHTML;
}

function buildTableHTML(headers, rowCount) {
    const head = headers
        .map(h => `<th contenteditable="true">${escapeHTML(h)}</th>`)
        .join("");

    const row = "<tr>" +
        headers.map(() => `<td contenteditable="true"></td>`).join("") +
        "</tr>";

    return `<thead><tr>${head}</tr></thead><tbody>${row.repeat(rowCount)}</tbody>`;
}

function createDefaultPage() {
    return {
        id: createId(),
        title: lang === "bn" ? "বিক্রি" : "Sales",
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
            if (!Array.isArray(pages) || pages.length === 0) {
                pages = [createDefaultPage()];
            }
        } catch (error) {
            pages = [createDefaultPage()];
        }
    } else {
        // Very old version kept one table under another key
        const oldTable = store.getItem(STORAGE_OLD_TABLE);

        if (oldTable) {
            table.innerHTML = oldTable;
            pages = [{
                id: createId(),
                title: "Page 1",
                tableHTML: getCleanTableHTML(),
                fontSize: 16,
                columnWidth: 120,
                rowHeight: 45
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

    if (!pages.some(page => page.id === currentPageId)) {
        currentPageId = pages[0].id;
    }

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

    const ok = savePages();

    if (ok && !quiet) {
        clearTimeout(savedToastTimer);
        savedToastTimer = setTimeout(() => showToast(t("saved")), 600);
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

    columnWidthSelect.value = matchOption(columnWidthSelect, page.columnWidth);
    rowHeightSelect.value = matchOption(rowHeightSelect, page.rowHeight);

    selectedCell = null;

    setupResizeHandles();
    refreshCalculations();
    renderPages();
    updateBoldButton();
}

function matchOption(select, value) {
    const option = Array.from(select.options)
        .find(item => parseInt(item.value) === Math.round(value));
    return option ? option.value : "";
}


/* =========================================================
   PAGES
========================================================= */

function renderPages() {
    pagesList.innerHTML = "";

    pages.forEach(page => {
        const item = document.createElement("button");
        item.className = "page-item";
        item.type = "button";
        if (page.id === currentPageId) item.classList.add("active");
        item.textContent = "📄 " + page.title;
        item.onclick = () => switchPage(page.id);
        pagesList.appendChild(item);
    });

    const active = pagesList.querySelector(".active");
    if (active) active.scrollIntoView({ block: "nearest", inline: "center" });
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

function openNewPage() {
    openSheet("newPage");
}

function createNewPage(kind) {
    saveCurrentPage(true);

    const headers = TEXT[lang].headers[kind] || TEXT[lang].headers.blank;
    const baseName = TEXT[lang].pageNames[kind] || t("pageWord");
    const sameKind = pages.filter(p => p.title.startsWith(baseName)).length;

    const newPage = {
        id: createId(),
        title: sameKind ? `${baseName} ${localDigits(sameKind + 1)}` : baseName,
        tableHTML: buildTableHTML(headers, 5),
        ...NEW_PAGE_DEFAULTS
    };

    pages.push(newPage);
    currentPageId = newPage.id;
    savePages();
    loadCurrentPage();
    closeSheet("newPage");
    window.scrollTo({ top: 0, behavior: "smooth" });
}

function copyCurrentPage() {
    saveCurrentPage(true);
    const page = getCurrentPage();
    if (!page) return;

    const copy = { ...page, id: createId(), title: `${page.title} ${t("copyOf")}` };
    const index = pages.findIndex(p => p.id === page.id);
    pages.splice(index + 1, 0, copy);
    currentPageId = copy.id;
    savePages();
    loadCurrentPage();
    closeSheet("more");
    showToast(t("pageCopied"));
}

async function deleteCurrentPage() {
    if (pages.length <= 1) {
        showToast(t("keepOnePage"), true);
        return;
    }

    const page = getCurrentPage();
    if (!page) return;
    if (!(await askConfirm(t("confirmDeletePage")(page.title), true))) return;

    const index = pages.findIndex(p => p.id === page.id);
    pages = pages.filter(p => p.id !== page.id);
    currentPageId = pages[Math.max(0, index - 1)].id;

    savePages();
    loadCurrentPage();
    closeSheet("more");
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

function addRow() {
    const page = getCurrentPage();
    if (!page) return;

    const tbody = table.querySelector("tbody");
    const columnCount = table.querySelectorAll("thead th").length;
    const row = document.createElement("tr");
    row.style.height = page.rowHeight + "px";

    for (let i = 0; i < columnCount; i++) {
        const cell = document.createElement("td");
        cell.contentEditable = "true";
        styleCell(cell, page);
        row.appendChild(cell);
    }

    tbody.appendChild(row);
    setupResizeHandles();
    refreshCalculations();
    saveCurrentPage(true);

    const first = row.cells[0];
    first.scrollIntoView({ behavior: "smooth", block: "center" });
    first.focus();
    selectCell(first);
    return row;
}

function addColumn() {
    const page = getCurrentPage();
    if (!page) return;

    const header = document.createElement("th");
    header.contentEditable = "true";
    header.innerText = t("newColumn");
    styleCell(header, page);
    table.querySelector("thead tr").appendChild(header);

    table.querySelectorAll("tbody tr").forEach(row => {
        const cell = document.createElement("td");
        cell.contentEditable = "true";
        styleCell(cell, page);
        row.appendChild(cell);
    });

    setupResizeHandles();
    refreshCalculations();
    saveCurrentPage(true);
    closeSheet("more");

    header.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
    header.focus();
    selectCell(header);
    selectAllText(header);
}

function selectAllText(el) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
}

async function deleteRow() {
    const tbody = table.querySelector("tbody");

    if (tbody.rows.length <= 1) {
        showToast(t("keepOneRow"), true);
        return;
    }

    let row = selectedCell && selectedCell.closest("tbody tr");
    if (!row || !tbody.contains(row)) row = tbody.rows[tbody.rows.length - 1];

    const number = Array.from(tbody.rows).indexOf(row) + 1;
    const summary = Array.from(row.cells).map(cellText).filter(Boolean).join(" | ");
    const question = summary
        ? t("confirmDeleteRowFilled")(localDigits(number), summary.slice(0, 80))
        : t("confirmDeleteRow")(localDigits(number));

    if (summary && !(await askConfirm(question, true))) return;

    row.remove();
    selectedCell = null;
    setupResizeHandles();
    refreshCalculations();
    saveCurrentPage(true);
    closeSheet("more");
    showToast(t("rowDeleted"));
}

async function deleteColumn() {
    const headerRow = table.querySelector("thead tr");
    const columnCount = headerRow.cells.length;

    if (columnCount <= 1) {
        showToast(t("keepOneColumn"), true);
        return;
    }

    let index = columnCount - 1;
    if (selectedCell && table.contains(selectedCell) && !selectedCell.closest("tfoot")) {
        index = selectedCell.cellIndex;
    }

    const name = cellText(headerRow.cells[index]) || localDigits(index + 1);
    if (!(await askConfirm(t("confirmDeleteColumn")(name), true))) return;

    headerRow.deleteCell(index);
    table.querySelectorAll("tbody tr").forEach(row => {
        if (row.cells[index]) row.deleteCell(index);
    });

    selectedCell = null;
    setupResizeHandles();
    refreshCalculations();
    saveCurrentPage(true);
    closeSheet("more");
    showToast(t("columnDeleted"));
}


/* =========================================================
   CALCULATIONS: line totals, column totals, baki balance
========================================================= */

const KEYWORDS = {
    qty: ["পরিমাণ", "পরিমান", "সংখ্যা", "পিস", "qty", "quantity", "pcs"],
    rate: ["দর", "দাম", "একক", "rate", "price", "unit"],
    amount: ["মোট", "টাকা", "অংক", "total", "amount", "taka", "tk"],
    due: ["বাকি", "বাকী", "due", "credit"],
    paid: ["জমা", "পরিশোধ", "paid", "payment", "received"],
    noTotal: ["তারিখ", "মোবাইল", "ফোন", "নম্বর", "নং", "ক্রম", "date", "mobile", "phone", "no", "sl", "#", "serial"]
};

function headerMatches(text, list) {
    const h = text.toLowerCase();
    return list.some(word => {
        if (/^[a-z#]+$/.test(word)) {
            return new RegExp(`(^|[^a-z])${word.replace("#", "\\#")}([^a-z]|$)`).test(h);
        }
        return h.includes(word);
    });
}

function findColumn(headers, kind, exclude) {
    return headers.findIndex((h, i) => i !== exclude && headerMatches(h, KEYWORDS[kind]));
}

function refreshCalculations() {
    const headers = Array.from(table.querySelectorAll("thead th")).map(cellText);
    const rows = Array.from(table.querySelectorAll("tbody tr"));

    // 1) Quantity × Rate = Total, filled in only when the total box is empty
    //    or was filled in by the app before (never overwrites what was typed)
    const qtyCol = findColumn(headers, "qty");
    const rateCol = findColumn(headers, "rate", qtyCol);
    const amountCol = headers.findIndex((h, i) =>
        i !== qtyCol && i !== rateCol && headerMatches(h, KEYWORDS.amount));

    if (qtyCol >= 0 && rateCol >= 0 && amountCol >= 0) {
        rows.forEach(row => {
            const out = row.cells[amountCol];
            if (!out || out === document.activeElement) return;

            const qty = parseNumber(cellText(row.cells[qtyCol] || {}));
            const rate = parseNumber(cellText(row.cells[rateCol] || {}));
            const isAuto = out.dataset.auto === "1";

            if (qty !== null && rate !== null) {
                if (isAuto || cellText(out) === "") {
                    out.textContent = localDigits(String(Math.round(qty * rate * 100) / 100));
                    out.dataset.auto = "1";
                }
            } else if (isAuto) {
                out.textContent = "";
                delete out.dataset.auto;
            }
        });
    }

    // 2) Column totals in a footer line (not saved, rebuilt every time)
    const old = table.querySelector("tfoot");
    if (old) old.remove();

    const totals = headers.map((h, col) => {
        if (headerMatches(h, KEYWORDS.noTotal)) return null;
        let sum = 0, found = false;
        rows.forEach(row => {
            const n = row.cells[col] ? parseNumber(cellText(row.cells[col])) : null;
            if (n !== null) { sum += n; found = true; }
        });
        return found ? sum : null;
    });

    if (totals.some(v => v !== null)) {
        const page = getCurrentPage() || NEW_PAGE_DEFAULTS;
        const tfoot = document.createElement("tfoot");
        const tr = document.createElement("tr");
        let labelPlaced = false;

        totals.forEach((value, col) => {
            const cell = document.createElement("td");
            styleCell(cell, page);
            const headCell = table.querySelector(`thead th:nth-child(${col + 1})`);
            if (headCell && headCell.style.width) {
                cell.style.width = headCell.style.width;
                cell.style.minWidth = headCell.style.minWidth;
            }

            if (value !== null) {
                cell.textContent = formatMoney(value);
                cell.className = "total-value";
            } else if (!labelPlaced) {
                cell.textContent = t("total") + " →";
                cell.className = "total-label";
                labelPlaced = true;
            }
            tr.appendChild(cell);
        });

        if (!labelPlaced && tr.cells[0]) {
            tr.cells[0].textContent = `${t("total")}: ${tr.cells[0].textContent}`;
        }

        tfoot.appendChild(tr);
        table.appendChild(tfoot);
    }

    // 3) Baki khata: due − paid = still owed
    const dueCol = findColumn(headers, "due");
    const paidCol = findColumn(headers, "paid", dueCol);

    if (dueCol >= 0 && paidCol >= 0 && (totals[dueCol] !== null || totals[paidCol] !== null)) {
        const due = totals[dueCol] || 0;
        const paid = totals[paidCol] || 0;
        balanceBox.innerHTML =
            `<span>${t("balanceDue")}: <b>${formatMoney(due)}</b></span>` +
            `<span>${t("balancePaid")}: <b>${formatMoney(paid)}</b></span>` +
            `<span class="left">${t("balanceLeft")}: <b>${formatMoney(due - paid)}</b></span>`;
        balanceBox.classList.add("show");
    } else {
        balanceBox.innerHTML = "";
        balanceBox.classList.remove("show");
    }
}


/* =========================================================
   CELL SELECTION, TYPING, ENTER KEY
========================================================= */

function selectCell(cell) {
    if (!cell || cell.closest("tfoot")) return;

    table.querySelectorAll(".cell-selected")
        .forEach(item => item.classList.remove("cell-selected"));

    selectedCell = cell;
    cell.classList.add("cell-selected");
    updateBoldButton();
}

table.addEventListener("pointerdown", event => {
    if (event.target.classList.contains("column-resizer") ||
        event.target.classList.contains("row-resizer")) return;

    const cell = event.target.closest("td, th");
    if (cell) selectCell(cell);
});

table.addEventListener("focusin", event => {
    const cell = event.target.closest("td, th");
    if (cell) selectCell(cell);
});

table.addEventListener("input", event => {
    const cell = event.target.closest("td, th");
    if (cell && cell.dataset.auto) delete cell.dataset.auto;
    refreshCalculations();
    saveCurrentPage();
});

table.addEventListener("focusout", () => {
    // fill in line totals for the box that was being typed in
    setTimeout(() => { refreshCalculations(); saveCurrentPage(true); }, 0);
});

// Enter moves down to the next line (adds one at the end). Shift+Enter = new line inside a box.
table.addEventListener("keydown", event => {
    if (event.key !== "Enter" || event.shiftKey) return;

    const cell = event.target.closest("td, th");
    if (!cell || cell.closest("tfoot")) return;
    event.preventDefault();

    const col = cell.cellIndex;
    const bodyRows = Array.from(table.querySelectorAll("tbody tr"));
    let target;

    if (cell.tagName === "TH") {
        target = bodyRows[0] && bodyRows[0].cells[col];
    } else {
        const index = bodyRows.indexOf(cell.parentElement);
        const next = bodyRows[index + 1] || addRow();
        target = next.cells[col];
    }

    if (target) {
        target.focus();
        selectCell(target);
        target.scrollIntoView({ block: "nearest", inline: "nearest" });
    }
});

function insertToday() {
    if (!selectedCell || !table.contains(selectedCell)) {
        showToast(t("tapCellFirst"), true);
        return;
    }

    const date = todayString();
    const existing = cellText(selectedCell);
    selectedCell.textContent = existing ? `${existing} ${date}` : date;
    refreshCalculations();
    saveCurrentPage(true);
    showToast(t("dateAdded"));
}


/* =========================================================
   TEXT SIZE & BOLD
========================================================= */

function changePageFont(amount) {
    const page = getCurrentPage();
    if (!page) return;

    page.fontSize = Math.min(40, Math.max(12, page.fontSize + amount));
    applyPageFontSize(page.fontSize);
    saveCurrentPage(true);
}

function applyPageFontSize(size) {
    table.querySelectorAll("th, td").forEach(cell => {
        cell.style.fontSize = size + "px";
    });
    fontSizeLabel.textContent = localDigits(size);
}

function isBold(cell) {
    const weight = window.getComputedStyle(cell).fontWeight;
    return weight === "bold" || parseInt(weight) >= 600;
}

function toggleBold() {
    if (!selectedCell || !table.contains(selectedCell)) {
        showToast(t("tapCellFirst"), true);
        return;
    }

    selectedCell.style.fontWeight = isBold(selectedCell) ? "normal" : "bold";
    updateBoldButton();
    saveCurrentPage(true);
}

function updateBoldButton() {
    const boldButton = document.getElementById("boldBtn");
    if (!boldButton) return;
    boldButton.classList.toggle("active", !!(selectedCell && isBold(selectedCell)));
}


/* =========================================================
   BOX SIZE
========================================================= */

function changeColumnWidth() {
    const width = parseInt(columnWidthSelect.value);
    const page = getCurrentPage();
    if (isNaN(width) || !page) return;

    page.columnWidth = width;
    applyColumnWidth(width);
    setupResizeHandles();
    saveCurrentPage(true);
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

    page.rowHeight = height;
    applyRowHeight(height);
    setupResizeHandles();
    saveCurrentPage(true);
}

function applyRowHeight(height) {
    table.querySelectorAll("tr").forEach(row => {
        row.style.height = height + "px";
        Array.from(row.cells).forEach(cell => {
            cell.style.height = height + "px";
        });
    });
}

function toggleResizeMode() {
    const enabled = resizeCheckbox.checked;
    document.body.classList.toggle("resize-mode", enabled);
    try { store.setItem(STORAGE_RESIZE, enabled); } catch (e) { /* not important */ }
}

function setupResizeHandles() {
    table.querySelectorAll(".column-resizer, .row-resizer").forEach(h => h.remove());

    // Column handles
    table.querySelectorAll("thead th").forEach((header, columnIndex) => {
        const handle = document.createElement("span");
        handle.className = "column-resizer";
        handle.contentEditable = "false";
        header.appendChild(handle);

        let startX = 0, startWidth = 0;

        handle.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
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
            if (handle.hasPointerCapture(event.pointerId)) {
                handle.releasePointerCapture(event.pointerId);
            }
            const page = getCurrentPage();
            if (page) columnWidthSelect.value = matchOption(columnWidthSelect, page.columnWidth);
            saveCurrentPage(true);
        });
    });

    // Row handles
    table.querySelectorAll("tbody tr").forEach(row => {
        const firstCell = row.cells[0];
        if (!firstCell) return;

        const handle = document.createElement("span");
        handle.className = "row-resizer";
        handle.contentEditable = "false";
        firstCell.appendChild(handle);

        let startY = 0, startHeight = 0;

        handle.addEventListener("pointerdown", event => {
            event.preventDefault();
            event.stopPropagation();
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
            Array.from(row.cells).forEach(cell => {
                cell.style.height = newHeight + "px";
            });
        });

        handle.addEventListener("pointerup", event => {
            handle.classList.remove("active");
            if (handle.hasPointerCapture(event.pointerId)) {
                handle.releasePointerCapture(event.pointerId);
            }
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

    if (!query) {
        searchResults.classList.remove("show");
        return;
    }

    saveCurrentPage(true);

    const q = toEnglishDigits(query).toLowerCase();
    const parser = new DOMParser();
    const results = [];

    pages.forEach(page => {
        const doc = parser.parseFromString(`<table>${page.tableHTML}</table>`, "text/html");
        doc.querySelectorAll("tbody tr").forEach((row, rowIndex) => {
            const cells = Array.from(row.cells).map(c => (c.textContent || "").trim());
            const line = cells.filter(Boolean).join("  |  ");
            if (line && toEnglishDigits(line).toLowerCase().includes(q)) {
                results.push({ page, rowIndex, line });
            }
        });
    });

    if (results.length === 0) {
        searchResults.innerHTML = `<div class="no-result">${t("noResults")}</div>`;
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
                if (row) row.scrollIntoView({ behavior: "smooth", block: "center" });
            };
            searchResults.appendChild(item);
        });
    }

    searchResults.classList.add("show");
}

function highlightMatches(query) {
    const q = toEnglishDigits(query).toLowerCase();
    table.querySelectorAll(".search-hit").forEach(c => c.classList.remove("search-hit"));
    table.querySelectorAll("tbody td").forEach(cell => {
        if (toEnglishDigits(cellText(cell)).toLowerCase().includes(q)) {
            cell.classList.add("search-hit");
        }
    });
}


/* =========================================================
   EXCEL, PRINT, BACKUP
========================================================= */

function fileSafeName(text) {
    return (text || "Rashid_Notes").replace(/[\\/:*?"<>|]/g, "_");
}

function isoToday() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

function downloadExcel() {
    if (typeof XLSX === "undefined") {
        showToast(t("excelNotLoaded"), true);
        return;
    }

    saveCurrentPage(true);
    const clone = table.cloneNode(true);
    clone.querySelectorAll(".column-resizer, .row-resizer").forEach(h => h.remove());

    const worksheet = XLSX.utils.table_to_sheet(clone);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet,
        (pageTitle.value || "Rashid Notes").replace(/[\\/?*[\]:]/g, " ").substring(0, 31));
    XLSX.writeFile(workbook, `${fileSafeName(pageTitle.value)}_${isoToday()}.xlsx`);
}

function printTable() {
    saveCurrentPage(true);
    document.body.dataset.printDate = `${t("printedOn")}: ${todayString()}`;
    window.print();
}

function downloadBackup() {
    saveCurrentPage(true);

    const data = {
        app: "rashid-notes",
        version: 2,
        savedAt: new Date().toISOString(),
        pages: pages
    };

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

        if (!valid) {
            showToast(t("restoreBad"), true);
            return;
        }

        if (!(await askConfirm(t("confirmRestore")(localDigits(incoming.length)), false))) return;

        saveCurrentPage(true);
        let added = 0, updated = 0;

        incoming.forEach(p => {
            const page = {
                id: p.id || createId(),
                title: p.title || t("untitled"),
                tableHTML: sanitizeTableHTML(p.tableHTML),
                fontSize: p.fontSize || 16,
                columnWidth: p.columnWidth || 120,
                rowHeight: p.rowHeight || 45
            };
            const index = pages.findIndex(x => x.id === page.id);
            if (index >= 0) { pages[index] = page; updated++; }
            else { pages.push(page); added++; }
        });

        savePages();
        loadCurrentPage();
        closeSheet("more");
        showToast(t("restoreDone")(localDigits(added), localDigits(updated)), true);
    };

    reader.readAsText(file);
}

/* Keeps only the table, its text and simple styling from a backup file */
function sanitizeTableHTML(html) {
    const doc = new DOMParser().parseFromString(`<table>${html}</table>`, "text/html");
    const tbl = doc.querySelector("table");
    const allowed = new Set(["THEAD", "TBODY", "TR", "TH", "TD", "BR", "B", "STRONG", "DIV", "SPAN", "FONT"]);

    tbl.querySelectorAll("*").forEach(el => {
        if (!allowed.has(el.tagName)) { el.remove(); return; }
        Array.from(el.attributes).forEach(attr => {
            const name = attr.name.toLowerCase();
            const keep = name === "style" || name === "contenteditable" || name === "data-auto";
            if (!keep || /url\s*\(|expression/i.test(attr.value)) el.removeAttribute(attr.name);
        });
    });

    tbl.querySelectorAll("tfoot").forEach(el => el.remove());
    tbl.querySelectorAll("th, td").forEach(cell => cell.setAttribute("contenteditable", "true"));
    return tbl.innerHTML;
}


/* =========================================================
   YES / NO DIALOG (big buttons, works everywhere)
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
   SHEETS (pop-up panels)
========================================================= */

function openSheet(name) {
    document.getElementById(name + "Overlay").classList.add("show");
    document.getElementById(name + "Sheet").classList.add("show");
    document.body.classList.add("sheet-open");
}

function closeSheet(name) {
    document.getElementById(name + "Overlay").classList.remove("show");
    document.getElementById(name + "Sheet").classList.remove("show");
    document.body.classList.remove("sheet-open");
}

function openMore() {
    updateBoldButton();
    openSheet("more");
}

document.addEventListener("keydown", event => {
    if (event.key === "Escape") {
        closeSheet("more");
        closeSheet("newPage");
    }
});


/* =========================================================
   LANGUAGE
========================================================= */

function applyLanguage() {
    document.documentElement.lang = lang;

    document.querySelectorAll("[data-i18n]").forEach(el => {
        const value = t(el.dataset.i18n);
        if (typeof value === "string") el.textContent = value;
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });

    document.getElementById("langBtn").textContent = t("langButton");
    document.getElementById("todayText").textContent = longToday();
    document.title = t("appName");
    pageTitle.placeholder = t("pageName");

    const page = getCurrentPage();
    if (page) fontSizeLabel.textContent = localDigits(page.fontSize);

    refreshCalculations();
    if (searchInput.value.trim()) runSearch();
}

function toggleLanguage() {
    lang = lang === "bn" ? "en" : "bn";
    try { store.setItem(STORAGE_LANG, lang); } catch (e) { /* not important */ }
    applyLanguage();
}


/* =========================================================
   START
========================================================= */

function startApp() {
    applyLanguage();
    loadPages();

    if (store.getItem(STORAGE_RESIZE) === "true") {
        resizeCheckbox.checked = true;
        document.body.classList.add("resize-mode");
    }
}

startApp();
