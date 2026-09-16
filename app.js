const table = document.getElementById("notesTable");


// =========================
// ADD ROW
// =========================

function addRow() {

    const tbody = table.querySelector("tbody");
    const columnCount = table.querySelectorAll("thead th").length;

    const row = document.createElement("tr");

    for (let i = 0; i < columnCount; i++) {

        const cell = document.createElement("td");

        cell.contentEditable = "true";

        row.appendChild(cell);
    }

    tbody.appendChild(row);

    saveData();
}


// =========================
// ADD COLUMN
// =========================

function addColumn() {

    const headerRow = table.querySelector("thead tr");

    const newHeader = document.createElement("th");

    newHeader.contentEditable = "true";

    newHeader.innerText = "New Column";

    headerRow.appendChild(newHeader);


    const rows = table.querySelectorAll("tbody tr");

    rows.forEach(row => {

        const cell = document.createElement("td");

        cell.contentEditable = "true";

        row.appendChild(cell);

    });

    saveData();
}


// =========================
// DELETE ROW
// =========================

function deleteRow() {

    const tbody = table.querySelector("tbody");

    if (tbody.rows.length > 1) {

        tbody.deleteRow(tbody.rows.length - 1);

        saveData();

    } else {

        alert("কমপক্ষে ১টি Row রাখতে হবে।");

    }
}


// =========================
// DELETE COLUMN
// =========================

function deleteColumn() {

    const headerRow = table.querySelector("thead tr");

    const columnCount = headerRow.cells.length;

    if (columnCount > 1) {

        headerRow.deleteCell(columnCount - 1);


        const rows = table.querySelectorAll("tbody tr");

        rows.forEach(row => {

            row.deleteCell(columnCount - 1);

        });

        saveData();

    } else {

        alert("কমপক্ষে ১টি Column রাখতে হবে।");

    }
}


// =========================
// SAVE DATA
// =========================

function saveData() {

    localStorage.setItem(
        "rashidNotesTable",
        table.innerHTML
    );
}


// =========================
// LOAD SAVED DATA
// =========================

function loadData() {

    const savedData = localStorage.getItem(
        "rashidNotesTable"
    );

    if (savedData) {

        table.innerHTML = savedData;

    }
}


// =========================
// AUTO SAVE WHEN TYPING
// =========================

table.addEventListener("input", function () {

    saveData();

});


// Load saved data when app opens
loadData();