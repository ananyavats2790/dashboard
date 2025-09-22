import React, { useEffect, useRef, useState } from "react";
import GenerateTriggerPopUp from "../components/GenerateTriggerPopUp";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUpload } from "@fortawesome/free-solid-svg-icons";
import { useBackend } from "../context/backendContext";

// Define a type for the different trigger options
type TriggerType =
  | "CBR Data - Cash Trigger"
  | "CBR Data - Payment Bounce"
  | "Disbursement Mis & Tech Veri - Construction Delay"
  | "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation"
  | "Final Collection"
  | "CERSAI"
  | "DPD 30+";

// Defines the columns to be displayed in the popup for each trigger type.
const COLS_FOR_POPUP: { [key in TriggerType]: string[] } = {
  "CBR Data - Cash Trigger": [
    "Customer Name",
    "TriggerName",
    "PersonResponsible",
    "Loan ID",
    "Severity",
  ],
  "CBR Data - Payment Bounce": [
    "Customer Name",
    "TriggerName",
    "PersonResponsible",
    "Loan ID",
    "Severity",
  ],
  "Disbursement Mis & Tech Veri - Construction Delay": [
    "Customer Name",
    "TriggerName",
    "PersonResponsible",
    "Loan ID",
    "Severity",
  ],
  "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation":
    [
      "Customer Name",
      "TriggerName",
      "PersonResponsible",
      "Loan ID",
      "Severity",
    ],
  "Final Collection": [
    "Today's Bucket",
    "Branch",
    "State",
    "Loan ID",
    "PersonResponsible",
    "Severity",
  ],
  CERSAI: [
    "Application No",
    "Customer Name",
    "Customer Id",
    "State",
    "Branch",
    "Date of first disbursement",
    "Trigger Ageing",
    "PersonResponsible",
    "Severity",
  ],
  "DPD 30+": [
    "Application No",
    "Customer Name",
    "Customer Id",
    "State",
    "Branch",
    "Date of first disbursement",
    "Trigger Ageing",
    "PersonResponsible",
    "Severity",
  ],
};

// Maps trigger types to their respective IDs.
const TRIGGER_ID_MAP: { [key: string]: string | null } = {
  "CBR Data - Cash Trigger": "M123",
  "CBR Data - Payment Bounce": "M126",
  "Disbursement Mis & Tech Veri - Construction Delay": "M124",
  "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation":
    "M127",
  "Final Collection": "M129",
  CERSAI: "M125",
  "DPD 30+": "M128",
};

// Reusable FileUploadBox component
const FileUploadBox: React.FC<{
  title: string;
  file: File | null;
  onFileChange: (file: File | null) => void;
  idSuffix: string;
}> = ({ title, file, onFileChange, idSuffix }) => {
  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    onFileChange(event.target.files ? event.target.files[0] : null);
  };
  const uniqueId = `${title.replace(/\s/g, "")}-${idSuffix}`;
  return (
    <div className="bg-white p-6 rounded-lg shadow-md border border-gray-200">
      <h3 className="text-lg font-semibold text-gray-700 mb-4">{title}</h3>
      <label
        htmlFor={uniqueId}
        className="flex flex-col items-center justify-center w-full h-48 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer hover:bg-gray-100"
      >
        <div className="flex flex-col items-center justify-center pt-5 pb-6">
          <FontAwesomeIcon
            icon={faUpload}
            className="w-10 h-10 mb-3 text-gray-400"
          />
          {file ? (
            <p className="font-semibold text-blue-600 break-all px-2 text-center">
              {file.name}
            </p>
          ) : (
            <>
              <p className="mb-2 text-sm text-gray-500">
                <span className="font-semibold">Click to upload</span> or drag
                and drop
              </p>
              <p className="text-xs text-gray-500">XLSX or CSV files</p>
            </>
          )}
        </div>
        <input
          id={uniqueId}
          type="file"
          className="hidden"
          accept=".xlsx, .csv"
          onChange={handleFileSelect}
        />
      </label>
    </div>
  );
};

export default function GenerateTrigger() {
  const {
    processDisbursementTechVeri,
    previewFinalCollectionFilteredRows,
    previewMissingDisbursedApplications,
    createCasesFromMissingDisbursementData,
    previewFilterExcelByColumnsDPD,
    createCasesFromDisbTechVeri,
    createCasesFromDPDFilteredData,
    updateCbrEad,
  } = useBackend();

  const [selectedTriggerType, setSelectedTriggerType] = useState<TriggerType>(
    "CBR Data - Cash Trigger"
  );
  const [loanDetailsFile, setLoanDetailsFile] = useState<File | null>(null);
  const [selectedTriggerId, setSelectedTriggerId] = useState<string | null>(
    "M123"
  );
  const [matchCount, setMatchCount] = useState<number>(0);

  // State variables for file uploads
  const [cbrFile, setCbrFile] = useState<File | null>(null);
  const [disbursementFile, setDisbursementFile] = useState<File | null>(null);
  const [techVeriFile, setTechVeriFile] = useState<File | null>(null);
  const [disLoan, setDisLoan] = useState<File | null>(null);
  const [finalCollectionFile1, setFinalCollectionFile1] = useState<File | null>(
    null
  );
  const [finalCollectionFile2, setFinalCollectionFile2] = useState<File | null>(
    null
  );
  const [finalCollectionFile3, setFinalCollectionFile3] = useState<File | null>(
    null
  );

  // New state variables for CERSAI files
  const [cersaiDisbursementFile, setCersaiDisbursementFile] =
    useState<File | null>(null);
  const [cersaiMasterFile, setCersaiMasterFile] = useState<File | null>(null);
  const [dpdFile, setDpdFile] = useState<File | null>(null);
  const [status, setStatus] = useState("");
  const [rows, setRows] = useState<any[]>([]);
  const [showPopup, setShowPopup] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const wRef = useRef<Worker | undefined>(undefined);

  useEffect(() => {
  if (
    selectedTriggerType === "CBR Data - Cash Trigger" ||
    selectedTriggerType === "CBR Data - Payment Bounce"
  ) {
    const w = new Worker(
      new URL("../workers/excel.worker.ts", import.meta.url),
      { type: "module" }
    );
    
    // Make the onmessage handler async to use await
    w.onmessage = async ({ data }) => {
      setIsProcessing(false);
      if (data.type === "done") {
        setRows(data.payload);
        const totalEAD = data.matchCount || 0;
        setMatchCount(totalEAD); 
        setShowPopup(true);

        // Format the total EAD with commas for the status message
        const formattedEAD = totalEAD.toLocaleString('en-IN');
        setStatus(`Found ${data.payload.length} records with a total EAD of ₹${formattedEAD}.`);

        // Call the new backend function to update the database
        if (selectedTriggerId) {
          try {
            await updateCbrEad({
              triggerId: selectedTriggerId,
              totalEAD: totalEAD,
            });
            console.log(`Successfully updated EAD for trigger ${selectedTriggerId}`);
          } catch (error) {
            console.error("Failed to update EAD in database:", error);
            setStatus(prevStatus => prevStatus + " (Failed to save EAD to DB)");
          }
        }
      } else if (data.type === "error") {
        setStatus("⚠ " + data.payload);
      } else if (data.type === "progress") {
        setStatus(`Processing… scanned ${data.payload} rows`);
      }
    };

    wRef.current = w;
    return () => w.terminate();
  }
}, [selectedTriggerType, selectedTriggerId]);

  const handleProcessAction = async () => {
    setIsProcessing(true);
    setStatus("Processing...");
    setMatchCount(0);
    const isCbr =
      selectedTriggerType === "CBR Data - Cash Trigger" ||
      selectedTriggerType === "CBR Data - Payment Bounce";
    const isDisbursement =
      selectedTriggerType ===
        "Disbursement Mis & Tech Veri - Construction Delay" ||
      selectedTriggerType ===
        "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation";

    if (isCbr) {
      if (!cbrFile) {
        setStatus("Please select a file first.");
        setIsProcessing(false);
        return;
      }
      setStatus("Processing file via worker…");
      wRef.current?.postMessage({
        cbrFile: cbrFile,
        loanDetailsFile: loanDetailsFile,
      });
    } else if (isDisbursement) {
      if (!disbursementFile || !techVeriFile || !disLoan) {
        setStatus(
          "Please upload all three files: Disbursement, Tech Veri, and Loan Details."
        );
        setIsProcessing(false);
        return;
      }

      const formData = new FormData();
      formData.append("disbursementFile", disbursementFile);
      formData.append("techVeriFile", techVeriFile);
      formData.append("triggerId", selectedTriggerId!);
      formData.append("disLoan", disLoan);

      try {
        const response = await processDisbursementTechVeri(formData);
        if (Array.isArray(response)) {
          if (response.length > 0) {
            setRows(response);
            setShowPopup(true);
            setStatus(`Found ${response.length} cases.`);
          } else {
            setStatus("No cases generated based on filters.");
          }
        } else if (
          response &&
          (response as any).data &&
          Array.isArray((response as any).data)
        ) {
          const respObj = response as any;
          if (respObj.data.length > 0) {
            setRows(respObj.data);
            setMatchCount(respObj.matchCount); // Set the count from the backend
            setShowPopup(true);
            setStatus(`Found ${respObj.data.length} cases.`);
          } else {
            setStatus("No cases generated based on filters.");
          }
        } else {
          setStatus("No cases generated based on filters.");
        }
      } catch (err) {
        setStatus("Error processing files.");
        console.error(err);
      } finally {
        setIsProcessing(false);
      }
    } else if (selectedTriggerType === "Final Collection") {
      if (
        !finalCollectionFile1 ||
        !finalCollectionFile2 ||
        !finalCollectionFile3
      ) {
        setStatus("Please upload all three files.");
        setIsProcessing(false);
        return;
      }
      setStatus("Uploading and previewing files...");
      try {
        const response = await previewFinalCollectionFilteredRows([
          finalCollectionFile1,
          finalCollectionFile2,
          finalCollectionFile3,
        ]);
        
        if (Array.isArray(response) && response.length > 0) {
          setRows(response);
          setShowPopup(true);
          setStatus(`Found ${response.length} records in the correct bucket.`);
        } else if (Array.isArray(response) && response.length === 0) {
          setStatus("No matching data found.");
        } else {
          setStatus("Preview failed or unexpected response format.");
        }
      } catch (err) {
        console.error("Error during Final Collection preview:", err);
        setStatus("Error during preview. Please check console for details.");
      } finally {
        setIsProcessing(false);
      }
    } else if (selectedTriggerType === "CERSAI") {
      // Added CERSAI processing
      if (!cersaiDisbursementFile || !cersaiMasterFile) {
        setStatus("Please upload both files.");
        setIsProcessing(false);
        return;
      }
      setStatus("Uploading and previewing files...");
      try {
        const response = await previewMissingDisbursedApplications(
          cersaiDisbursementFile,
          cersaiMasterFile
        );
        if (
          response &&
          typeof response === "object" &&
          !Array.isArray(response) &&
          "data" in response &&
          Array.isArray((response as any).data) &&
          typeof (response as any).totalEadCount === "number"
        ) {
          setRows((response as any).data);
          setShowPopup(true);
          setMatchCount((response as any).totalEadCount);
          setStatus(
            `Found ${
              (response as any).data.length
            } applications disbursed >15 days ago and missing from CERSAI Master.`
          );
        } else if (Array.isArray(response) && response.length > 0) {
          setRows(response);
          setShowPopup(true);
          setStatus(
            `Found ${response.length} applications disbursed >15 days ago and missing from CERSAI Master.`
          );
        } else if (Array.isArray(response) && response.length === 0) {
          setStatus(
            "No matching data found for CERSAI trigger. Please check your files."
          );
        } else {
          setStatus(
            "CERSAI preview failed. Please check the files and try again."
          );
        }
      } catch (err) {
        console.error("Error during CERSAI preview:", err);
        setStatus(
          "Error during CERSAI preview. Please check console for details."
        );
      } finally {
        setIsProcessing(false);
      }
    } else if (selectedTriggerType === "DPD 30+") {
      if (!dpdFile) {
        setStatus("Please upload the 'Loan Detail with Bucket' file.");
        setIsProcessing(false);
        return;
      }
      setStatus("Uploading and previewing file...");
      try {
        const response = await previewFilterExcelByColumnsDPD(dpdFile);
        if (response && response.success) {
          setRows(response.data);
          setShowPopup(true);
          setMatchCount(response.totalEAD);
          setStatus(
            `Found ${response.matchedCaseCount} applications matching DPD criteria.`
          );
        } else {
          setStatus("DPD 30+ preview failed or no matching data found.");
        }
      } catch (err) {
        console.error("Error during DPD 30+ preview:", err);
        setStatus("Error during preview. Please check console for details.");
      } finally {
        setIsProcessing(false);
      }
    }
  };

  const isProcessButtonDisabled = () => {
    if (isProcessing) return true;
    const isCbr =
      selectedTriggerType === "CBR Data - Cash Trigger" ||
      selectedTriggerType === "CBR Data - Payment Bounce";
    const isDisbursement =
      selectedTriggerType ===
        "Disbursement Mis & Tech Veri - Construction Delay" ||
      selectedTriggerType ===
        "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation";

    if (isCbr) return !cbrFile;
    if (isDisbursement) return !disbursementFile || !techVeriFile || !disLoan;
    if (selectedTriggerType === "Final Collection")
      return (
        !finalCollectionFile1 || !finalCollectionFile2 || !finalCollectionFile3
      );
    // Corrected: Use cersaiDisbursementFile and cersaiMasterFile for CERSAI
    if (selectedTriggerType === "CERSAI")
      return !cersaiDisbursementFile || !cersaiMasterFile;
    if (selectedTriggerType === "DPD 30+") return !dpdFile;
    return true; // Disable by default if no trigger type matches
  };

  const resetState = () => {
    setCbrFile(null);
    setDisbursementFile(null);
    setDisLoan(null);
    setMatchCount(0);
    setTechVeriFile(null);
    setFinalCollectionFile1(null);
    setFinalCollectionFile2(null);
    setFinalCollectionFile3(null);
    setCersaiDisbursementFile(null);
    setCersaiMasterFile(null);
    setDpdFile(null);
    setStatus("");
    setRows([]);
  };

  return (
    <>
      <div className="p-6 w-full max-w-screen h-[100vh] flex-col">
        <div className="w-full max-w-full shadow-lg rounded-lg p-4 bg-white flex-grow overflow-auto">
          <h2 className="text-2xl font-bold mb-4 flex-shrink-0">
            Checker Requests
          </h2>
          <div className="overflow-x-auto">
            <div className="space-y-6">
              <div>
                <label
                  htmlFor="trigger-type-select"
                  className="block font-medium text-gray-700 mb-2"
                >
                  Trigger Type
                </label>
                <select
                  id="trigger-type-select"
                  value={selectedTriggerType}
                  onChange={(e) => {
                    const newType = e.target.value as TriggerType;
                    setSelectedTriggerType(newType);
                    setSelectedTriggerId(TRIGGER_ID_MAP[newType]);
                    resetState();
                  }}
                  className="w-full border border-gray-300 rounded-md p-2"
                >
                  <option value="CBR Data - Cash Trigger">
                    CBR Data - Cash Trigger
                  </option>
                  <option value="CBR Data - Payment Bounce">
                    CBR Data - Payment Bounce
                  </option>
                  <option value="Disbursement Mis & Tech Veri - Construction Delay">
                    Disbursement Mis & Tech Veri - Construction Delay
                  </option>
                  <option value="Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation">
                    Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial
                    Disbursement Stagnation
                  </option>
                  <option value="Final Collection">Final Collection</option>
                  <option value="CERSAI">CERSAI</option>{" "}
                  <option value="DPD 30+">DPD 30+</option>
                </select>
              </div>
              {(selectedTriggerType === "CBR Data - Cash Trigger" ||
                selectedTriggerType === "CBR Data - Payment Bounce") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FileUploadBox
                    title="Upload Excel File (.xlsx)"
                    file={cbrFile}
                    onFileChange={setCbrFile}
                    idSuffix="cbr"
                  />
                  <FileUploadBox
                    title="Loan Details File (LANs)"
                    file={loanDetailsFile}
                    onFileChange={setLoanDetailsFile}
                    idSuffix="loan-details"
                  />
                </div>
              )}
              {(selectedTriggerType ===
                "Disbursement Mis & Tech Veri - Construction Delay" ||
                selectedTriggerType ===
                  "Disbursement Mis & Tech Veri - Composite Loan Delay/ Partial Disbursement Stagnation") && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <FileUploadBox
                      title="Loan Details Sheet"
                      file={disLoan}
                      onFileChange={setDisLoan}
                      idSuffix="loan-details"
                    />
                  </div>
                  <FileUploadBox
                    title="Disbursement MIS Sheet"
                    file={disbursementFile}
                    onFileChange={setDisbursementFile}
                    idSuffix="disbursement"
                  />
                  <FileUploadBox
                    title="Tech Veri Sheet"
                    file={techVeriFile}
                    onFileChange={setTechVeriFile}
                    idSuffix="techveri"
                  />
                </div>
              )}
              {selectedTriggerType === "Final Collection" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="col-span-2">
                    <FileUploadBox
                      title="File 1 (Source of Truth)"
                      file={finalCollectionFile1}
                      onFileChange={setFinalCollectionFile1}
                      idSuffix="fc1"
                    />
                  </div>
                  <FileUploadBox
                    title="File 2"
                    file={finalCollectionFile2}
                    onFileChange={setFinalCollectionFile2}
                    idSuffix="fc2"
                  />
                  <FileUploadBox
                    title="File 3"
                    file={finalCollectionFile3}
                    onFileChange={setFinalCollectionFile3}
                    idSuffix="fc3"
                  />
                </div>
              )}
              {selectedTriggerType === "CERSAI" && ( // Added CERSAI file upload boxes
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FileUploadBox
                    title="Loan Details File"
                    file={cersaiDisbursementFile}
                    onFileChange={setCersaiDisbursementFile}
                    idSuffix="cersai-disbursement"
                  />
                  <FileUploadBox
                    title="CERSAI Master File"
                    file={cersaiMasterFile}
                    onFileChange={setCersaiMasterFile}
                    idSuffix="cersai-master"
                  />
                </div>
              )}
              {selectedTriggerType === "DPD 30+" && (
                <div className="grid grid-cols-1 gap-4 mt-4">
                  <FileUploadBox
                    title="Loan Detail with Bucket"
                    file={dpdFile}
                    onFileChange={setDpdFile}
                    idSuffix="dpd-file"
                  />
                </div>
              )}
            </div>
            <button
              onClick={handleProcessAction}
              disabled={isProcessButtonDisabled()}
              className="mt-8 w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-3 rounded-md disabled:bg-gray-400"
            >
              {isProcessing ? "Processing..." : "Process & Review"}
            </button>
            {status && (
              <p className="mt-4 text-center text-sm text-gray-600">{status}</p>
            )}
          </div>
        </div>
      </div>
      <GenerateTriggerPopUp
        isOpen={showPopup}
        onClose={() => setShowPopup(false)}
        initialData={rows}
        schema={COLS_FOR_POPUP[selectedTriggerType]}
        workflowType={selectedTriggerType}
        triggerId={selectedTriggerId}
        createCasesFromDisbTechVeri={createCasesFromDisbTechVeri}
        createCersaiCases={createCasesFromMissingDisbursementData}
        cersaiFile1={cersaiDisbursementFile}
        cersaiFile2={cersaiMasterFile}
        createDpdCases={createCasesFromDPDFilteredData}
        matchCount={matchCount}
      />
    </>
  );
}
