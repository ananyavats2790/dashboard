import { useEffect, useState } from "react";
import CaseAgePieChart from "../components/CaseAgePieChart";
import ChartBasedonMonthwise from "../components/ChartBasedonMonthwise";
import ChartByBranch from "../components/ChartByBranch";
import DepartmentWiseEad from "../components/DepartmentWiseEad";
import RadarChartComponent from "../components/RadarChartComponent";
import SeverityAreaChart from "../components/SeverityAreaChart";
import StatusBarChart from "../components/StatusBarChart";
import "../styles/dashboardGrid.css"; // Import the CSS file
import DrillDownChart from "../components/DrillDownChart";
const Dashboard = () => {
  const [showRadar, setShowRadar] = useState(false); // Toggle state
  const [modalOpen, setModalOpen] = useState(false);
  const [modalTitle, setModalTitle] = useState<string | null>(null);
  const [modalContent, setModalContent] = useState<React.ReactNode | null>(
    null
  );
  const [closing, setClosing] = useState(false);

  // close modal on Escape
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setModalOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // Simple local Modal component (kept here to avoid adding new files)
  const Modal: React.FC<{ onClose: () => void; children: React.ReactNode }> = ({
    onClose,
    children,
  }) => {
    return (
      <div className={`fixed inset-0 z-50 flex items-center justify-center`}>
        <div
          className="absolute inset-0 bg-black/50"
          onClick={onClose}
          aria-hidden
          style={{
            backdropFilter: "blur(4px)",
            // WebkitBackdropFilter: "blur(4px)",
          }}
        />
        <div
          className={`relative bg-white rounded-lg shadow-xl max-w-4xl w-[95%] max-h-[90vh] overflow-auto p-4 ${
            closing ? "zoom-out" : "zoom-in"
          }`}
        >
          <button
            onClick={onClose}
            className="absolute top-3 right-3 text-gray-600 hover:text-gray-900"
            aria-label="Close modal"
          >
            ✕
          </button>
          {children}
        </div>
      </div>
    );
  };

  const openModal = (title: string, content: React.ReactNode) => {
    setModalTitle(title);
    setModalContent(content);
    setModalOpen(true);
  };

  const closeModal = () => {
    setClosing(true);
    setTimeout(() => setClosing(false), 1000); // match animation duration
    setModalOpen(false);
    setModalTitle(null);
    setModalContent(null);
  };

  // When modal opens, trigger a resize after a short delay so responsive charts recalc
  useEffect(() => {
    if (!modalOpen) return;
    const t = setTimeout(() => window.dispatchEvent(new Event("resize")), 220);
    return () => clearTimeout(t);
  }, [modalOpen]);

  return (
    <div className="p-6 w-full max-w-screen h-full">
      <style>{`
        @keyframes zoomIn {
          0% { transform: scale(0.9); opacity: 0; }
          100% { transform: scale(1); opacity: 1; }
        }
        @keyframes zoomOut {
          0% { transform: scale(1); opacity: 1; }
          100% { transform: scale(0.9); opacity: 0; }
        }
        .zoom-in {
          animation: zoomIn 0.3s ease-out forwards;
        }
        .zoom-out {
          animation: zoomOut 0.3s ease-in forwards;
        }
      `}</style>
      <div
        className={`parent ${
          modalOpen
            ? "filter blur-sm pointer-events-none transition-filter duration-200"
            : ""
        }`}
      >
        <div
          className="div1 cursor-pointer"
          onClick={() =>
            openModal("Cases by Status", <StatusBarChart isModalOpen={true} />)
          }
        >
          <StatusBarChart isModalOpen={modalOpen} />
        </div>
        <div
          className="div2 cursor-pointer"
          onClick={() =>
            openModal("Department-wise EAD", <DepartmentWiseEad />)
          }
        >
          <DepartmentWiseEad />
        </div>
        <div
          className="div3 cursor-pointer"
          onClick={() =>
            openModal("Monthly Active vs Resolved", <ChartBasedonMonthwise />)
          }
        >
          <ChartBasedonMonthwise />
        </div>
        <div
          className="div4 cursor-pointer"
          onClick={() => openModal("Drilldown Chart", <DrillDownChart />)}
        >
          <DrillDownChart />
        </div>
        <div
          className="div5 cursor-pointer"
          onClick={() =>
            openModal("Radar Chart", <RadarChartComponent isModalOpen={true} />)
          }
        >
          <RadarChartComponent />
        </div>
        <div
          className="div6 cursor-pointer"
          onClick={() => openModal("Cases by Branch", <ChartByBranch />)}
        >
          <ChartByBranch />
        </div>
        <div
          className="div7 cursor-pointer"
          onClick={() =>
            openModal("Case Age Distribution", <CaseAgePieChart isModalOpen={true}/>)
          }
        >
          <CaseAgePieChart />
        </div>
        <div
          className="div8 cursor-pointer"
          onClick={() => openModal("Severity Over Time", <SeverityAreaChart />)}
        >
          <SeverityAreaChart />
        </div>
      </div>
      {modalOpen && (
        <Modal onClose={closeModal}>
          {modalTitle && (
            <div className="mb-2 text-lg font-semibold">{modalTitle}</div>
          )}
          <div className={`h-[70vh]`}>{modalContent}</div>
        </Modal>
      )}
    </div>
  );
};

export default Dashboard;
