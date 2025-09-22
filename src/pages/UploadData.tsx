import React, { useState } from 'react';
import { useBackend } from '../context/backendContext';

const schemaRequirements = {
  "Customer Records (Crm)": [
    'CustomerID', 'Firstname', 'Lastname', 'Email', 'Phone', 'Address', 'City', 'State', 'Pincode', 'etc.'
  ],
  "Employee Records (Hrms)": [
    'EmployeeID', 'Firstname', 'Lastname', 'Email', 'Phone', 'Department', 'Designation', 'Salary', 'etc.'
  ],
  "Loan Management (Lms)": [
    'LoanID', 'ApplicationID', 'CustomerID', 'ProductType', 'SanctionedAmount', 'DisbursedAmount', 'etc.'
  ],
  "Loan Records (Los)": [
    'LoanID', 'ApplicationID', 'CustomerID', 'ProductType', 'SanctionedAmount', 'DisbursedAmount', 'etc.'
  ],
  "Document Management": [
    'DocumentID', 'DocumentType', 'FileName', 'FilePath', 'UploadedBy', 'Status', 'etc.'
  ],
  "Case Management (cases)": [
    'uniqueId', 'caseSequenceId', 'LoanID', 'CaseType', 'Severity', 'Status', 'etc.'
  ],
  "Document Links": [
    'LoanID', 'DocumentID', 'EntityType'
  ]
};

const UploadData = () => {
  const { uploadExcelFile } = useBackend();
  const [selectedCollection, setSelectedCollection] = useState('');
  const [fileName, setFileName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [uploadStatus, setUploadStatus] = useState('');
  const [expanded, setExpanded] = useState<{ [key: string]: boolean }>({});

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0] || null;
    setFile(selectedFile);
    setFileName(selectedFile?.name || '');
  };

  const toggleExpand = (title: string) => {
    setExpanded(prev => ({
      ...prev,
      [title]: !prev[title],
    }));
  };

  const handleUpload = async () => {
    if (!file || !selectedCollection) {
      setUploadStatus(' Please select both a file and a collection.');
      return;
    }

    try {
      // Extract short name from collection (e.g., Crm from "Customer Records (Crm)")
      const shortCollectionName = selectedCollection.match(/\((.*?)\)/)?.[1] || selectedCollection;
      const resultMessage = await uploadExcelFile(file, shortCollectionName);
      setUploadStatus(` ${resultMessage}`);
    } catch (err: any) {
      setUploadStatus(` Error: ${err.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-6 px-10">
      <div
        className="max-w-7xl mx-auto bg-white p-6 rounded-xl shadow-md border border-gray-200"
        style={{ height: '600px', overflowY: 'auto' }}
      >
        <h1 className="text-2xl font-bold text-gray-800 mb-6">Upload to Database</h1>

        {/* Select Collection */}
        <div className="mb-6">
          <label className="block font-medium text-gray-600 mb-2">Select Target Collection</label>
          <select
            value={selectedCollection}
            onChange={(e) => setSelectedCollection(e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-400"
          >
            <option value="">-- Select a collection --</option>
            {Object.keys(schemaRequirements).map((coll) => (
              <option key={coll} value={coll}>{coll}</option>
            ))}
          </select>
          {selectedCollection === 'Loan Records (Los)' && (
            <p className="mt-2 text-sm text-gray-500">
              Note: Detailed loan status and terms will be stored in LMS collection.
            </p>
          )}
        </div>

        {/* Upload Excel File */}
        <div className="mb-6">
          <label className="block font-medium text-gray-600 mb-2">Upload Excel File (.xlsx)</label>
          <input
            type="file"
            accept=".xlsx"
            onChange={handleFileChange}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm cursor-pointer"
          />
          {fileName && (
            <p className="mt-2 text-sm text-gray-500">
              Selected file: <span className="font-mono">{fileName}</span>
            </p>
          )}
        </div>

        {/* Upload Button */}
        <button
          onClick={handleUpload}
          className="w-full bg-gray-800 hover:bg-gray-900 text-white font-semibold py-2 rounded-md transition-colors"
        >
          Upload to Database
        </button>

        {/* Upload Status */}
        {uploadStatus && (
          <p className="mt-4 text-sm text-gray-700 bg-gray-100 p-3 rounded-md">{uploadStatus}</p>
        )}

        {/* Schema Info */}
        <section className="mt-10">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">Schema Requirements</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Object.entries(schemaRequirements).map(([title, fields]) => {
              const isOpen = expanded[title];
              return (
                <div
                  key={title}
                  className="border rounded-lg bg-gray-50 cursor-pointer select-none"
                >
                  <div 
                    className="flex justify-between items-center p-4 hover:shadow-md transition-shadow"
                    onClick={() => toggleExpand(title)}
                  >
                    <h4 className="font-semibold text-gray-700">{title}</h4>
                    <svg
                      className={`w-5 h-5 text-gray-600 transform transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2}
                      viewBox="0 0 24 24"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                    </svg>
                  </div>
                  {isOpen && (
                    <div className="p-4 pt-0 text-sm text-gray-600">
                      <p className="mb-2">
                        Required fields for {title.toLowerCase().split('(')[0].trim()}:
                      </p>
                      <p className="text-xs text-gray-500 leading-relaxed select-text">
                        {fields.join(', ')}
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default UploadData;
