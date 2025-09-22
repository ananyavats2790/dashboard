// hooks/useCaseDetails.ts
import { useState } from "react";
import { useBackend } from "../context/backendContext";

export function useCaseDetails(fetchCases: () => Promise<void>) {
  const {
    getCaseById,
    getBorrowerInfo,
    getLmsDataByLoanId,
    getCaseDocuments,
    getCasesByCustomerId,
  } = useBackend();

  const [selectedCase, setSelectedCase] = useState<any | null>(null);

  const handleCaseClick = async (
    caseId: string,
    customerId: string,
    loanId: string
  ) => {
    try {
      const detailedCase = await getCaseById(caseId);
      const borrower = await getBorrowerInfo(customerId);
      const lmsData = await getLmsDataByLoanId(loanId);
      const caseDocuments = await getCaseDocuments(loanId);
      const customerHistory = await getCasesByCustomerId(customerId);

      const caseWithDetails = {
        ...detailedCase,
        borrower,
        lmsData,
        documents: caseDocuments,
        customerHistory,
      };

      setSelectedCase(caseWithDetails);
    } catch (error) {
      console.error("Error fetching case data:", error);
    }
  };

  const handleCloseModal = () => {
    setSelectedCase(null);
    fetchCases?.(); // Refresh case list when modal closes
  };

  return {
    selectedCase,
    handleCaseClick,
    handleCloseModal,
  };
}
