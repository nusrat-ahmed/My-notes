const table = document.getElementById("notesTable");

const settingsPanel =
    document.getElementById("settingsPanel");

const resizeCheckbox =
    document.getElementById("resizeMode");


/* =====================================
   ADD ROW
===================================== */

function addRow() {

    const tbody =
        table.querySelector("tbody");

    const columnCount =
        table.querySelectorAll("thead th").length;

    const row =
        document.createElement("tr");

    for (let i = 0; i < columnCount; i++) {

        const cell =
            document.createElement("td");

        cell.contentEditable = "true";

        row.appendChild(cell);
    }

    tbody.appendChild(row);

    setupResizeHandles();

    saveData();
}


/* =====================================
   ADD COLUMN
===================================== */

function addColumn() {

    const headerRow =
        table.querySelector("thead tr");

    const newHeader =
        document.createElement("th");

    newHeader.contentEditable = "true";

    newHeader.innerText = "New Column";

    headerRow.appendChild(newHeader);


    const rows =
        table.querySelectorAll("tbody tr");

    rows.forEach(row => {

        const cell =
            document.createElement("td");

        cell.contentEditable = "true";

        row.appendChild(cell);

    });

    setupResizeHandles();

    saveData();
}


/* =====================================
   DELETE ROW
===================================== */

function deleteRow() {

    const tbody =
        table.querySelector("tbody");

    if (tbody.rows.length > 1) {

        tbody.deleteRow(
            tbody.rows.length - 1
        );

        setupResizeHandles();

        saveData();

    } else {

        alert(
            "কমপক্ষে ১টি Row রাখতে হবে।"
        );
    }
}


/* =====================================
   DELETE COLUMN
===================================== */

function deleteColumn() {

    const headerRow =
        table.querySelector("thead tr");

    const columnCount =
        headerRow.cells.length;

    if (columnCount > 1) {

        headerRow.deleteCell(
            columnCount - 1
        );

        const rows =
            table.querySelectorAll("tbody tr");

        rows.forEach(row => {

            row.deleteCell(
                columnCount - 1
            );

        });

        setupResizeHandles();

        saveData();

    } else {

        alert(
            "কমপক্ষে ১টি Column রাখতে হবে।"
        );
    }
}


/* =====================================
   SETTINGS OPEN / CLOSE
===================================== */

function toggleSettings() {

    settingsPanel.classList.toggle("show");
}


/* =====================================
   RESIZE MODE ON / OFF
===================================== */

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


/* =====================================
   SAVE DATA
===================================== */

function saveData() {

    localStorage.setItem(
        "rashidNotesTable",
        table.innerHTML
    );
}


/* =====================================
   LOAD DATA
===================================== */

function loadData() {

    const savedData =
        localStorage.getItem(
            "rashidNotesTable"
        );

    if (savedData) {

        table.innerHTML =
            savedData;
    }


    const savedResizeMode =
        localStorage.getItem(
            "rashidResizeMode"
        );


    if (savedResizeMode === "true") {

        resizeCheckbox.checked = true;

        document.body.classList.add(
            "resize-mode"
        );
    }
}


/* =====================================
   RESIZE HANDLES
===================================== */

function setupResizeHandles() {


    /* Remove old handles */

    table
        .querySelectorAll(
            ".column-resizer, .row-resizer"
        )
        .forEach(handle => {

            handle.remove();

        });


    /* =================================
       COLUMN RESIZE
    ================================= */

    const headers =
        table.querySelectorAll(
            "thead th"
        );


    headers.forEach(
        (header, columnIndex) => {

            const handle =
                document.createElement("span");

            handle.className =
                "column-resizer";

            header.appendChild(handle);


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
                        event.clientX - startX;


                    let newWidth =
                        startWidth + difference;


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
                            row.cells[columnIndex];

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


                    saveData();
                }
            );


            handle.addEventListener(
                "pointercancel",
                function () {

                    handle.classList.remove(
                        "active"
                    );

                }
            );

        }
    );


    /* =================================
       ROW RESIZE
    ================================= */

    const rows =
        table.querySelectorAll(
            "tbody tr"
        );


    rows.forEach(row => {

        const firstCell =
            row.cells[0];

        if (!firstCell) return;


        const handle =
            document.createElement("span");

        handle.className =
            "row-resizer";

        firstCell.appendChild(handle);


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
                    event.clientY - startY;


                let newHeight =
                    startHeight + difference;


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


                saveData();
            }
        );


        handle.addEventListener(
            "pointercancel",
            function () {

                handle.classList.remove(
                    "active"
                );

            }
        );

    });
}


/* =====================================
   AUTO SAVE
===================================== */

table.addEventListener(
    "input",
    function () {

        saveData();

    }
);


/* =====================================
   EXCEL BACKUP
===================================== */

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
        "Rashid Notes"
    );


    const today =
        new Date()
            .toISOString()
            .split("T")[0];


    const fileName =
        `Rashid_Notes_${today}.xlsx`;


    XLSX.writeFile(
        workbook,
        fileName
    );
}


/* =====================================
   PRINT
===================================== */

function printTable() {

    window.print();
}


/* =====================================
   START
===================================== */

loadData();

setupResizeHandles();