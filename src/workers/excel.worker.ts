// /// <reference lib="webworker" />
// // src/workers/excel.worker.ts

// import * as XLSX from "xlsx";

// declare const self: DedicatedWorkerGlobalScope;

// interface RowData {
//   [key: string]: any;
// }

// const parseLoanDetailsFileWorker = async (
//   fileData: ArrayBuffer,
//   headerRow: number,
//   columnName: string
// ): Promise<Set<string>> => {
//   try {
//     console.log(fileData, headerRow);
//     const workbook = XLSX.read(fileData, {
//       type: "array",
//       cellText: false,
//       cellDates: true,
//       raw: false,
//     });
//     const sheetName = workbook.SheetNames[0];
//     const worksheet = workbook.Sheets[sheetName];
//     const jsonData: RowData[] = XLSX.utils.sheet_to_json(worksheet, {
//       range: headerRow - 1,
//       defval: "",
//       raw: false,
//     });

//     const extractedValues = new Set<string>();
//     jsonData.forEach((row) => {
//       const value = row[columnName];
//       if (value !== undefined && value !== null) {
//         extractedValues.add(String(value).trim());
//       }
//     });
//     return extractedValues;
//   } catch (error) {
//     console.error("Error parsing loan details file in worker:", error);
//     return new Set();
//   }
// };

// onmessage = async (event: MessageEvent) => {
//   const { cbrFile, loanDetailsFile } = event.data;

//   if (!cbrFile) {
//     postMessage({ type: "error", payload: "No CBR file provided." });
//     return;
//   }

//   try {
//     postMessage({ type: "progress", payload: "Processing CBR file..." });
//     const cbrBuffer = await cbrFile.arrayBuffer();
//     const cbrWorkbook = XLSX.read(new Uint8Array(cbrBuffer), { type: "array" });
//     const cbrWorksheet = cbrWorkbook.Sheets[cbrWorkbook.SheetNames[0]];
//     const rawData: RowData[] = XLSX.utils.sheet_to_json(cbrWorksheet, {
//       defval: "",
//     });

//     console.log(`[WORKER DEBUG] --- Starting CBR File Processing ---`);
//     console.log(
//       `[WORKER DEBUG] Parsed ${rawData.length} total rows from the CBR file.`
//     );
//     console.log(`[WORKER DEBUG] Starting row-by-row filtering...`);

//     const filteredData = rawData.filter((row, index) => {
//       const bounce = Number(row["Bounce Count"] ?? row.bounce ?? 0);
//       const bucket = String(row.Bucekting ?? row.Bucketing ?? row.bucket ?? "")
//         .trim()
//         .toLowerCase();

//       const bounceCondition = bounce >= 10;
//       const bucketCondition =
//         bucket === "nil" || bucket === "#n/a" || bucket === "";
//       const passes = bounceCondition && bucketCondition;
//       if (index < 100) {
//         // Limit debug output to first 100 rows
//         console.log(
//           `[WORKER DEBUG] Row ${index + 2}: ` + // Adding 2 to match Excel row numbers (1 for header, 1 for 0-index)
//             `Bounce='${bounce}' (Pass: ${bounceCondition}), ` +
//             `Bucket='${bucket}' (Pass: ${bucketCondition}) -> ` +
//             `Result: ${passes ? "PASS" : "FAIL"}`
//         );

//         if (!passes) {
//           console.log(`   -> Failing Row Data:`, row);
//         }
//       }

//       return passes;
//     });

//     console.log(
//       `[WORKER DEBUG] Filtering complete. ${filteredData.length} rows passed out of ${rawData.length}.`
//     );

//     const personResponsibleList = [
//       "E101",
//       "E102",
//       "E103",
//       "E104",
//       "E105",
//       "E106",
//       "E107",
//       "E108",
//       "E109",
//       "E110",
//       "E111",
//     ];
//     const LoanId = [
//       "LA2001",
//       "LA2002",
//       "LA2003",
//       "LA2004",
//       "LA2005",
//       "LA2006",
//       "LA2007",
//       "LA2008",
//       "LA2009",
//       "LA2010",
//     ];
//     // Randomly pick one
//     const getRandomPersonResponsible = () => {
//       const randomIndex = Math.floor(
//         Math.random() * personResponsibleList.length
//       );
//       return personResponsibleList[randomIndex];
//     };
//     const getRandomLoanId = () => {
//       const randomIndex = Math.floor(Math.random() * LoanId.length);
//       return LoanId[randomIndex];
//     };
//     // const shapedData = filteredData.map((row, index) => ({
//     //   id: index,
//     //   "Customer Name": String(row["Customer name"] ?? row.CustomerName ?? ""),
//     //   "Customer Id": String(row["Customer Id"]?? row.CustomerId?? row["LAN No"] ?? "").trim(),
//     //   TriggerName: row.TriggerName || "Payment Bounce/Cash Trigger",
//     //   PersonResponsible: row.PersonResponsible || getRandomPersonResponsible(),
//     //   "Loan ID": String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "").trim(),
//     //   // String(row["Loan ID"] ?? row.LoanID ?? "") || getRandomLoanId(),
//     //   Severity: row.Severity || "Low",
//     //   LAN: String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "").trim(),
//     //   EAD_Value: Number(
//     //     row["Exposure at Deafult (EAD)"] ??
//     //       row["Exposure at Default (EAD)"] ??
//     //       row["EAD"] ??
//     //       0
//     //   ),
//     // }));
//     // const shapedData = filteredData.map((row, index) => ({
//     //   id: index,
//     //   "Customer Name": String(row["Customer name"] ?? row.CustomerName ?? ""),
//     //   "Customer Id": String(row["Customer Id"] ?? "").trim(),

//     //   TriggerName: row.TriggerName || "Payment Bounce/Cash Trigger",
//     //   PersonResponsible: row.PersonResponsible || getRandomPersonResponsible(),
//     //   "Loan ID": String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "").trim(),
//     //   Severity: row.Severity || "Low",
//     //   LAN: String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "").trim(),
//     //   EAD_Value: String(
//     //     row["Exposure at Deafult (EAD)"] ??
//     //       row["Exposure at Default (EAD)"] ??
//     //       row["EAD"] ??
//     //       ""
//     //   ).replace(/[^0-9.]/g, ""),
//     // }));
//     console.log("Headers found:", Object.keys(rawData[0]));

//     const shapedData = filteredData.map((row, index) => {
//       console.log(`[DEBUG] Row ${index + 2} Keys:`, Object.keys(row));
//       console.log(`[DEBUG] Raw Customer Id Value:`, row["Customer Id"]);

//       return {
//         id: index,
//         "Customer Name": String(row["Customer name"] ?? row.CustomerName ?? ""),
//         "Customer Id": String(
//           row["Customer Id"] ??
//             row["Customer ID"] ??
//             row["Customerid"] ??
//             row["CustomerId"] ??
//             row["Customer id"] ??
//             ""
//         ).trim(),

//         TriggerName: row.TriggerName || "Payment Bounce/Cash Trigger",
//         PersonResponsible:
//           row.PersonResponsible || getRandomPersonResponsible(),
//         "Loan ID": String(
//           row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? ""
//         ).trim(),
//         Severity: row.Severity || "Low",
//         LAN: String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "").trim(),
//         EAD_Value: String(
//           row["Exposure at Deafult (EAD)"] ??
//             row["Exposure at Default (EAD)"] ??
//             row["EAD"] ??
//             ""
//         ).replace(/[^0-9.]/g, ""),
//       };
//     });

//     console.log("[WORKER DEBUG] Shaped data prepared for UI:", shapedData);
//     let totalEadSum = 0;
//     let loanDetailsLanSet = new Set<string>();

//     if (loanDetailsFile) {
//       console.log(
//         "[WORKER DEBUG] --- Starting Loan Details File Processing ---"
//       );
//       postMessage({
//         type: "progress",
//         payload: "Processing Loan Details file...",
//       });
//       const ldBuffer = await loanDetailsFile.arrayBuffer();
//       loanDetailsLanSet = await parseLoanDetailsFileWorker(
//         ldBuffer,
//         6,
//         "LAN No"
//       );
//       console.log(
//         `[WORKER DEBUG] Parsed ${loanDetailsLanSet.size} unique LANs from Loan Details file.`
//       );

//       if (loanDetailsLanSet.size > 0) {
//         console.log("[WORKER DEBUG] Calculating EAD for matching LANs...");
//         shapedData.forEach((row) => {
//           const cbrLan = row["LAN"];
//           if (cbrLan && loanDetailsLanSet.has(cbrLan)) {
//             const rawEadValue = row["EAD_Value"];
//             const cleanedString = String(rawEadValue).replace(/[^0-9.]/g, "");
//             const eadValue = parseFloat(cleanedString) || 0;
//             totalEadSum += eadValue;
//             console.log(
//               `[WORKER DEBUG] Match found for LAN '${cbrLan}'. Added EAD: ${eadValue}. Current Total EAD: ${totalEadSum}`
//             );
//           }
//         });
//         console.log(
//           `[WORKER DEBUG] EAD calculation complete. Final Total EAD Sum: ${totalEadSum}`
//         );
//       }
//     } else {
//       console.log(
//         "[WORKER DEBUG] No Loan Details file provided. Skipping EAD calculation."
//       );
//     }

//     console.log(
//       "[WORKER DEBUG] --- Worker processing finished. Sending data to main thread. ---"
//     );

//     postMessage({
//       type: "done",
//       payload: shapedData,
//       matchCount: totalEadSum,
//     });
//   } catch (err: any) {
//     console.error("[WORKER CRITICAL ERROR]", err);
//     postMessage({ type: "error", payload: `Worker error: ${err.message}` });
//   }
// };
/// <reference lib="webworker" />
// src/workers/excel.worker.ts

// import * as XLSX from "xlsx";

// declare const self: DedicatedWorkerGlobalScope;

// interface RowData {
//   [key: string]: any;
// }

// // Utility to parse Loan Details File and build a Map of { LAN → Customer Id }
// const parseLoanDetailsFileWorker = async (
//   fileData: ArrayBuffer,
//   headerRow: number
// ): Promise<Map<string, string>> => {
//   try {
//     const workbook = XLSX.read(fileData, {
//       type: "array",
//       cellText: false,
//       cellDates: true,
//       raw: false,
//     });
//     const sheetName = workbook.SheetNames[0];
//     const worksheet = workbook.Sheets[sheetName];
//     const jsonData: RowData[] = XLSX.utils.sheet_to_json(worksheet, {
//       range: headerRow - 1,
//       defval: "",
//       raw: false,
//     });

//     const lanMap = new Map<string, string>();

//     jsonData.forEach((row) => {
//       const lan = String(
//         row["LAN"] ??
//           row["LAN No"] ??
//           row["LANNo"] ??
//           row["Loan Account Number"] ??
//           ""
//       )
//         .trim()
//         .toUpperCase();

//       const custId = String(
//         row["Customer Id"] ??
//           row["Customer ID"] ??
//           row["Customerid"] ??
//           row["CustomerId"] ??
//           row["Customer id"] ??
//           ""
//       ).trim();

//       if (lan && custId) {
//         lanMap.set(lan, custId);
//       }
//     });

//     return lanMap;
//   } catch (error) {
//     console.error("Error parsing loan details file in worker:", error);
//     return new Map();
//   }
// };

// onmessage = async (event: MessageEvent) => {
//   const { cbrFile, loanDetailsFile } = event.data;

//   if (!cbrFile) {
//     postMessage({ type: "error", payload: "No CBR file provided." });
//     return;
//   }

//   try {
//     postMessage({ type: "progress", payload: "Processing CBR file..." });
//     const cbrBuffer = await cbrFile.arrayBuffer();
//     const cbrWorkbook = XLSX.read(new Uint8Array(cbrBuffer), { type: "array" });
//     const cbrWorksheet = cbrWorkbook.Sheets[cbrWorkbook.SheetNames[0]];
//     const rawData: RowData[] = XLSX.utils.sheet_to_json(cbrWorksheet, {
//       defval: "",
//     });

//     console.log(
//       `[WORKER DEBUG] Parsed ${rawData.length} rows from the CBR file.`
//     );

//     // Filter data
//     const filteredData = rawData.filter((row) => {
//       const bounce = Number(row["Bounce Count"] ?? row.bounce ?? 0);
//       const bucket = String(row.Bucekting ?? row.Bucketing ?? row.bucket ?? "")
//         .trim()
//         .toLowerCase();

//       return (
//         bounce >= 10 && (bucket === "nil" || bucket === "#n/a" || bucket === "")
//       );
//     });

//     // Build LAN → CustomerId map from Loan Details File
//     let loanDetailsLanMap = new Map<string, string>();
//     if (loanDetailsFile) {
//       postMessage({
//         type: "progress",
//         payload: "Processing Loan Details file...",
//       });
//       const ldBuffer = await loanDetailsFile.arrayBuffer();
//       loanDetailsLanMap = await parseLoanDetailsFileWorker(ldBuffer, 6);
//       console.log(
//         `[WORKER DEBUG] Parsed ${loanDetailsLanMap.size} LAN→CustomerId mappings.`
//       );
//     }

//     // Generate shaped data
//     const personResponsibleList = [
//       "E101",
//       "E102",
//       "E103",
//       "E104",
//       "E105",
//       "E106",
//       "E107",
//       "E108",
//       "E109",
//       "E110",
//       "E111",
//     ];
//     const getRandomPersonResponsible = () =>
//       personResponsibleList[
//         Math.floor(Math.random() * personResponsibleList.length)
//       ];

//     let totalEadSum = 0;

//     const shapedData = filteredData.map((row, index) => {
//       const lan = String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "")
//         .trim()
//         .toUpperCase();

//       // 1️⃣ Priority order for Customer Id
//       let customerId = String(
//         row["Customer Id"] ??
//           row["Customer ID"] ??
//           row["Customerid"] ??
//           row["CustomerId"] ??
//           row["Customer id"] ??
//           ""
//       ).trim();

//       // 2️⃣ If missing in CBR, fetch from Loan Details Map
//       if (
//         (!customerId || customerId === "undefined") &&
//         loanDetailsLanMap.has(lan)
//       ) {
//         customerId = loanDetailsLanMap.get(lan) || "";
//       }

//       const eadValue = String(
//         row["Exposure at Deafult (EAD)"] ??
//           row["Exposure at Default (EAD)"] ??
//           row["EAD"] ??
//           ""
//       ).replace(/[^0-9.]/g, "");

//       if (lan && loanDetailsLanMap.has(lan)) {
//         totalEadSum += parseFloat(eadValue) || 0;
//       }

//       return {
//         id: index,
//         "Customer Name": String(row["Customer name"] ?? row.CustomerName ?? ""),
//         "Customer Id": customerId || "UNKNOWN", // Final fallback
//         TriggerName: row.TriggerName || "Payment Bounce/Cash Trigger",
//         PersonResponsible:
//           row.PersonResponsible || getRandomPersonResponsible(),
//         "Loan ID": lan,
//         Severity: row.Severity || "Low",
//         LAN: lan,
//         EAD_Value: eadValue,
//       };
//     });

//     postMessage({
//       type: "done",
//       payload: shapedData,
//       matchCount: totalEadSum,
//     });
//   } catch (err: any) {
//     console.error("[WORKER CRITICAL ERROR]", err);
//     postMessage({ type: "error", payload: `Worker error: ${err.message}` });
//   }
// };
/// <reference lib="webworker" />
// src/workers/excel.worker.ts

import * as XLSX from "xlsx";

declare const self: DedicatedWorkerGlobalScope;

interface RowData {
  [key: string]: any;
}

// Utility to parse Loan Details File and build a Map of { LAN → {CustomerId, State, Branch} }
const parseLoanDetailsFileWorker = async (
  fileData: ArrayBuffer,
  headerRow: number
): Promise<Map<string, { customerId: string; state: string; branch: string }>> => {
  try {
    const workbook = XLSX.read(fileData, {
      type: "array",
      cellText: false,
      cellDates: true,
      raw: false,
    });
    const sheetName = workbook.SheetNames[0];
    const worksheet = workbook.Sheets[sheetName];
    const jsonData: RowData[] = XLSX.utils.sheet_to_json(worksheet, {
      range: headerRow - 1,
      defval: "",
      raw: false,
    });

    const lanMap = new Map<string, { customerId: string; state: string; branch: string }>();

    jsonData.forEach((row) => {
      const lan = String(
        row["LAN"] ?? row["LAN No"] ?? row["LANNo"] ?? row["Loan Account Number"] ?? ""
      )
        .trim()
        .toUpperCase();

      const custId = String(
        row["Customer Id"] ??
          row["Customer ID"] ??
          row["Customerid"] ??
          row["CustomerId"] ??
          row["Customer id"] ??
          ""
      ).trim();

      const state = String(row["State"] ?? row["STATE"] ?? "").trim();
      const branch = String(row["Branch"] ?? row["BRANCH"] ?? "").trim();

      if (lan) {
        lanMap.set(lan, { customerId: custId, state, branch });
      }
    });

    return lanMap;
  } catch (error) {
    console.error("Error parsing loan details file in worker:", error);
    return new Map();
  }
};

onmessage = async (event: MessageEvent) => {
  const { cbrFile, loanDetailsFile } = event.data;

  if (!cbrFile) {
    postMessage({ type: "error", payload: "No CBR file provided." });
    return;
  }

  try {
    postMessage({ type: "progress", payload: "Processing CBR file..." });
    const cbrBuffer = await cbrFile.arrayBuffer();
    const cbrWorkbook = XLSX.read(new Uint8Array(cbrBuffer), { type: "array" });
    const cbrWorksheet = cbrWorkbook.Sheets[cbrWorkbook.SheetNames[0]];
    const rawData: RowData[] = XLSX.utils.sheet_to_json(cbrWorksheet, {
      defval: "",
    });

    console.log(`[WORKER DEBUG] Parsed ${rawData.length} rows from the CBR file.`);

    // Filter data
    const filteredData = rawData.filter((row) => {
      const bounce = Number(row["Bounce Count"] ?? row.bounce ?? 0);
      const bucket = String(row.Bucekting ?? row.Bucketing ?? row.bucket ?? "")
        .trim()
        .toLowerCase();

      return bounce >= 10 && (bucket === "nil" || bucket === "#n/a" || bucket === "");
    });

    // Build LAN → Details map from Loan Details File
    let loanDetailsLanMap = new Map<
      string,
      { customerId: string; state: string; branch: string }
    >();
    if (loanDetailsFile) {
      postMessage({
        type: "progress",
        payload: "Processing Loan Details file...",
      });
      const ldBuffer = await loanDetailsFile.arrayBuffer();
      loanDetailsLanMap = await parseLoanDetailsFileWorker(ldBuffer, 6);
      console.log(`[WORKER DEBUG] Parsed ${loanDetailsLanMap.size} LAN→Details mappings.`);
    }

    // Generate shaped data
    const personResponsibleList = [
      "E101",
      "E102",
      "E103",
      "E104",
      "E105",
      "E106",
      "E107",
      "E108",
      "E109",
      "E110",
      "E111",
    ];
    const getRandomPersonResponsible = () =>
      personResponsibleList[Math.floor(Math.random() * personResponsibleList.length)];

    let totalEadSum = 0;

    const shapedData = filteredData.map((row, index) => {
      const lan = String(row["LAN"] ?? row.LANNo ?? row["LAN No"] ?? "")
        .trim()
        .toUpperCase();

      // 1️⃣ Priority order for Customer Id
      let customerId = String(
        row["Customer Id"] ??
          row["Customer ID"] ??
          row["Customerid"] ??
          row["CustomerId"] ??
          row["Customer id"] ??
          ""
      ).trim();

      // Extract state & branch
      let state = String(row["State"] ?? row["STATE"] ?? "").trim();
      let branch = String(row["Branch"] ?? row["BRANCH"] ?? "").trim();

      // 2️⃣ If missing, fetch from Loan Details Map
      if (loanDetailsLanMap.has(lan)) {
        const details = loanDetailsLanMap.get(lan);
        if ((!customerId || customerId === "undefined") && details?.customerId) {
          customerId = details.customerId;
        }
        if (!state && details?.state) state = details.state;
        if (!branch && details?.branch) branch = details.branch;
      }

      const eadValue = String(
        row["Exposure at Deafult (EAD)"] ??
          row["Exposure at Default (EAD)"] ??
          row["EAD"] ??
          ""
      ).replace(/[^0-9.]/g, "");

      if (lan && loanDetailsLanMap.has(lan)) {
        totalEadSum += parseFloat(eadValue) || 0;
      }

      return {
        id: index,
        "Customer Name": String(row["Customer name"] ?? row.CustomerName ?? ""),
        "Customer Id": customerId || "UNKNOWN",
        TriggerName: row.TriggerName || "Payment Bounce/Cash Trigger",
        PersonResponsible: row.PersonResponsible || getRandomPersonResponsible(),
        "Loan ID": lan,
        Severity: row.Severity || "Low",
        LAN: lan,
        State: state || "N/A",
        Branch: branch || "N/A",
        EAD_Value: eadValue,
      };
    });

    postMessage({
      type: "done",
      payload: shapedData,
      matchCount: totalEadSum,
    });
  } catch (err: any) {
    console.error("[WORKER CRITICAL ERROR]", err);
    postMessage({ type: "error", payload: `Worker error: ${err.message}` });
  }
};
