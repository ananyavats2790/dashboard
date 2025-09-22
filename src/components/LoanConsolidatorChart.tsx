import React from "react";
import TriggerChart from "../components/TriggerChart";

const LoanConsolidatorChart: React.FC = () => (
  <TriggerChart
    title="Loan Consolidator"
    classifier={(b) =>
      b.loans.some((l) => l.closureReason === "Refinance")
        ? "Consolidator"
        : "Normal"
    }
    valueSelector={(b) => [b.loans.reduce((sum, loan) => sum + loan.emi, 0)]}
    colors={["#06d6a0", "#118ab2"]}
  />
);

export default LoanConsolidatorChart;
