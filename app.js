const table =
    document.getElementById("notesTable");

const pagesList =
    document.getElementById("pagesList");

const pageTitle =
    document.getElementById("pageTitle");

const settingsPanel =
    document.getElementById("settingsPanel");

const resizeCheckbox =
    document.getElementById("resizeMode");

const fontSizeDisplay =
    document.getElementById("fontSizeDisplay");


let pages = [];

let currentPageId = null;


/* =========================================
   CREATE ID
========================================= */

function createId() {

    return Date.now().toString() +
        Math.random()
            .toString(36)
            .substring(2, 8);
}


/* =========================================
   CLEAN TABLE BEFORE SAVE
========================================= */

function getCleanTableHTML() {

    const clone =
        table.cloneNode(true);


    clone
        .querySelectorAll(
            ".column-resizer, .row-resizer"
        )
        .forEach(handle => {

            handle.remove();

        });


    return clone.innerHTML;
}


/* =========================================
   CREATE FIRST PAGE
========================================= */

function createDefaultPage() {

    return {

        id: createId(),

        title: "Page 1",

        tableHTML:
            getCleanTableHTML()

    };
}


/* =========================================
   LOAD PAGES
========================================= */

function loadPages() {

    const savedPages =
        localStorage.getItem(
            "rashidNotesPages"
        );


    if (savedPages) {

        try {

            pages =
                JSON.parse(savedPages);

            if (!Array.isArray(pages) ||
                pages.length === 0) {

                pages = [
                    createDefaultPage()
                ];
            }

        } catch (error) {

            pages = [
                createDefaultPage()
            ];
        }

    } else {

        /*
           পুরোনো app-এর data থাকলে
           সেটাকে Page 1 বানানো হবে
        */

        const oldTable =
            localStorage.getItem(
                "rashidNotesTable"
            );


        if (oldTable) {

            table.innerHTML =
                oldTable;


            /*
               পুরোনো resize handles remove
            */

            table
                .querySelectorAll(
                    ".column-resizer, .row-resizer"
                )
                .forEach(handle =>
                    handle.remove()
                );


            pages = [

                {

                    id: createId(),

                    title: "Page 1",

                    tableHTML:
                        getCleanTableHTML()

                }

            ];

        } else {

            pages = [
                createDefaultPage()
            ];
        }


        savePages();
    }


    currentPageId =
        localStorage.getItem(
            "rashidCurrentPage"
        );


    const exists =
        pages.some(
            page =>
                page.id === currentPageId
        );


    if (!exists) {

        currentPageId =
            pages[0].id;
    }


    renderPages();

    loadCurrentPage();
}


/* =========================================
   SAVE PAGES
========================================= */

function savePages() {

    localStorage.setItem(
        "rashidNotesPages",
        JSON.stringify(pages)
    );

    localStorage.setItem(
        "rashidCurrentPage",
        currentPageId
    );
}


/* =========================================
   SAVE CURRENT PAGE
========================================= */

function saveCurrentPage() {

    const page =
        pages.find(
            p =>
                p.id === currentPageId
        );


    if (!page) return;


    page.tableHTML =
        getCleanTableHTML();


    page.title =
        pageTitle.value.trim() ||
        "Untitled Page";


    savePages();
}


/* =========================================
   LOAD CURRENT PAGE
========================================= */

function loadCurrentPage() {

    const page =
        pages.find(
            p =>
                p.id === currentPageId
        );


    if (!page) return;


    table.innerHTML =
        page.tableHTML;


    pageTitle.value =
        page.title;


    setupResizeHandles();

    updateFontSizeDisplay();

    renderPages();
}


/* =========================================
   RENDER PAGE LIST
========================================= */

function renderPages() {

    pagesList.innerHTML = "";


    pages.forEach(page => {

        const item =
            document.createElement("div");


        item.className =
            "page-item";


        if (
            page.id === currentPageId
        ) {

            item.classList.add(
                "active"
            );
        }


        const name =
            document.createElement("div");

        name.className =
            "page-name";

        name.textContent =
            "📄 " + page.title;


        const deleteButton =
            document.createElement("button");

        deleteButton.className =
            "page-delete";

        deleteButton.textContent =
            "×";


        deleteButton.onclick =
            function (event) {

                event.stopPropagation();

                deletePage(page.id);

            };


        item.appendChild(name);

        item.appendChild(deleteButton);


        item.onclick =
            function () {

                switchPage(page.id);

            };


        pagesList.appendChild(item);

    });
}


/* =========================================
   SWITCH PAGE
========================================= */

function switchPage(pageId) {

    if (pageId === currentPageId) {
        return;
    }


    saveCurrentPage();


    currentPageId =
        pageId;


    savePages();

    loadCurrentPage();
}


/* =========================================
   NEW PAGE
========================================= */

function createNewPage() {

    saveCurrentPage();


    const newPage = {

        id: createId(),

        title:
            "Page " +
            (pages.length + 1),

        tableHTML:
            createEmptyTableHTML()

    };


    pages.push(newPage);


    currentPageId =
        newPage.id;


    savePages();

    loadCurrentPage();
}


/* =========================================
   EMPTY TABLE
========================================= */

function createEmptyTableHTML() {

    return `
        <thead>

            <tr>

                <th contenteditable="true">
                    Column 1
                </th>

                <th contenteditable="true">
                    Column 2
                </th>

                <th contenteditable="true">
                    Column 3
                </th>

                <th contenteditable="true">
                    Column 4
                </th>

            </tr>

        </thead>


        <tbody>

            <tr>

                <td contenteditable="true"></td>
                <td contenteditable="true"></td>
                <td contenteditable="true"></td>
                <td contenteditable="true"></td>

            </tr>

            <tr>

                <td contenteditable="true"></td>
                <td contenteditable="true"></td>
                <td contenteditable="true"></td>
                <td contenteditable="true"></td>

            </tr>

            <tr>

                <td contenteditable="true"></td>
                <td contenteditable="true"></td>
                <td contenteditable="true"></td>
                <td contenteditable="true"></td>

            </tr>

        </tbody>
    `;
}


/* =========================================
   DELETE PAGE
========================================= */

function deletePage(pageId) {

    if (pages.length <= 1) {

        alert(
            "কমপক্ষে ১টি Page রাখতে হবে।"
        );

        return;
    }


    const page =
        pages.find(
            p => p.id === pageId
        );


    const confirmDelete =
        confirm(
            `"${page.title}" delete করতে চান?`
        );


    if (!confirmDelete) {
        return;
    }


    pages =
        pages.filter(
            p =>
                p.id !== pageId
        );


    if (pageId === currentPageId) {

        currentPageId =
            pages[pages.length - 1].id;
    }


    savePages();

    loadCurrentPage();
}


/* =========================================
   CHANGE PAGE TITLE
========================================= */

function changePageTitle() {

    const page =
        pages.find(
            p =>
                p.id === currentPageId
        );


    if (!page) return;


    page.title =
        pageTitle.value ||
        "Untitled Page";


    savePages();

    renderPages();
}


/* =========================================
   ADD ROW
========================================= */

function addRow() {

    const tbody =
        table.querySelector("tbody");


    const columnCount =
        table.querySelectorAll(
            "thead th"
        ).length;


    const row =
        document.createElement("tr");


    for (
        let i = 0;
        i < columnCount;
        i++
    ) {

        const cell =
            document.createElement("td");


        cell.contentEditable =
            "true";


        row.appendChild(cell);
    }


    tbody.appendChild(row);


    setupResizeHandles();

    saveCurrentPage();
}


/* =========================================
   ADD COLUMN
========================================= */

function addColumn() {

    const headerRow =
        table.querySelector(
            "thead tr"
        );


    const newHeader =
        document.createElement("th");


    newHeader.contentEditable =
        "true";


    newHeader.innerText =
        "New Column";


    headerRow.appendChild(
        newHeader
    );


    const rows =
        table.querySelectorAll(
            "tbody tr"
        );


    rows.forEach(row => {

        const cell =
            document.createElement("td");


        cell.contentEditable =
            "true";


        row.appendChild(cell);

    });


    setupResizeHandles();

    saveCurrentPage();
}


/* =========================================
   DELETE ROW
========================================= */

function deleteRow() {

    const tbody =
        table.querySelector(
            "tbody"
        );


    if (tbody.rows.length > 1) {

        tbody.deleteRow(
            tbody.rows.length - 1
        );

        setupResizeHandles();

        saveCurrentPage();

    } else {

        alert(
            "কমপক্ষে ১টি Row রাখতে হবে।"
        );
    }
}


/* =========================================
   DELETE COLUMN
========================================= */

function deleteColumn() {

    const headerRow =
        table.querySelector(
            "thead tr"
        );


    const columnCount =
        headerRow.cells.length;


    if (columnCount > 1) {

        headerRow.deleteCell(
            columnCount - 1
        );


        const rows =
            table.querySelectorAll(
                "tbody tr"
            );


        rows.forEach(row => {

            row.deleteCell(
                columnCount - 1
            );

        });


        setupResizeHandles();

        saveCurrentPage();

    } else {

        alert(
            "কমপক্ষে ১টি Column রাখতে হবে।"
        );
    }
}


/* =========================================
   SETTINGS
========================================= */

function toggleSettings() {

    settingsPanel.classList.toggle(
        "show"
    );
}


/* =========================================
   RESIZE MODE
========================================= */

function toggleResizeMode() {

    const enabled =
        resizeCheckbox.checked;


    if (enabled) {

        document.body.classList.add(
            "resize-mode"
        );

    } else {

        document.body.classList.remove(
            "resize-mode"
        );
    }


    localStorage.setItem(
        "rashidResizeMode",
        enabled
    );
}


/* =========================================
   FONT SIZE
========================================= */

function getSelectedCell() {

    const selection =
        window.getSelection();


    if (!selection ||
        selection.rangeCount === 0) {

        return null;
    }


    let element =
        selection.anchorNode;


    if (!element) {
        return null;
    }


    if (
        element.nodeType ===
        Node.TEXT_NODE
    ) {

        element =
            element.parentElement;
    }


    const cell =
        element.closest(
            "td, th"
        );


    if (
        cell &&
        table.contains(cell)
    ) {

        return cell;
    }


    return null;
}


/* =========================================
   CHANGE FONT SIZE
========================================= */

function changeFontSize(amount) {

    const cell =
        getSelectedCell();


    if (!cell) {

        alert(
            "প্রথমে যে cell-এর লেখা বড়/ছোট করতে চান, সেই cell-এ tap/click করুন।"
        );

        return;
    }


    let currentSize =
        parseInt(
            window.getComputedStyle(
                cell
            ).fontSize
        );


    if (isNaN(currentSize)) {

        currentSize = 16;
    }


    let newSize =
        currentSize + amount;


    if (newSize < 10) {

        newSize = 10;
    }


    if (newSize > 48) {

        newSize = 48;
    }


    cell.style.fontSize =
        newSize + "px";


    updateFontSizeDisplay();

    saveCurrentPage();
}


/* =========================================
   FONT SMALL
========================================= */

function decreaseFontSize() {

    changeFontSize(-2);
}


/* =========================================
   FONT BIG
========================================= */

function increaseFontSize() {

    changeFontSize(2);
}


/* =========================================
   FONT DISPLAY
========================================= */

function updateFontSizeDisplay() {

    const cell =
        getSelectedCell();


    if (!cell) {

        fontSizeDisplay.textContent =
            "—";

        return;
    }


    const size =
        window.getComputedStyle(
            cell
        ).fontSize;


    fontSizeDisplay.textContent =
        size;
}


/* =========================================
   CELL SELECTION
========================================= */

table.addEventListener(
    "click",
    function (event) {

        const cell =
            event.target.closest(
                "td, th"
            );


        if (!cell) return;


        updateFontSizeDisplay();
    }
);


/* =========================================
   AUTO SAVE
========================================= */

table.addEventListener(
    "input",
    function () {

        saveCurrentPage();

    }
);


/* =========================================
   RESIZE HANDLES
========================================= */

function setupResizeHandles() {


    /*
       Remove old handles
    */

    table
        .querySelectorAll(
            ".column-resizer, .row-resizer"
        )
        .forEach(
            handle =>
                handle.remove()
        );


    /* =========================
       COLUMN
    ========================== */

    const headers =
        table.querySelectorAll(
            "thead th"
        );


    headers.forEach(
        (header, columnIndex) => {

            const handle =
                document.createElement(
                    "span"
                );


            handle.className =
                "column-resizer";


            header.appendChild(
                handle
            );


            let startX = 0;

            let startWidth = 0;


            handle.addEventListener(
                "pointerdown",
                function (event) {

                    event.preventDefault();

                    event.stopPropagation();


                    handle.setPointerCapture(
                        event.pointerId
                    );


                    handle.classList.add(
                        "active"
                    );


                    startX =
                        event.clientX;


                    startWidth =
                        header.getBoundingClientRect()
                            .width;
                }
            );


            handle.addEventListener(
                "pointermove",
                function (event) {

                    if (
                        !handle.hasPointerCapture(
                            event.pointerId
                        )
                    ) {

                        return;
                    }


                    const difference =
                        event.clientX -
                        startX;


                    let newWidth =
                        startWidth +
                        difference;


                    if (newWidth < 80) {

                        newWidth = 80;
                    }


                    header.style.width =
                        newWidth + "px";


                    header.style.minWidth =
                        newWidth + "px";


                    const rows =
                        table.querySelectorAll(
                            "tbody tr"
                        );


                    rows.forEach(row => {

                        const cell =
                            row.cells[
                                columnIndex
                            ];


                        if (cell) {

                            cell.style.width =
                                newWidth + "px";


                            cell.style.minWidth =
                                newWidth + "px";
                        }

                    });

                }
            );


            handle.addEventListener(
                "pointerup",
                function (event) {

                    handle.classList.remove(
                        "active"
                    );


                    if (
                        handle.hasPointerCapture(
                            event.pointerId
                        )
                    ) {

                        handle.releasePointerCapture(
                            event.pointerId
                        );
                    }


                    saveCurrentPage();
                }
            );

        }
    );


    /* =========================
       ROW
    ========================== */

    const rows =
        table.querySelectorAll(
            "tbody tr"
        );


    rows.forEach(row => {

        const firstCell =
            row.cells[0];


        if (!firstCell) return;


        const handle =
            document.createElement(
                "span"
            );


        handle.className =
            "row-resizer";


        firstCell.appendChild(
            handle
        );


        let startY = 0;

        let startHeight = 0;


        handle.addEventListener(
            "pointerdown",
            function (event) {

                event.preventDefault();

                event.stopPropagation();


                handle.setPointerCapture(
                    event.pointerId
                );


                handle.classList.add(
                    "active"
                );


                startY =
                    event.clientY;


                startHeight =
                    row.getBoundingClientRect()
                        .height;
            }
        );


        handle.addEventListener(
            "pointermove",
            function (event) {

                if (
                    !handle.hasPointerCapture(
                        event.pointerId
                    )
                ) {

                    return;
                }


                const difference =
                    event.clientY -
                    startY;


                let newHeight =
                    startHeight +
                    difference;


                if (newHeight < 45) {

                    newHeight = 45;
                }


                row.style.height =
                    newHeight + "px";


                Array.from(
                    row.cells
                ).forEach(cell => {

                    cell.style.height =
                        newHeight + "px";

                });

            }
        );


        handle.addEventListener(
            "pointerup",
            function (event) {

                handle.classList.remove(
                    "active"
                );


                if (
                    handle.hasPointerCapture(
                        event.pointerId
                    )
                ) {

                    handle.releasePointerCapture(
                        event.pointerId
                    );
                }


                saveCurrentPage();
            }
        );

    });
}


/* =========================================
   EXCEL BACKUP
========================================= */

function downloadExcel() {

    if (
        typeof XLSX === "undefined"
    ) {

        alert(
            "Excel library load হয়নি। Internet connection check করুন।"
        );

        return;
    }


    const worksheet =
        XLSX.utils.table_to_sheet(
            table
        );


    const workbook =
        XLSX.utils.book_new();


    XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        pageTitle.value ||
            "Rashid Notes"
    );


    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const safeTitle =
        (pageTitle.value ||
            "Rashid_Notes")
            .replace(
                /[\\/:*?"<>|]/g,
                "_"
            );


    XLSX.writeFile(
        workbook,
        `${safeTitle}_${today}.xlsx`
    );
}


/* =========================================
   PRINT CURRENT PAGE
========================================= */

function printTable() {

    saveCurrentPage();

    window.print();
}


/* =========================================
   START
========================================= */

function startApp() {

    loadPages();


    const savedResizeMode =
        localStorage.getItem(
            "rashidResizeMode"
        );


    if (
        savedResizeMode === "true"
    ) {

        resizeCheckbox.checked =
            true;


        document.body.classList.add(
            "resize-mode"
        );
    }
}


startApp();