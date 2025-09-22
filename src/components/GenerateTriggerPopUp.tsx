// src/components/GenerateTriggerPopUp.tsx

import React, { useEffect, useState } from "react";
import { useBackend } from "../context/backendContext";

// Define component interfaces
interface Row {
  id: number;
  [key: string]: any;
}
interface Emp {
  EmployeeID: string;
  FirstName: string;
  LastName: string;
}
interface Props {
  isOpen: boolean;
  onClose: () => void;
  initialData: Row[];
  schema: string[];
  workflowType:
    | "CBR Data - Cash Trigger"
    | "CBR Data - Payment Bounce"
    | "Disbursement Mis & Tech Veri - Construction Delay"
    | "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation"
    | "Final Collection"
    | "CERSAI"
    | "DPD 30+";
  triggerId: string | null;
  createCasesFromDisbTechVeri: (cases: any[]) => Promise<any>;
  // props for CERSAI workflow
  createCersaiCases?: (
    file1: File,
    file2: File,
    mappings: {
      Ead: string;
      Lan: string;
      applicationNo: string;
      severity: string;
      personResponsible: string;
    }[]
  ) => Promise<{
    success: boolean;
    message: string;
    caseCount: number;
    createdCases: any[];
    createdReports: any[];
  } | null>;
  cersaiFile1?: File | null;
  cersaiFile2?: File | null;
  createDpdCases?: (
    matchedData: any[],
    mappings: {
      Ead: string;
      Lan: string;
      applicationNo: string;
      severity: string;
      personResponsible: string;
    }[]
  ) => Promise<{
    success: boolean;
    message: string;
    caseCount: number;
    createdCases: any[];
    createdReports: any[];
  } | null>;
  matchCount: number;
}

const SEVERITY_OPTIONS = ["Low", "Medium", "High", "Critical"];

const GenerateTriggerPopUp: React.FC<Props> = ({
  isOpen,
  onClose,
  initialData,
  schema,
  workflowType,
  triggerId,
  createCasesFromDisbTechVeri,
  createCersaiCases,
  cersaiFile1,
  cersaiFile2,
  createDpdCases,
  matchCount,
}) => {
  const {
    getAllEmployees,
    generateCasesFromPopup,
    createCasesFromFinalCollection,
  } = useBackend();
  const [emps, setEmps] = useState<Emp[]>([]);
  const [rows, setRows] = useState<Row[]>([]);
  const [sel, setSel] = useState<Set<number>>(new Set());
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [page, setPage] = useState(1);
  const [pp, setPP] = useState(10);
  const totalPages = Math.max(1, Math.ceil(rows.length / pp));

  useEffect(() => {
    if (isOpen) {
      (async () => setEmps((await getAllEmployees()) || []))();
    }
  }, [isOpen]); // Changed dependency to just isOpen

  useEffect(() => {
    if (isOpen) {
      const shapedData = initialData.map((r, i) => ({
        ...r, // Keep all original data from the backend preview
        id: i,
        PersonResponsible: r.PersonResponsible || "E101",
        Severity: r.Severity || "Low",
        "Loan ID":
          r["Loan ID"] ?? r["App no 1"] ?? r["Application No"] ?? "N/A", // Handle CERSAI's "Application No"
      }));
      setRows(shapedData);
      setSel(new Set(shapedData.map((r) => r.id)));
      setPage(1);
    }
  }, [isOpen, initialData]);

  useEffect(() => {
    if (emps.length > 0 && rows.length > 0) {
      const e101Exists = emps.some((emp) => emp.EmployeeID === "E101");
      if (!e101Exists) {
        setRows((currentRows) =>
          currentRows.map((row) => ({
            ...row,
            PersonResponsible:
              row.PersonResponsible === "E101"
                ? emps[0].EmployeeID
                : row.PersonResponsible,
          }))
        );
      }
    }
  }, [emps, rows]); // depends on rows to run after they are set

  if (!isOpen) return null;

  const pageRows = rows.slice((page - 1) * pp, page * pp);
  const toggleRow = (id: number) => {
    const s = new Set(sel);
    s.has(id) ? s.delete(id) : s.add(id);
    setSel(s);
  };
  const toggleAllOnPage = (checked: boolean) => {
    const s = new Set(sel);
    rows.forEach((r) => (checked ? s.add(r.id) : s.delete(r.id)));
    setSel(s);
  };
  const changeHandler = (id: number, field: string, value: string) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: value } : row))
    );
  };

  const handleGenerateCases = async () => {
    setIsSubmitting(true);
    const selectedRows = rows.filter((r) => sel.has(r.id));
    if (selectedRows.length === 0) {
      alert("Please select at least one record.");
      setIsSubmitting(false);
      return;
    }

    try {
      let response;
      // if (workflowType.includes("Disbursement Mis & Tech Veri")) {
      //   // Call the NEW, DEDICATED function
      //   response = await createCasesFromDisbTechVeri(
      //     selectedRows.map((row) => ({ ...row, triggerID: triggerId }))
      //   );
      // }
      if (workflowType.includes("Disbursement Mis & Tech Veri")) {
        const payload = selectedRows.map((row) => ({
          ...row,
          triggerID: triggerId,
        }));

        // ✅ Debug log for this specific workflow
        console.log("=== [DEBUG] Payload for createCasesFromDisbTechVeri ===");
        console.table(payload); // nice table format
        console.log("Full Payload Data:", JSON.stringify(payload, null, 2));

        response = await createCasesFromDisbTechVeri(payload);
      } else if (workflowType === "Final Collection") {
        // Prepare payload for the 'Final Collection' workflow
        const mappings = selectedRows.map((row) => ({
          appNo: row["App no 1"],
          severity: row.Severity,
          personResponsible: row.PersonResponsible,
        }));
        response = await createCasesFromFinalCollection(mappings, initialData);
      } else if (workflowType === "CERSAI") {
        // Added CERSAI condition
        if (!createCersaiCases || !cersaiFile1 || !cersaiFile2) {
          alert(
            "CERSAI case creation function or files are missing. Please try again or contact support."
          );
          setIsSubmitting(false);
          return;
        }
        const mappings = selectedRows.map((row) => ({
          Ead: row["Exposure at Deafult (EAD)"],
          Lan: row["LAN No"],
          applicationNo: row["Application No"], // Use the "Application No" from preview data
          severity: row.Severity,
          personResponsible: row.PersonResponsible,
        }));
        response = await createCersaiCases(cersaiFile1, cersaiFile2, mappings);
      } else if (workflowType === "DPD 30+") {
        if (!createDpdCases) {
          alert("DPD 30+ case creation function is missing.");
          setIsSubmitting(false);
          return;
        }
        // Create mappings payload from the selected rows in the popup
        const mappings = selectedRows.map((row) => ({
          Ead: row["Exposure at Deafult (EAD)"],
          Lan: row["LAN No"],
          applicationNo: row["Application No"], // The preview data contains "Application No"
          severity: row.Severity,
          personResponsible: row.PersonResponsible,
        }));
        // Call the creation function, passing the selected data and mappings
        response = await createDpdCases(selectedRows, mappings);
      } else {
        // Prepare payload for other workflows
        const casesToGenerate = selectedRows.map((row) => ({
          LoanID: row["Loan ID"],
          CustomerID:
            row["Customer Id"] && row["Customer Id"] !== "undefined"
              ? row["Customer Id"]
              : "UNKNOWN", // fallback
          Ead: row["EAD_Value"] || "", // Pass EAD as string
          PersonResponsible: row.PersonResponsible,
          Severity: row.Severity,
          State: row.State && row.State !== "N/A" ? row.State : "", // ✅ Add State
          Branch: row.Branch && row.Branch !== "N/A" ? row.Branch : "", // ✅ Add Branch
          triggerID: triggerId,
          // LoanID: row["Loan ID"],
          // CustomerID:
          //   row["Customer Id"] && row["Customer Id"] !== "undefined"
          //     ? row["Customer Id"]
          //     : "UNKNOWN", // fallback // Ensures empty string if missing
          // Ead: row["EAD_Value"] || "", // Pass EAD as string
          // PersonResponsible: row.PersonResponsible,
          // Severity: row.Severity,
          // triggerID: triggerId,
          // LoanID: row["Loan ID"],
          // CustomerID: row["Customer Id"],
          // PersonResponsible: row.PersonResponsible,
          // Severity: row.Severity,
          // triggerID: triggerId,
          // // Ead:EAD_Value,
        }));
        console.log(
          "[DEBUG] Payload sent to generateCasesFromPopup:",
          casesToGenerate
        );
        response = await generateCasesFromPopup(casesToGenerate);
      }

      if (response?.success) {
        alert(response.message || "Cases generated successfully!");
        onClose();
      } else {
        throw new Error(
          response?.message || "API call failed or did not return success."
        );
      }
    } catch (error: any) {
      // Explicitly type error as 'any' for better error handling
      console.error("Failed to generate cases:", error);
      alert(
        `An error occurred while generating cases: ${error.message || error}`
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-70 p-4">
      <div className="bg-white rounded-lg shadow-2xl w-full max-w-7xl h-[90vh] flex flex-col">
        <div className="flex justify-between items-center p-6 pb-4 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-800">
            Review & Generate Cases
          </h2>
          <div className="flex items-center space-x-3">
            <span className="text-base text-gray-700">
              Page {page} of {totalPages}
            </span>
            <select
              value={pp}
              onChange={(e) => {
                setPP(Number(e.target.value));
                setPage(1);
              }}
              className="border border-gray-300 rounded-md px-3 py-1.5"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
            </select>
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page === 1}
              className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-50"
            >
              &larr;
            </button>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
              className="p-2 rounded-md hover:bg-gray-100 disabled:opacity-50"
            >
              &rarr;
            </button>
          </div>
        </div>
        <div className="flex-grow overflow-auto my-6">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50 sticky top-0 z-10">
              <tr>
                <th className="px-6 py-4">
                  <input
                    type="checkbox"
                    checked={
                      pageRows.length > 0 &&
                      pageRows.every((r) => sel.has(r.id))
                    }
                    onChange={(e) => toggleAllOnPage(e.target.checked)}
                    className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                  />
                </th>
                {schema.map((col) => (
                  <th
                    key={col}
                    className="px-6 py-4 text-left text-sm font-semibold text-gray-600 uppercase tracking-wider"
                  >
                    {col}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-100">
              {pageRows.map((row) => (
                <tr key={row.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <input
                      type="checkbox"
                      checked={sel.has(row.id)}
                      onChange={() => toggleRow(row.id)}
                      className="h-4 w-4 text-indigo-600 border-gray-300 rounded"
                    />
                  </td>
                  {schema.map((col) => (
                    <td
                      key={col}
                      className="px-6 py-4 whitespace-nowrap text-sm text-gray-800"
                    >
                      {col === "PersonResponsible" ? (
                        <select
                          value={row.PersonResponsible}
                          onChange={(e) =>
                            changeHandler(
                              row.id,
                              "PersonResponsible",
                              e.target.value
                            )
                          }
                          className="border border-gray-300 rounded-md p-1.5 w-full text-sm"
                        >
                          {emps.length === 0 ? (
                            <option>Loading...</option>
                          ) : (
                            emps.map((emp) => (
                              <option
                                key={emp.EmployeeID}
                                value={emp.EmployeeID}
                              >{`${emp.FirstName} ${emp.LastName} (${emp.EmployeeID})`}</option>
                            ))
                          )}
                        </select>
                      ) : col === "Severity" ? (
                        <select
                          value={row.Severity}
                          onChange={(e) =>
                            changeHandler(row.id, "Severity", e.target.value)
                          }
                          className="border border-gray-300 rounded-md p-1.5 w-full text-sm"
                        >
                          {SEVERITY_OPTIONS.map((sev) => (
                            <option key={sev} value={sev}>
                              {sev}
                            </option>
                          ))}
                        </select>
                      ) : (
                        row[col]
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {pageRows.length === 0 && (
            <p className="text-center text-gray-600 py-10">
              No records to display.
            </p>
          )}
        </div>
        <div className="flex justify-end items-center p-6 pt-4 border-t border-gray-200">
          <span className="text-base text-gray-700 mr-auto">
            Total: {rows.length} | Selected: {sel.size} | Total EAD:{" "}
            {matchCount.toLocaleString("en-IN")}
          </span>
          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-gray-100 text-gray-800 rounded-md font-semibold hover:bg-gray-200"
          >
            Cancel
          </button>
          <button
            onClick={handleGenerateCases}
            disabled={sel.size === 0 || isSubmitting}
            className="ml-3 px-6 py-2.5 bg-gray-800 text-white rounded-md font-semibold hover:bg-gray-900 disabled:bg-gray-400"
          >
            {isSubmitting ? "Generating..." : `Generate (${sel.size})`}
          </button>
        </div>
      </div>
    </div>
  );
};
export default GenerateTriggerPopUp;
