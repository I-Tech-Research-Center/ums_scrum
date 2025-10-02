// src/components/DataTable.js
import React, { useEffect, useRef } from "react";
import $ from "jquery";
import "datatables.net-bs5";
import "datatables.net-responsive-bs5";
import "bootstrap/dist/css/bootstrap.min.css";
import "datatables.net-bs5/css/dataTables.bootstrap5.min.css";
import "datatables.net-responsive-bs5/css/responsive.bootstrap5.min.css";
import "../styles/DataTableCustom.css";

const DataTable = ({ id = "myTable", columns = [], data = [], onStatusToggle }) => {
  const tableRef = useRef();

  useEffect(() => {
    if (!tableRef.current) return;

    // Destroy previous instance if exists
    if ($.fn.DataTable.isDataTable(tableRef.current)) {
      $(tableRef.current).DataTable().destroy();
    }

    // Initialize DataTable
    $(tableRef.current).DataTable({
      responsive: true,
      pageLength: 5,
      lengthMenu: [5, 10, 25, 50],
      data: data,
      columns: columns.map((col, idx) => {
        // Account Status column with button
        if (col === "Account Status") {
          return {
            data: null,
            render: function (rowData) {
              const status = rowData.status;
              const studentId = rowData.id;
              const btnClass = status === "active" ? "btn-success" : "btn-danger";
              const btnText = status === "active" ? "Active" : "Blocked";

              return `<button class="btn btn-sm ${btnClass}" data-id="${studentId}" data-status="${status}">${btnText}</button>`;
            },
          };
        }

        return { data: col.toLowerCase().replace(/\s+/g, "_") };
      }),
      language: {
        search: "_INPUT_",
        searchPlaceholder: "🔍 Search records...",
        paginate: { previous: "Prev", next: "Next" },
        lengthMenu: "Show _MENU_ entries",
      },
    });

    // ✅ Handle Account Status button click
    $(tableRef.current).on("click", "button", function () {
      const studentId = $(this).data("id");
      const status = $(this).data("status");
      if (onStatusToggle) onStatusToggle(studentId, status);
    });

    return () => {
      $(tableRef.current).off("click", "button");
    };
  }, [data, columns, onStatusToggle]);

  return (
    <div className="table-container">
      <table
        ref={tableRef}
        id={id}
        className="table custom-datatable"
        style={{ width: "100%" }}
      >
        <thead>
          <tr>
            {columns.map((col, idx) => (
              <th key={idx}>{col}</th>
            ))}
          </tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>
  );
};

export default DataTable;
