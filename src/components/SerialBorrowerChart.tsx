import React from "react";
import TriggerChart from "../components/TriggerChart";

const SerialBorrowerChart: React.FC = () => (
  <TriggerChart
    title="Serial Borrower"
    classifier={(b) => {
      const smallLoans = b.loans.filter((l) => l.amount <= 50000).length;
      return smallLoans >= 3 ? "Serial Borrower" : "Normal";
    }}
    valueSelector={(b) => [b.loans.reduce((sum, loan) => sum + loan.emi, 0)]}
    colors={["#f72585", "#b5179e"]}
  />
);

export default SerialBorrowerChart;
