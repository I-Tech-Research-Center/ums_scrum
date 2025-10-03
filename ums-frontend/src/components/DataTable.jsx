// src/components/DataTable.js
import React, { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom"; // ✅ import useNavigate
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
  const navigate = useNavigate(); // ✅ initialize navigate

  useEffect(() => {
    if (!tableRef.current) return;

    // Destroy previous instance if exists
    if ($.fn.DataTable.isDataTable(tableRef.current)) {
      $(tableRef.current).DataTable().destroy();
    }

    $(tableRef.current).DataTable({
      responsive: true,
      pageLength: 5,
      lengthMenu: [5, 10, 25, 50],
      data: data,
      columns: columns.map((col) => {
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

        if (col === "Enrollment") {
          return {
            data: null,
            render: function (rowData) {
              const id = rowData[columnKeys["ID"] || "id"];
              // Render a link-styled button
              return `<a href="/assign-course/${id}" class="btn btn-sm btn-primary enroll-btn" data-id="${id}">Assign Course</a>`;
            },
          };
        }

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

        return { data: columnKeys[col] || col.toLowerCase().replace(/\s+/g, "_") };
      }),
      language: {
        search: "_INPUT_",
        searchPlaceholder: "🔍 Search records...",
        paginate: { previous: "Prev", next: "Next" },
        lengthMenu: "Show _MENU_ entries",
      },
    });

    // Account Status
    $(tableRef.current).on("click", ".status-btn", function () {
      const id = $(this).data("id");
      const status = $(this).data("status");
      if (onStatusToggle) onStatusToggle(id, status);
    });

    // Enrollment → intercept link clicks to prevent page reload
    $(tableRef.current).on("click", ".enroll-btn", function (e) {
      e.preventDefault(); // ✅ prevent full page reload
      const id = $(this).data("id");
      if (onEnrollmentClick) onEnrollmentClick(id);
      else navigate(`/assign-course/${id}`); // ✅ navigate declaratively
    });

    // Courses Assigned
    $(tableRef.current).on("click", ".courses-btn", function () {
      const id = $(this).data("id");
      const teacher = data.find((t) => t.id === id);
      if (teacher && onShowCourses) onShowCourses(id, teacher.courses);
    });

    return () => {
      $(tableRef.current).off("click", ".status-btn");
      $(tableRef.current).off("click", ".enroll-btn");
      $(tableRef.current).off("click", ".courses-btn");
    };
  }, [data, columns, columnKeys, onStatusToggle, onEnrollmentClick, onShowCourses, navigate]);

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
