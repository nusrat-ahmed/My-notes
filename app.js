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

const pageFontSize =
    document.getElementById("pageFontSize");

const columnWidthSelect =
    document.getElementById("columnWidthSelect");

const rowHeightSelect =
    document.getElementById("rowHeightSelect");


let pages = [];

let currentPageId = null;

let selectedCell = null;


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
   CLEAN TABLE HTML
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


    clone
        .querySelectorAll(
            ".cell-selected"
        )
        .forEach(cell => {

            cell.classList.remove(
                "cell-selected"
            );

        });


    return clone.innerHTML;
}


/* =========================================
   DEFAULT PAGE
========================================= */

function createDefaultPage() {

    return {

        id: createId(),

        title: "Page 1",

        tableHTML:
            getCleanTableHTML(),

        fontSize: 16,

        columnWidth: 120,

        rowHeight: 45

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


            if (
                !Array.isArray(pages) ||
                pages.length === 0
            ) {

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

        const oldTable =
            localStorage.getItem(
                "rashidNotesTable"
            );


        if (oldTable) {

            table.innerHTML =
                oldTable;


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
                        getCleanTableHTML(),

                    fontSize: 16,

                    columnWidth: 120,

                    rowHeight: 45

                }

            ];

        } else {

            pages = [
                createDefaultPage()
            ];

        }

    }


    pages.forEach(page => {

        if (!page.fontSize) {

            page.fontSize = 16;

        }


        if (!page.columnWidth) {

            page.columnWidth = 120;

        }


        if (!page.rowHeight) {

            page.rowHeight = 45;

        }

    });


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


    savePages();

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
   GET CURRENT PAGE
========================================= */

function getCurrentPage() {

    return pages.find(
        page =>
            page.id === currentPageId
    );
}


/* =========================================
   SAVE CURRENT PAGE
========================================= */

function saveCurrentPage() {

    const page =
        getCurrentPage();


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
        getCurrentPage();


    if (!page) return;


    table.innerHTML =
        page.tableHTML;


    pageTitle.value =
        page.title;


    if (!page.fontSize) {

        page.fontSize = 16;
    }


    if (!page.columnWidth) {

        page.columnWidth = 120;
    }


    if (!page.rowHeight) {

        page.rowHeight = 45;
    }


    applyPageFontSize(
        page.fontSize
    );


    applyColumnWidth(
        page.columnWidth
    );


    applyRowHeight(
        page.rowHeight
    );


    pageFontSize.value =
        String(page.fontSize);


    columnWidthSelect.value =
        String(page.columnWidth);


    rowHeightSelect.value =
        String(page.rowHeight);


    selectedCell = null;


    setupResizeHandles();

    renderPages();

    updateBoldButton();
}


/* =========================================
   RENDER PAGES
========================================= */

function renderPages() {

    pagesList.innerHTML = "";


    pages.forEach(page => {

        const item =
            document.createElement(
                "div"
            );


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
            document.createElement(
                "div"
            );


        name.className =
            "page-name";


        name.textContent =
            "📄 " + page.title;


        const deleteButton =
            document.createElement(
                "button"
            );


        deleteButton.className =
            "page-delete";


        deleteButton.textContent =
            "×";


        deleteButton.title =
            "Delete Page";


        deleteButton.onclick =
            function(event) {

                event.stopPropagation();

                deletePage(page.id);

            };


        item.appendChild(name);

        item.appendChild(
            deleteButton
        );


        item.onclick =
            function() {

                switchPage(page.id);

            };


        pagesList.appendChild(item);

    });
}


/* =========================================
   SWITCH PAGE
========================================= */

function switchPage(pageId) {

    if (
        pageId === currentPageId
    ) {

        return;
    }


    saveCurrentPage();


    currentPageId =
        pageId;


    savePages();

    loadCurrentPage();
}


/* =========================================
   CREATE NEW PAGE
========================================= */

function createNewPage() {

    saveCurrentPage();


    const newPage = {

        id: createId(),

        title:
            "Page " +
            (pages.length + 1),

        tableHTML:
            createEmptyTableHTML(),

        fontSize: 16,

        columnWidth: 120,

        rowHeight: 45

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

    if (
        pages.length <= 1
    ) {

        alert(
            "কমপক্ষে ১টি Page রাখতে হবে।"
        );

        return;
    }


    const page =
        pages.find(
            p =>
                p.id === pageId
        );


    if (!page) return;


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


    if (
        pageId === currentPageId
    ) {

        currentPageId =
            pages[
                pages.length - 1
            ].id;

    }


    savePages();

    loadCurrentPage();
}


/* =========================================
   PAGE TITLE
========================================= */

function changePageTitle() {

    const page =
        getCurrentPage();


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
        table.querySelector(
            "tbody"
        );


    const columnCount =
        table.querySelectorAll(
            "thead th"
        ).length;


    const page =
        getCurrentPage();


    if (!page) return;


    const row =
        document.createElement(
            "tr"
        );


    row.style.height =
        page.rowHeight + "px";


    for (
        let i = 0;
        i < columnCount;
        i++
    ) {

        const cell =
            document.createElement(
                "td"
            );


        cell.contentEditable =
            "true";


        cell.style.height =
            page.rowHeight + "px";


        cell.style.width =
            page.columnWidth + "px";


        cell.style.minWidth =
            page.columnWidth + "px";


        cell.style.fontSize =
            page.fontSize + "px";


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


    const page =
        getCurrentPage();


    if (!page) return;


    const newHeader =
        document.createElement(
            "th"
        );


    newHeader.contentEditable =
        "true";


    newHeader.innerText =
        "New Column";


    newHeader.style.width =
        page.columnWidth + "px";


    newHeader.style.minWidth =
        page.columnWidth + "px";


    newHeader.style.fontSize =
        page.fontSize + "px";


    headerRow.appendChild(
        newHeader
    );


    const rows =
        table.querySelectorAll(
            "tbody tr"
        );


    rows.forEach(row => {

        const cell =
            document.createElement(
                "td"
            );


        cell.contentEditable =
            "true";


        cell.style.width =
            page.columnWidth + "px";


        cell.style.minWidth =
            page.columnWidth + "px";


        cell.style.height =
            page.rowHeight + "px";


        cell.style.fontSize =
            page.fontSize + "px";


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


    if (
        tbody.rows.length <= 1
    ) {

        alert(
            "কমপক্ষে ১টি Row রাখতে হবে।"
        );

        return;
    }


    tbody.deleteRow(
        tbody.rows.length - 1
    );


    setupResizeHandles();

    saveCurrentPage();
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


    if (
        columnCount <= 1
    ) {

        alert(
            "কমপক্ষে ১টি Column রাখতে হবে।"
        );

        return;
    }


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
}


/* =========================================
   COLUMN WIDTH
========================================= */

function changeColumnWidth() {

    const width =
        parseInt(
            columnWidthSelect.value
        );


    if (isNaN(width)) {

        return;
    }


    const page =
        getCurrentPage();


    if (!page) return;


    page.columnWidth =
        width;


    applyColumnWidth(width);

    setupResizeHandles();

    saveCurrentPage();
}


/* =========================================
   APPLY COLUMN WIDTH
========================================= */

function applyColumnWidth(width) {

    const cells =
        table.querySelectorAll(
            "th, td"
        );


    cells.forEach(cell => {

        cell.style.width =
            width + "px";


        cell.style.minWidth =
            width + "px";

    });
}


/* =========================================
   ROW HEIGHT
========================================= */

function changeRowHeight() {

    const height =
        parseInt(
            rowHeightSelect.value
        );


    if (isNaN(height)) {

        return;
    }


    const page =
        getCurrentPage();


    if (!page) return;


    page.rowHeight =
        height;


    applyRowHeight(height);

    setupResizeHandles();

    saveCurrentPage();
}


/* =========================================
   APPLY ROW HEIGHT
========================================= */

function applyRowHeight(height) {

    const rows =
        table.querySelectorAll(
            "tr"
        );


    rows.forEach(row => {

        row.style.height =
            height + "px";


        Array.from(
            row.cells
        ).forEach(cell => {

            cell.style.height =
                height + "px";

        });

    });
}


/* =========================================
   PAGE FONT
========================================= */

function changePageFontSize() {

    const size =
        parseInt(
            pageFontSize.value
        );


    if (isNaN(size)) {

        return;
    }


    const page =
        getCurrentPage();


    if (!page) return;


    page.fontSize =
        size;


    applyPageFontSize(size);

    saveCurrentPage();
}


/* =========================================
   APPLY PAGE FONT
========================================= */

function applyPageFontSize(size) {

    const cells =
        table.querySelectorAll(
            "th, td"
        );


    cells.forEach(cell => {

        cell.style.fontSize =
            size + "px";

    });


    pageFontSize.value =
        String(size);
}


/* =========================================
   SELECT CELL
========================================= */

function selectCell(cell) {

    if (!cell) return;


    table
        .querySelectorAll(
            ".cell-selected"
        )
        .forEach(item => {

            item.classList.remove(
                "cell-selected"
            );

        });


    selectedCell =
        cell;


    cell.classList.add(
        "cell-selected"
    );


    updateBoldButton();
}


/* =========================================
   CELL CLICK
========================================= */

table.addEventListener(
    "pointerdown",
    function(event) {

        const cell =
            event.target.closest(
                "td, th"
            );


        if (!cell) return;


        if (
            event.target.classList.contains(
                "column-resizer"
            ) ||
            event.target.classList.contains(
                "row-resizer"
            )
        ) {

            return;
        }


        selectCell(cell);

    }
);


/* =========================================
   BOLD
========================================= */

function toggleBold() {

    if (!selectedCell) {

        alert(
            "প্রথমে যে cell-এর লেখা Bold করতে চান, সেই cell-এ click/tap করুন।"
        );

        return;
    }


    const current =
        window.getComputedStyle(
            selectedCell
        ).fontWeight;


    if (
        current === "700" ||
        current === "bold"
    ) {

        selectedCell.style.fontWeight =
            "normal";

    } else {

        selectedCell.style.fontWeight =
            "bold";

    }


    updateBoldButton();

    saveCurrentPage();
}


/* =========================================
   BOLD BUTTON
========================================= */

function updateBoldButton() {

    const boldButton =
        document.querySelector(
            ".bold-button"
        );


    if (!boldButton) return;


    if (!selectedCell) {

        boldButton.classList.remove(
            "active"
        );

        return;
    }


    const weight =
        window.getComputedStyle(
            selectedCell
        ).fontWeight;


    if (
        weight === "700" ||
        weight === "bold"
    ) {

        boldButton.classList.add(
            "active"
        );

    } else {

        boldButton.classList.remove(
            "active"
        );

    }
}


/* =========================================
   A+ / A-
========================================= */

function changeFontSize(amount) {

    if (!selectedCell) {

        alert(
            "প্রথমে যে cell-এর লেখা বড়/ছোট করতে চান, সেই cell-এ click/tap করুন।"
        );

        return;
    }


    let currentSize =
        parseInt(
            window.getComputedStyle(
                selectedCell
            ).fontSize
        );


    if (isNaN(currentSize)) {

        currentSize = 16;
    }


    let newSize =
        currentSize + amount;


    if (newSize < 8) {

        newSize = 8;
    }


    if (newSize > 72) {

        newSize = 72;
    }


    selectedCell.style.fontSize =
        newSize + "px";


    saveCurrentPage();
}


function decreaseFontSize() {

    changeFontSize(-2);
}


function increaseFontSize() {

    changeFontSize(2);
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
   RESIZE HANDLES
========================================= */

function setupResizeHandles() {

    table
        .querySelectorAll(
            ".column-resizer, .row-resizer"
        )
        .forEach(handle =>
            handle.remove()
        );


    /* COLUMN RESIZER */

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
                function(event) {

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
                function(event) {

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


                    if (
                        newWidth < 60
                    ) {

                        newWidth = 60;
                    }


                    const page =
                        getCurrentPage();


                    if (page) {

                        page.columnWidth =
                            Math.round(
                                newWidth
                            );

                    }


                    const cells =
                        table.querySelectorAll(
                            `tr > *:nth-child(${columnIndex + 1})`
                        );


                    cells.forEach(cell => {

                        cell.style.width =
                            newWidth + "px";


                        cell.style.minWidth =
                            newWidth + "px";

                    });

                }
            );


            handle.addEventListener(
                "pointerup",
                function(event) {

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


                    const page =
                        getCurrentPage();


                    if (page) {

                        const option =
                            Array.from(
                                columnWidthSelect.options
                            ).find(
                                item =>
                                    parseInt(
                                        item.value
                                    ) ===
                                    Math.round(
                                        page.columnWidth
                                    )
                            );


                        if (option) {

                            columnWidthSelect.value =
                                option.value;

                        } else {

                            columnWidthSelect.value =
                                "";

                        }

                    }


                    saveCurrentPage();

                }
            );

        }
    );


    /* ROW RESIZER */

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
            function(event) {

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
            function(event) {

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


                if (
                    newHeight < 35
                ) {

                    newHeight = 35;
                }


                const page =
                    getCurrentPage();


                if (page) {

                    page.rowHeight =
                        Math.round(
                            newHeight
                        );

                }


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
            function(event) {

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


                const page =
                    getCurrentPage();


                if (page) {

                    const option =
                        Array.from(
                            rowHeightSelect.options
                        ).find(
                            item =>
                                parseInt(
                                    item.value
                                ) ===
                                Math.round(
                                    page.rowHeight
                                )
                        );


                    if (option) {

                        rowHeightSelect.value =
                            option.value;

                    } else {

                        rowHeightSelect.value =
                            "";

                    }

                }


                saveCurrentPage();

            }
        );

    });
}


/* =========================================
   AUTO SAVE
========================================= */

table.addEventListener(
    "input",
    function() {

        saveCurrentPage();

    }
);


/* =========================================
   EXCEL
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
        (
            pageTitle.value ||
            "Rashid Notes"
        ).substring(
            0,
            31
        )
    );


    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const safeTitle =
        (
            pageTitle.value ||
            "Rashid_Notes"
        )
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
   PRINT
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