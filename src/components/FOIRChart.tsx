import React from "react";
import TriggerChart, { borrowers } from "../components/TriggerChart";

const FOIRChart: React.FC = () => (
  <TriggerChart
    title="FOIR Breach"
    classifier={(b) => {
      const totalEmi = b.loans.reduce((sum, loan) => sum + loan.emi, 0);
      const foir = totalEmi / b.income;
      return foir > 0.5 ? "Breach" : "Normal";
    }}
    valueSelector={(b) => [b.loans.reduce((sum, loan) => sum + loan.emi, 0)]}
    colors={["#577590", "#4d908e"]}
  />
);

export default FOIRChart;
