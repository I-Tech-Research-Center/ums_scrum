// src/components/DataTable.js
import React, { useEffect, useRef } from "react";
import $ from "jquery";
import "datatables.net-bs5";
import "datatables.net-responsive-bs5";
import "bootstrap/dist/css/bootstrap.min.css";
import "datatables.net-bs5/css/dataTables.bootstrap5.min.css";
import "datatables.net-responsive-bs5/css/responsive.bootstrap5.min.css";
import "../styles/DataTableCustom.css";

const DataTable = ({
  id = "myTable",
  columns = [],
  data = [],
  columnKeys = {},
  onStatusToggle,
  onEnrollmentClick,
  onShowCourses,
}) => {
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
      columns: columns.map((col) => {
        // ✅ Account Status Column → Button
        if (col === "Account Status") {
          return {
            data: null,
            render: function (rowData) {
              const status = rowData[columnKeys[col] || "status"];
              const id = rowData[columnKeys["ID"] || "id"];
              const btnClass = status === "active" ? "btn-success" : "btn-danger";
              const btnText = status === "active" ? "Active" : "Blocked";
              return `<button class="btn btn-sm ${btnClass} status-btn" data-id="${id}" data-status="${status}">${btnText}</button>`;
            },
          };
        }

        // ✅ Enrollment Column → Assign Course Button
        if (col === "Enrollment") {
          return {
            data: null,
            render: function (rowData) {
              const id = rowData[columnKeys["ID"] || "id"];
              return `<button class="btn btn-sm btn-primary enroll-btn" data-id="${id}">Assign Course</button>`;
            },
          };
        }

        // ✅ Courses Assigned Column → Button using course_count from backend
        if (col === "Courses Assigned") {
          return {
            data: null,
            render: function (rowData) {
              const id = rowData[columnKeys["ID"] || "id"];
              const count = rowData[columnKeys[col] || "course_count"] || 0;
              return `<button class="btn btn-info btn-sm courses-btn" data-id="${id}">${
                count > 0 ? count + " course(s)" : "Not assigned"
              }</button>`;
            },
          };
        }

        // ✅ Default: use columnKeys mapping
        return { data: columnKeys[col] || col.toLowerCase().replace(/\s+/g, "_") };
      }),
      language: {
        search: "_INPUT_",
        searchPlaceholder: "🔍 Search records...",
        paginate: { previous: "Prev", next: "Next" },
        lengthMenu: "Show _MENU_ entries",
      },
    });

    // ✅ Handle Account Status button click
    $(tableRef.current).on("click", ".status-btn", function () {
      const id = $(this).data("id");
      const status = $(this).data("status");
      if (onStatusToggle) onStatusToggle(id, status);
    });

    // ✅ Handle Enrollment button click
    $(tableRef.current).on("click", ".enroll-btn", function () {
      const id = $(this).data("id");
      if (onEnrollmentClick) onEnrollmentClick(id);
    });

    // ✅ Handle Courses Assigned click
    $(tableRef.current).on("click", ".courses-btn", function () {
      const id = $(this).data("id");
      const teacher = data.find((t) => t.id === id);
      if (teacher && onShowCourses) onShowCourses(id, teacher.courses); // pass full courses array
    });

    return () => {
      $(tableRef.current).off("click", ".status-btn");
      $(tableRef.current).off("click", ".enroll-btn");
      $(tableRef.current).off("click", ".courses-btn");
    };
  }, [data, columns, columnKeys, onStatusToggle, onEnrollmentClick, onShowCourses]);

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
