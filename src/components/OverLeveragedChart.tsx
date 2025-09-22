import React from "react";
import TriggerChart, { borrowers } from "../components/TriggerChart";

// Corrected Over-Leveraged Chart
const OverLeveragedChart: React.FC = () => (
  <TriggerChart
    title="Over-Leveraged"
    classifier={(b) => {
      // Total monthly EMI
      const totalEMI = b.loans.reduce((sum, loan) => sum + loan.emi, 0);

      // FOIR: Total EMI / income
      const foir = totalEMI / b.income;

      // Number of active loans
      const activeLoans = b.loans.filter((l) => l.active).length;

      // Total loan amount / annual income as credit utilization
      const totalLoanAmount = b.loans.reduce((sum, l) => sum + l.amount, 0);
      const creditUtilization = totalLoanAmount / (b.income * 12); // annual income assumption

      // Classification logic
      return foir >= 0.6 || activeLoans > 3 || creditUtilization > 0.8
        ? "Over-Leveraged"
        : "Normal";
    }}
    valueSelector={(b) => b.loans.map((loan) => loan.emi)} // Line chart: show each loan's EMI
    colors={["#f94144", "#f3722c"]} // Colors for Pie and Line chart
  />
);

export default OverLeveragedChart;
