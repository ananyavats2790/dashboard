import { useState, useEffect } from "react";
import { useBackend, type IReport } from "../context/backendContext";
import * as XLSX from "xlsx";
import { saveAs } from "file-saver";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
// Make sure you define this interface

const Reports = () => {
  const { getAllReports, deleteReport } = useBackend();
  const [reports, setReports] = useState<IReport[]>([]);
  const [selectedReports, setSelectedReports] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState("All");
  const [originFilter, setOriginFilter] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      const data = await getAllReports();
      if (data) {
        setReports(data);
      }
    };
    fetchReports();
  }, [getAllReports]);

  const toggleSelect = (reportId: string) => {
    setSelectedReports((prev) =>
      prev.includes(reportId)
        ? prev.filter((id) => id !== reportId)
        : [...prev, reportId]
    );
  };

  const filteredReports = reports.filter((r) => {
    const matchesStatus = statusFilter === "All" || r.status === statusFilter;
    const matchesOrigin = originFilter === "All" || r.origin === originFilter;
    const matchesSearch = r.reportId
      .toLowerCase()
      .includes(searchTerm.toLowerCase());
    return matchesStatus && matchesOrigin && matchesSearch;
  });
  // Export to Excel
  const handleExportExcel = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredReports);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Reports");
    const excelBuffer = XLSX.write(workbook, {
      bookType: "xlsx",
      type: "array",
    });
    const data = new Blob([excelBuffer], { type: "application/octet-stream" });
    saveAs(data, "reports.xlsx");
  };

  // Export to CSV
  const handleExportCSV = () => {
    const worksheet = XLSX.utils.json_to_sheet(filteredReports);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    saveAs(blob, "reports.csv");
  };

  // Export to PDF
  const handleExportPDF = () => {
    const doc = new jsPDF();
    const tableColumn = [
      "Report ID",
      "Borrower ID",
      "Created At",
      "Status",
      "Origin",
      "Updated At",
    ];
    const tableRows = filteredReports.map((report) => [
      report.reportId,
      report.borrowerId,
      new Date(report.createdAt).toLocaleDateString("en-GB"),
      report.status,
      report.origin,
      new Date(report.updatedAt).toLocaleDateString("en-GB"),
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
    });

    doc.save("reports.pdf");
  };
  const handleDeleteSelected = async () => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${selectedReports.length} report(s)?`
    );
    if (!confirmed) return;

    const updatedReports = [...reports];

    for (const reportId of selectedReports) {
      const success = await deleteReport(reportId);
      if (success) {
        const index = updatedReports.findIndex((r) => r.reportId === reportId);
        if (index > -1) {
          updatedReports.splice(index, 1);
        }
      }
    }

    setReports(updatedReports);
    setSelectedReports([]);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-10">
      <div className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-800 mb-6">
          Reports Management
        </h1>

        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-700">Reports List</h2>
          <span className="text-sm text-gray-500">
            Total Reports: {filteredReports.length}
          </span>
        </div>

        {/* Filters */}
        <div className="grid grid-cols-5 gap-3 mb-4">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="border border-gray-300 p-2 rounded text-sm"
          >
            <option value="All">All Status</option>
            <option value="Open">Open</option>
            <option value="Under Inv.">Under Inv.</option>
            <option value="Escalated">Escalated</option>
            <option value="Resolved/Closed">Resolved/Closed</option>
          </select>

          <select
            value={originFilter}
            onChange={(e) => setOriginFilter(e.target.value)}
            className="border border-gray-300 p-2 rounded text-sm"
          >
            <option value="All">All Origins</option>
            <option value="Manual">Manual</option>
            <option value="System">System</option>
          </select>

          <input
            type="date"
            className="border border-gray-300 p-2 rounded text-sm"
          />
          <input
            type="date"
            className="border border-gray-300 p-2 rounded text-sm"
          />
          <button
            onClick={() => {
              setStatusFilter("All");
              setOriginFilter("All");
              setSearchTerm("");
              setSelectedReports([]);
            }}
            className="bg-gray-100 text-gray-700 px-4 py-2 rounded text-sm"
          >
            Reset Filters
          </button>
        </div>

        {/* Search and Actions */}
        <div className="flex justify-between items-center mb-4">
          <input
            type="text"
            placeholder="Search by Report ID..."
            className="border border-gray-300 p-2 rounded text-sm w-1/3"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <div className="flex gap-2">
            {selectedReports.length > 0 && (
              <button
                onClick={handleDeleteSelected}
                className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm"
              >
                Delete ({selectedReports.length})
              </button>
            )}
            <button
              onClick={handleExportExcel}
              className="bg-green-100 text-green-700 px-3 py-1 rounded text-sm"
            >
              Export Excel
            </button>
            <button
              onClick={handleExportPDF}
              className="bg-red-100 text-red-700 px-3 py-1 rounded text-sm"
            >
              Export PDF
            </button>
            <button
              onClick={handleExportCSV}
              className="bg-blue-100 text-blue-700 px-3 py-1 rounded text-sm"
            >
              Export CSV
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="overflow-y-auto border border-gray-200 rounded-lg max-h-[420px]">
          <table className="min-w-full bg-white border border-gray-300 rounded-lg">
            <thead className="bg-gray-100 text-gray-600 text-sm sticky top-0 z-10">
              <tr>
                <th className="p-3 text-left">
                  <input type="checkbox" disabled />
                </th>
                <th className="p-3 text-left border">Report ID</th>
                <th className="p-3 text-left border">Borrower ID</th>
                <th className="p-3 text-left border">Created At</th>
                <th className="p-3 text-left border">Status</th>
                <th className="p-3 text-left border">Origin</th>
                <th className="p-3 text-left border">Updated At</th>
              </tr>
            </thead>
            <tbody>
              {filteredReports.map((report) => (
                <tr
                  key={report.reportId}
                  className="border-t text-sm text-gray-700 hover:bg-gray-50"
                >
                  <td className="p-3 border">
                    <input
                      type="checkbox"
                      checked={selectedReports.includes(report.reportId)}
                      onChange={() => toggleSelect(report.reportId)}
                    />
                  </td>
                  <td className="border p-3 text-blue-600 cursor-pointer hover:underline">
                    {report.reportId}
                  </td>
                  <td className="border p-3">{report.borrowerId}</td>
                  <td className="border p-3">
                    {new Date(report.createdAt).toLocaleDateString("en-GB", {
                      year: "2-digit",
                      month: "2-digit",
                      day: "2-digit",
                    })}
                  </td>
                  <td className="border p-3">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-xs">
                      {report.status}
                    </span>
                  </td>
                  <td className="border p-3">
                    <span
                      className={`px-2 py-1 rounded-full text-xs ${
                        report.origin === "System"
                          ? "bg-red-100 text-red-800"
                          : "bg-purple-100 text-purple-800"
                      }`}
                    >
                      {report.origin}
                    </span>
                  </td>

                  <td className="border p-3">
                    {new Date(report.updatedAt).toLocaleDateString("en-GB", {
                      year: "2-digit",
                      month: "2-digit",
                      day: "2-digit",
                    })}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Reports;
