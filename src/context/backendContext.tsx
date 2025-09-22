// src/context/backendContext.tsx
import { createContext, useContext, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import type { ReactNode } from "react";
import axios from "axios";

//interface for availableUser
interface AvailableUser {
  employeeID: string;
  firstName: string;
  lastName: string;
  CheckerId: string;
  EscalateId: string;
}

// Interface for the User data
interface User {
  employeeID: string;
  firstName: string;
  lastName: string;
  department: string;
  designation: string;
  email: string;
  loginID: string;
  tier: string;
}

// Define the structure of the response you expect from the login API
interface LoginResponse {
  message: string;
  user: User;
}

// Interface for the API response when fetching cases
interface Case {
  origin: "Manual" | "System";
  uniqueId: string;
  caseSequenceId: string;
  CustomerID?: string;
  source?: string;
  LoanID: string;
  State: string;
  Branch: string;
  CaseType: string;
  CaseSubType: string;
  Severity: string;
  ActionToBeTaken: string;
  PersonResponsible: string;
  Status:
    | "Open"
    | "Under Investigation"
    | "In Progress"
    | "Escalated"
    | "Resolved"
    | "Closed";
  createdAt?: Date;
  updatedAt?: Date;
  Checker: string;
  EscalateId: string;
  triggerID: string;
  lat:number;
  lng:number;
  GeoTagTimestamp:Date
  LocationUpdatedBy:string

  // Add any other fields you expect from the case data
}
interface Cases {
  _id: string;
  loanId: string;
  caseType: string;
  caseSubType: string;
  severity: string;
  actionToBeTaken: string;
  personResponsible: string;
  createdAt: string;
  checker: string;
  escalateId: string;

  // add any other fields the case object has
}

// interface CreateCaseResponse {
//   message: string;
//   case: Cases;
// }
export interface SystemTriggerSwitchData {
  ewsTrigger: string;
  triggerId: string;
  switch: "on" | "off";
}

interface SeverityCount {
  Critical: number;
  High: number;
  Medium: number;
  Low: number;
}

interface BorrowerInfo {
  name: string;
  contact: string;
  email: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  dateOfBirth: string;
  occupation: string;
  annualIncome: string;
  pan: string;
  aadhaar: string;
}
interface HrmsData {
  EmployeeID: string;
  FirstName: string;
  LastName: string;
  DateOfBirth: Date;
  Gender: string;
  Email: string;
  Phone: number;
  Address: string;
  Department: string;
  Designation: string;
  DateOfJoining: Date;
  Salary: number;
  Status: string;
  ManagerID: string;
  "login ID": string;
  "Login Password": string;
  Tier: number;
  Checker: string;
  EscalateId: string;
}

export interface LmsData {
  LoanID: string;
  ApplicationID: string;
  CustomerID: string;
  CustomerName: string;
  ProductID: string;
  ProductType: string;
  SanctionedAmount: number;
  DisbursedAmount: number;
  DisbursementDate: string; // Converted to string (for simplicity in frontend)
  InterestRate: number;
  LoanTenureMonths: number; // Loan tenure in months
  EMIAmount: number;
  RepaymentStartDate: string; // Converted to string
  NextDueDate: string; // Converted to string
  LoanStatus: string; // e.g., Active, Closed, Default
  OutstandingPrincipal: number;
  OverdueAmount: number;
  PenaltyAmount: number;
  RepaymentFrequency: string; // e.g., Monthly, Quarterly
  LastPaymentDate: string; // Converted to string
  NPAStatus: string; // Non-Performing Asset status
  State: string; // Borrower's state
  Branch: string; // Branch handling the loan
  "EWS Trigger Name": string;
  "Trigger Parameter": string;
  "Trigger ID": string;
  "Trigger Threshold": number;
  "Current Value": number;
  "Is Triggered": string; // Triggered status (Yes/No)
  "Trigger Evaluation Timestamp": string;
  severity: string; // e.g., Critical, High
  targetaction: string;
  personresponsible: string;
  completionDeadline: string;
  CheckerId: string;
}

export interface DocumentEntry {
  _id: string;
  LoanID: string;
  DocumentID: string;
  EntityType: string;
  // Add other fields as per your schema
}

interface CommentEntry {
  _id: string;
  uniqueId: string;
  caseId: string;
  comment: string;
  createdBy: string;
  createdAt: string; // ISO string
}

interface UserInfo {
  firstName: string;
  lastName: string;
  department: string;
  employeeID: string;
  designation: string;
  tier: number;
}
interface Employee {
  FirstName: string;
  LastName: string;
  lat: number;
  lng: number;
}

interface LiveLocationsResponse {
  success: boolean;
  employeeIDs: Employee[];
}

export interface EmployeeIDEntry {
  EmployeeID: string;
  FirstName: string;
  LastName: string;
}

export interface EmployeeDetails {
  Checker: string;
  EscalateId: string;
}



export interface IReport {
  origin: string;
  uniqueId: string;
  reportId: string;
  borrowerId: string;
  currentSeverity: "Low" | "Medium" | "High" | "Critical" | "Unknown";
  status: "Open" | "Under Inv." | "Escalated" | "Resolved/Closed";
  createdAt: Date; // or Date
  updatedAt: Date; // or Date
}

interface ICheckerReq {
  _id: string;
  UniqueId: string;
  caseId: string;
  caseSequenceId: string;
  loanId?: string;
  state?: string;
  branch?: string;
  caseType?: string;
  caseSubType?: string;
  severity?: string;
  actionToBeTaken?: string;
  personResponsible?: string;
  status: "Pending" | "Accepted" | "Declined";
  previousCaseStatus: string;
  requestedCaseStatus: string;
  requestedAt?: Date;
  checkerId?: string;
  declineReason?: string;
  processedAt?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

// -------------------- INTERFACES --------------------

export interface ManualTrigger {
  origin: string; // Always 'Manual'
  uniqueId: string;
  caseSequenceId: string;
  loanId: string;
  manualTrigger: string;
  triggerID: string;
  caseSubType: {
    Description: string;
    severity: "Critical" | "High" | "Medium" | "Low";
    Details?: string;
  }[];
  targetAction: string[];
  employmentChange?: string;
  currentSeverity: "Critical" | "High" | "Medium" | "Low" | "Unknown";
  exceptionType?: string;
  discrepancyType?: string;
  impactLevel?: string;
  contactDifficulty?: string;
  urgencyLevel?: string;
  disputeCategory?: string;
  kycSubcategory?: string;
  personResponsible: string;
  checkerId?: string;
  completionDeadline: string; // ISO string
  status: "Open" | "Under Inventory" | "Resolved" | "Closed";
  createdBy: string;
  createdAt: string; // ISO string
  state?: string;
  branch?: string;
  comments: {
    comment: string;
    createdAt: string; // ISO string
    createdBy: string;
  }[];
}

export interface RadarChartData {
  caseType: string;
  count: number;
}
export interface ActionWithDepartment {
  action: string;
  Department?: string;
}
// Backend context interface with user and login function
interface BackendContextType {
  user: User | null;
  //normally login
  // login: (loginID: string, password: string) => Promise<boolean>;
  //chnagble db login
  login: (
    loginID: string,
    password: string,
    selectedProject: string
  ) => Promise<boolean>;
  getCases: (
    queryParams: Record<string, string | undefined>
  ) => Promise<{ data: Case[]; severityCounts: SeverityCount } | null>;
  getCaseById: (id: string) => Promise<Case | null>;
  getBorrowerInfo: (customerId: string) => Promise<BorrowerInfo | null>;
  getLmsDataByLoanId: (loanId: string) => Promise<LmsData | null>;
  getCaseDocuments: (loanId: string) => Promise<DocumentEntry[] | null>;
  getComments: (params: {
    caseId?: string;
    uniqueId?: string;
  }) => Promise<CommentEntry[] | null>;
  createComment: (
    uniqueId: string,
    comment: string,
    createdBy: string
  ) => Promise<CommentEntry | null>; // Added this line
  deleteComment: (uniqueId: string, commentId: string) => Promise<boolean>;
  updateComment: (
    uniqueId: string,
    commentId: string,
    updatedComment: string
  ) => Promise<CommentEntry | null>;
  fetchUserInfo: () => Promise<void>;
  userInfo: UserInfo | null;
  getCasesByCustomerId: (customerId: string) => Promise<Case[] | null>;
  changeCaseStatus: (uniqueId: string, status: string) => Promise<boolean>;
  escalateCase: (uniqueId: string) => Promise<boolean>;
  getAvailableUsers: () => Promise<AvailableUser[] | null>;
  reassignCase: (
    uniqueId: string,
    employeeID: string,
    Checker: string,
    EscalateId: string
  ) => Promise<boolean>;
  requestResolution: (uniqueId: string, Checker: string) => Promise<boolean>;
  //Manuall trigger
  getAllLoanIds: () => Promise<string[] | null>;
  getAllManualTriggers: () => Promise<ManualTrigger[] | null>;
  getDescriptionsByManualTrigger: (manualTrigger: string) => Promise<string[]>;
  getTargetActionByManualTrigger: (manualTrigger: string) => Promise<string[]>;
  getAllEmployeeIDs: () => Promise<EmployeeIDEntry[] | null>;
  getEmployeeDetailsByID: (
    employeeID: string
  ) => Promise<EmployeeDetails | null>;
  createCase: (caseData: {
    loanId: string;
    caseType: string;
    caseSubType: string;
    severity: string;
    actionToBeTaken: string;
    personResponsible: string;
    createdAt: string;
    checker: string;
    escalateId: string;
    triggerID: string;
  }) => Promise<{ message: string; case: Cases } | null>;
  createManualTrigger: (
    triggerData: Partial<ManualTrigger>
  ) => Promise<ManualTrigger | null>;
  getAllEwsTriggers: () => Promise<SystemTriggerSwitchData[] | null>;
  toggleSystemTrigger: (
    triggerId: string
  ) => Promise<SystemTriggerSwitchData | null>;
  getAllEmployees: () => Promise<HrmsData[] | null>;
  updateCheckerEscalateByEmployeeID: (
    employeeID: string,
    updates: Partial<{ Checker: string; EscalateId: string }>
  ) => Promise<boolean>;
  deleteManualTrigger: (triggerId: string) => Promise<boolean>;
  getAllReports: () => Promise<IReport[] | null>;
  deleteReport: (reportId: string) => Promise<boolean>;
  uploadExcelFile: (file: File, collectionName: string) => Promise<string>;
  getAllCheckerRequests: (
    employeeID: string,
    checkerId: string
  ) => Promise<ICheckerReq[] | null>;
  approveCheckerRequest: (uniqueId: string) => Promise<boolean>;
  declineCheckerRequest: (
    uniqueId: string,
    comment: string,
    createdBy: string
  ) => Promise<boolean>;
  evaluateAndCreateSystemTriggers: () => Promise<boolean>;
  getLiveLocations:()=> Promise<LiveLocationsResponse>;
  getSeverityCount: () => Promise<{ severity: string; count: number }[]>;
  getRadarChartDataByCaseType: () => Promise<RadarChartData[] | null>;
  getCaseCountByStatus: () => Promise<{ status: string; count: number }[]>;
  logout: () => Promise<void>;
  getCaseAgeDistribution: () => Promise<
    { label: string; value: number }[] | null
  >;
  // switchDatabase: (dbKey: 'housingLoan' | 'workingCapital') => Promise<string | null>;
  getAllActionsAndCommentsByLoanIdAndUniqueId: (
    loanId: string,
    uniqueId: string
  ) => Promise<any[] | null>;
  addActionToCase: (
    loanId: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    createdBy: string
  ) => Promise<boolean>;
  addCommentToAction: (
    loanId: string,
    uniqueId: string,
    actionId: string,
    text: string,
    createdBy: string
  ) => Promise<any | null>;
  addRecommendedActionsToCase: (
    loanId: string,
    uniqueId: string
  ) => Promise<boolean>;
  getActionsByLoanIdUniqueIdAndTriggerId: (
    loanId: string,
    uniqueId: string,
    triggerID: string
  ) => Promise<any[] | null>;
  toggleWatchlist: (
    uniqueId: string
  ) => Promise<{ success: boolean; watchlist: boolean } | null>;
  getCaseCountByDepartmentKey: (
    departmentKey: string
  ) => Promise<{ caseType: string; count: number }[] | null>;
  // getCaseCountByBranch: () => Promise<
  //   { branch: string; count: number }[] | null
  // >;
  getCaseCountByState: () => Promise<{ state: string; count: number }[] | null>;

  getCaseCountByBranch: (
    state: string
  ) => Promise<{ branch: string; count: number }[] | null>;

  getCaseCountBySeverityInBranch: (
    branch: string
  ) => Promise<{ severity: string; count: number }[] | null>;
  getCaseCountByCaseTypeInBranchAndSeverity: (
    branch: string,
    severity: string
  ) => Promise<{ caseType: string; count: number }[] | null>;
  getRootCauseCountByCaseType: (
    branch: string,
    caseType: string
  ) => Promise<
    { rootCauseName: string; issue: string; count: number }[] | null
  >;

  getActiveVsResolvedCasesByMonth: () => Promise<
    { month: string; active: number; resolved: number }[]
  >;
  //drilldown
  getCasesBySeverityForEmployee: (
    employeeID: string
  ) => Promise<{ severity: string; count: number }[]>;
  getCaseTypesBySeverityAndEmployee: (
    employeeID: string,
    severity: string
  ) => Promise<{ caseType: string; count: number }[]>;
  getCaseCountByActionableTrigger: (
    userHrmsDept: string
  ) => Promise<{ caseType: string; count: number }[] | null>;
  generateCasesFromPopup: (
    cases: { LoanID: string; PersonResponsible: string }[]
  ) => Promise<{
    success: boolean;
    message: string;
    cases: any[];
    reports: any[];
  } | null>;
  updateCbrEad: (data: { triggerId: string; totalEAD: number }) => Promise<any>;
  processDisbursementTechVeri: (formData: FormData) => Promise<any[] | null>;
  createCasesFromDisbTechVeri: (cases: any[]) => Promise<any>;
  previewFinalCollectionFilteredRows: (files: File[]) => Promise<{
    success: boolean;
    totalMatchedAppNosCount: number;
    filteredBucketCount: number;
    filteredData: any[];
  } | null>;
  createCasesFromFinalCollection: (
    mappings: {
      appNo: string;
      severity: string;
      personResponsible: string;
    }[],
    filteredRows: any[]
  ) => Promise<{
    success: boolean;
    message: string;
    createdCases: any[];
    createdReports: any[];
  } | null>;
  previewMissingDisbursedApplications: (
    file1: File,
    file2: File
  ) => Promise<any[] | null>;
  createCasesFromMissingDisbursementData: (
    file1: File,
    file2: File,
    mappings: {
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
  previewFilterExcelByColumnsDPD: (file: File) => Promise<{
    success: boolean;
    matchedCaseCount: number;
    totalEAD: number;
    data: any[];
  } | null>;
  createCasesFromDPDFilteredData: (
    matchedData: any[],
    mappings: {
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

  //////////////////////////////////////////////////
  //new action cahnges
  getActionsFromNextBest123: (
    loanId: string,
    uniqueId: string,
    triggerID: string
  ) => Promise<ActionWithDepartment[] | null>;

  addflowchartActionToCase: (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    createdBy: string
  ) => Promise<boolean>;
  getCommentsTextFromNextBest123: (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string
  ) => Promise<string[] | null>;
  addCommentToCaseAction: (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string,
    actionMongoId: string,
    comment: string,
    createdBy: string
  ) => Promise<any | null>;
  getSubActionsFromNextBest: (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string,
    comment?: string
  ) => Promise<string[] | null>;
  createActionInCase: (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string,
    comment: string,
    subActions: string,
    createdBy: string
  ) => Promise<boolean>;
  updateCasePersonResponsibleFromNext: (
    PersonResponsible: string,
    triggerID: string,
    uniqueId: string
  ) => Promise<boolean>;
  deleteActionComment: (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    actionId: string,
    commentId: string
  ) => Promise<boolean>;
  uploadCaseAttachment: (
    uniqueId: string,
    file: File,
    uploadedBy: string
  ) => Promise<{ fileName: string; filePath: string } | null>;
  downloadCaseAttachment: (fileName: string) => string;
}

// Create the backend context
const BackendContext = createContext<BackendContextType | undefined>(undefined);

// BackendProvider component that uses the context
export const BackendProvider = ({ children }: { children: ReactNode }) => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const baseUrl = import.meta.env.VITE_API_BASE_URL;
  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (storedUser) {
      setUser(JSON.parse(storedUser));
      fetchUserInfo(); // ⬅️ ensure userInfo gets updated on refresh
    }
  }, []);
  // Login function using axios to communicate with backend API
  // const login = async (loginID: string, password: string) => {
  //   try {
  //     const response = await axios.post<LoginResponse>(
  //       `${baseUrl}/api/user/login`,
  //       { loginID, password },
  //       { withCredentials: true }
  //     );
  //     setUser(response.data.user);
  //     return true;
  //   } catch (error) {
  //     console.error('Login failed:', error);
  //     return false;
  //   }
  // };
  //normal login
  // const login = async (loginID: string, password: string) => {
  //   try {
  //     const response = await axios.post<LoginResponse>(
  //       `${baseUrl}/api/user/login`,
  //       { loginID, password },
  //       { withCredentials: true }
  //     );
  //     setUser(response.data.user);
  //     localStorage.setItem('user', JSON.stringify(response.data.user));

  //     await fetchUserInfo(); // ⬅Fetch full userInfo after login

  //     return true;
  //   } catch (error) {
  //     console.error('Login failed:', error);
  //     return false;
  //   }
  // };
  //changable db login
  const login = async (
    loginID: string,
    password: string,
    selectedProject: string
  ) => {
    try {
      const response = await axios.post<LoginResponse>(
        `${baseUrl}/api/user/login`,
        { loginID, password, selectedProject }, // Send selectedProject also
        { withCredentials: true }
      );

      setUser(response.data.user);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      await fetchUserInfo(); // ⬅ Fetch full userInfo after login

      return true;
    } catch (error) {
      console.error("Login failed:", error);
      return false;
    }
  };

  const logout = async () => {
    try {
      await axios.post(
        `${baseUrl}/api/user/logout`,
        {},
        { withCredentials: true }
      );
      navigate("/", { replace: true });
      setUser(null); // Clear user from context
      localStorage.removeItem("user");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  // Fetch user info
  const fetchUserInfo = async () => {
    try {
      const response = await axios.get<{
        firstName: string;
        lastName: string;
        department: string;
        employeeID: string;
        tier: number;
        designation: string;
      }>(`${baseUrl}/api/user/user-info`, { withCredentials: true });
      // console.log(response.data)
      setUserInfo(response.data);
    } catch (error) {
      console.error("Error fetching user info:", error);
    }
  };

  useEffect(() => {
    fetchUserInfo(); // Automatically fetch user info when component mounts
  }, []);

  // Function to fetch cases from the backend
  // const getCases = async (queryParams: Record<string, string | undefined>) => {
  //   try {
  //     const response = await axios.get<{ success: boolean, data: Case[], severityCounts: SeverityCount }>(
  //       `${baseUrl}/api/case/cases`,
  //       { params: queryParams, withCredentials: true }
  //     );
  //     if (response.data.success) {
  //       // console.log(response.data)
  //       return response.data; // Return case data and severity counts
  //     }
  //     return null;
  //   } catch (error) {
  //     console.error('Failed to fetch cases:', error);
  //     return null;
  //   }
  // };
  const getCases = async (queryParams: Record<string, string | undefined>) => {
    try {
      const response = await axios.get<{
        success: boolean;
        data: Case[];
        severityCounts: SeverityCount;
      }>(`${baseUrl}/api/case/cases`, {
        params: queryParams,
        withCredentials: true,
      });
      if (response.data.success) {
        // console.log(response.data)
        return response.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch cases:", error);
      return null;
    }
  };

  //get cases employee id
  const getCaseById = async (id: string): Promise<Case | null> => {
    try {
      const response = await axios.get<{ success: boolean; data: Case }>(
        `${baseUrl}/api/case/cases/${id}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch case by ID:", error);
      return null;
    }
  };
  //get cases acc to customer id
  const getCasesByCustomerId = async (
    customerId: string
  ): Promise<Case[] | null> => {
    try {
      const response = await axios.get<{ success: boolean; data: Case[] }>(
        `${baseUrl}/api/case/cases/customerId/${customerId}`,
        { withCredentials: true }
      );

      if (response.data.success) {
        // console.log(response.data.data)
        return response.data.data;
      }

      return null;
    } catch (error) {
      console.error("Failed to fetch cases by CustomerID:", error);
      return null;
    }
  };

  //To get browwers data
  const getBorrowerInfo = async (
    customerId: string
  ): Promise<BorrowerInfo | null> => {
    try {
      const response = await axios.get<{
        success: boolean;
        data: BorrowerInfo;
      }>(`${baseUrl}/api/case/borrower-info/${customerId}`, {
        withCredentials: true,
      });

      if (response.data.success) {
        //console.log(response.data.data)
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch borrower info:", error);
      return null;
    }
  };
  //To get Loand details
  const getLmsDataByLoanId = async (
    loanId: string
  ): Promise<LmsData | null> => {
    try {
      const response = await axios.get<{ success: boolean; data: LmsData }>(
        `${baseUrl}/api/case/lms/${loanId}`,
        { withCredentials: true }
      );
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch LMS data:", error);
      return null;
    }
  };

  //to get case details
  const getCaseDocuments = async (
    loanId: string
  ): Promise<DocumentEntry[] | null> => {
    try {
      const response = await axios.get<{
        success: boolean;
        data: DocumentEntry[];
      }>(`${baseUrl}/api/case/documents/${loanId}`, { withCredentials: true });
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch documents:", error);
      return null;
    }
  };

  //get comments
  const getComments = async (params: {
    caseId?: string;
    uniqueId?: string;
  }): Promise<CommentEntry[] | null> => {
    try {
      // Use the correct endpoint for uniqueId, ensure it's properly used in the URL
      const url = params.uniqueId
        ? `${baseUrl}/api/case/showComments/${params.uniqueId}`
        : `${baseUrl}/api/case/showComments/${params.caseId}`;

      const response = await axios.get<{
        success: boolean;
        comments: CommentEntry[];
      }>(url, {
        withCredentials: true,
      });

      if (response.data.success) {
        return response.data.comments;
      }

      return null;
    } catch (error) {
      console.error("Failed to fetch comments:", error);
      return null;
    }
  };

  //make new commnets
  const createComment = async (
    uniqueId: string,
    comment: string,
    createdBy: string
  ): Promise<CommentEntry | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        data: CommentEntry;
      }>(
        `${baseUrl}/api/case/addComments/${uniqueId}`,
        { comment, createdBy },
        { withCredentials: true }
      );

      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to add comment:", error);
      return null;
    }
  };

  //update comments
  const updateComment = async (
    uniqueId: string,
    commentId: string,
    updatedComment: string
  ): Promise<CommentEntry | null> => {
    try {
      const response = await axios.patch<{
        success: boolean;
        message: string;
        data: CommentEntry;
      }>(
        `${baseUrl}/api/case/updateComments/${uniqueId}/${commentId}`,
        { updatedComment },
        { withCredentials: true }
      );

      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to update comment:", error);
      return null;
    }
  };

  //delete commnets
  const deleteComment = async (
    uniqueId: string,
    commentId: string
  ): Promise<boolean> => {
    try {
      const response = await axios.delete<{
        success: boolean;
        message: string;
      }>(`${baseUrl}/api/case/deleteComments/${uniqueId}/${commentId}`, {
        withCredentials: true,
      });

      return response.data.success;
    } catch (error) {
      console.error("Failed to delete comment:", error);
      return false;
    }
  };

  //chamge case status
  const changeCaseStatus = async (
    uniqueId: string,
    status: string
  ): Promise<boolean> => {
    try {
      const response = await axios.patch<{ success: boolean; message: string }>(
        `${baseUrl}/api/case/cases/changeStatus/${uniqueId}`,
        { Status: status },
        { withCredentials: true }
      );

      return response.data.success;
    } catch (error) {
      console.error("Failed to change case status:", error);
      return false;
    }
  };
  //esclate case
  const escalateCase = async (uniqueId: string): Promise<boolean> => {
    try {
      const response = await axios.post<{ success: boolean; message: string }>(
        `${baseUrl}/api/case/cases/${uniqueId}/escalate`,
        {},
        { withCredentials: true }
      );

      if (response.data.success) {
        return true; // Return true if escalation is successful
      }
      return false;
    } catch (error) {
      console.error("Failed to escalate case:", error);
      return false;
    }
  };

  //Get availabe users in dropdown
  const getAvailableUsers = async (): Promise<AvailableUser[] | null> => {
    try {
      const response = await axios.get<{
        success: boolean;
        data: AvailableUser[];
      }>(`${baseUrl}/api/case/reassign/available-users`, {
        withCredentials: true,
      });
      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Failed to fetch available users:", error);
      return null;
    }
  };

  // Reassign case
  const reassignCase = async (
    uniqueId: string,
    employeeID: string,
    Checker: string,
    EscalateId: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        data: Case;
      }>(
        `${baseUrl}/api/case/cases/${uniqueId}/reassign`,
        {
          employeeID,
          Checker,
          EscalateId,
        },
        {
          withCredentials: true,
        }
      );

      return response.data.success;
    } catch (error) {
      console.error("Failed to reassign case:", error);
      return false;
    }
  };

  //Request resolution
  const requestResolution = async (
    uniqueId: string,
    Checker: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<{ success: boolean }>(
        `${baseUrl}/api/case/cases/${uniqueId}/request-resolution`,
        { Checker },
        { withCredentials: true }
      );

      return response.data.success;
    } catch (error) {
      console.error("Failed to request resolution:", error);
      return false;
    }
  };

  //Manuall trigger
  const getAllLoanIds = async (): Promise<string[] | null> => {
    try {
      const response = await axios.get<{ loanIds: string[] }>(
        `${baseUrl}/api/manualTrigger/loan-ids`,
        { withCredentials: true }
      );
      return response.data.loanIds;
    } catch (error) {
      console.error("Failed to fetch Loan IDs:", error);
      return null;
    }
  };

  const getAllManualTriggers = async (): Promise<ManualTrigger[] | null> => {
    try {
      // console.log("Calling getAllManualTriggers");
      const response = await axios.get<{ triggers: ManualTrigger[] }>(
        `${baseUrl}/api/manualTrigger/manual-triggers`,
        { withCredentials: true }
      );
      console.log("API response data:", response.data);

      if (response.data.triggers && Array.isArray(response.data.triggers)) {
        // console.log("success");
        // console.log(response.data.triggers);
        return response.data.triggers;
      } else {
        console.log("No triggers found or response invalid");
      }

      return null;
    } catch (error) {
      console.error("Failed to fetch manual triggers:", error);
      return null;
    }
  };

  const getDescriptionsByManualTrigger = async (
    manualTrigger: string
  ): Promise<string[]> => {
    try {
      const response = await axios.post<{ descriptions: string[] }>(
        `${baseUrl}/api/manualTrigger/descriptions`,
        { manualTrigger },
        { withCredentials: true }
      );
      // console.log(response.data.descriptions)
      return response.data.descriptions;
    } catch (error) {
      console.error("Error fetching descriptions by manual trigger:", error);
      return [];
    }
  };

  const getTargetActionByManualTrigger = async (
    manualTrigger: string
  ): Promise<string[]> => {
    try {
      const response = await axios.post<{ targetAction: string[] }>(
        `${baseUrl}/api/manualTrigger/targetAction`,
        { manualTrigger },
        { withCredentials: true }
      );
      return response.data.targetAction || [];
    } catch (error) {
      console.error("Error fetching targetAction by manual trigger:", error);
      return [];
    }
  };

  const getAllEmployeeIDs = async (): Promise<EmployeeIDEntry[] | null> => {
    try {
      const response = await axios.get<{ employeeIDs: EmployeeIDEntry[] }>(
        `${baseUrl}/api/manualTrigger/employees/ids`,
        { withCredentials: true }
      );
      // console.log(response.data.employeeIDs)
      return response.data.employeeIDs;
    } catch (error) {
      console.error("Failed to fetch employee IDs:", error);
      return null;
    }
  };

  const getEmployeeDetailsByID = async (
    employeeID: string
  ): Promise<EmployeeDetails | null> => {
    try {
      const response = await axios.get<{ employee: EmployeeDetails }>(
        `${baseUrl}/api/manualTrigger/employees/${employeeID}`, // Adjust path as needed
        { withCredentials: true }
      );

      // Return just the employee details object
      return response.data.employee;
    } catch (error) {
      console.error("Failed to fetch employee details:", error);
      return null;
    }
  };

  const createCase = async (caseData: {
    loanId: string;
    caseType: string;
    caseSubType: string;
    severity: string;
    actionToBeTaken: string;
    personResponsible: string;
    createdAt: string;
    checker: string;
    escalateId: string;
    triggerID: string;
  }): Promise<{ message: string; case: Cases } | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        case: Cases;
      }>(`${baseUrl}/api/manualTrigger/case/create`, caseData, {
        withCredentials: true,
      });
      if (response.data.success) {
        console.log(response.data.case);
        return { message: response.data.message, case: response.data.case };
      }
      return null;
    } catch (error) {
      console.error("Failed to create case:", error);
      return null;
    }
  };

  //create manual trigger
  const createManualTrigger = async (
    triggerData: Partial<ManualTrigger>
  ): Promise<ManualTrigger | null> => {
    try {
      const response = await axios.post<ManualTrigger>(
        `${baseUrl}/api/studio/createTrigger`, // adjust the route as per your backend API
        triggerData,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to create manual trigger:", error);
      return null;
    }
  };

  const getAllEwsTriggers = async (): Promise<
    SystemTriggerSwitchData[] | null
  > => {
    try {
      const response = await axios.get<{
        success: boolean;
        triggers: SystemTriggerSwitchData[];
      }>(`${baseUrl}/api/studio/getData`, { withCredentials: true });
      if (response.data.success) {
        return response.data.triggers;
      } else {
        return null;
      }
    } catch (error) {
      console.error("Failed to fetch EWS triggers:", error);
      return null;
    }
  };
  const toggleSystemTrigger = async (
    triggerId: string
  ): Promise<SystemTriggerSwitchData | null> => {
    try {
      const response = await axios.patch<{
        message: string;
        data: SystemTriggerSwitchData;
      }>(
        `${baseUrl}/api/studio/toggle/${triggerId}`,
        {},
        { withCredentials: true }
      );

      return response.data.data;
    } catch (error) {
      console.error("Failed to toggle system trigger:", error);
      return null;
    }
  };

  //get all employess for studio
  const getAllEmployees = async (): Promise<HrmsData[] | null> => {
    try {
      const response = await axios.get<HrmsData[]>(
        `${baseUrl}/api/studio/employees`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to fetch all employees:", error);
      return null;
    }
  };

  const updateCheckerEscalateByEmployeeID = async (
    employeeID: string,
    updates: Partial<{ Checker: string; EscalateId: string }>
  ): Promise<boolean> => {
    try {
      const response = await axios.patch(
        `${baseUrl}/api/studio/employees/${employeeID}/update-checker-escalate`,
        updates,
        { withCredentials: true }
      );

      return response.status === 200;
    } catch (error) {
      console.error("Failed to update Checker/EscalateId for employee:", error);
      return false;
    }
  };

  const deleteManualTrigger = async (triggerId: string): Promise<boolean> => {
    try {
      const response = await axios.delete(
        `${baseUrl}/api/studio/deleteTrigger/${triggerId}`,
        { withCredentials: true }
      );

      return response.status === 200;
    } catch (error) {
      console.error("Error deleting manual trigger:", error);
      return false;
    }
  };

  const getAllReports = async (): Promise<IReport[] | null> => {
    try {
      const response = await axios.get<IReport[]>(
        `${baseUrl}/api/report/showReport`,
        {
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching reports:", error);
      return null;
    }
  };

  const deleteReport = async (reportId: string): Promise<boolean> => {
    try {
      const response = await axios.delete<{ message: string; data: IReport }>(
        `${baseUrl}/api/report/deleteReport/${reportId}`,
        { withCredentials: true }
      );
      console.log("Deleted report:", response.data.data);
      return true;
    } catch (error) {
      console.error("Error deleting report:", error);
      return false;
    }
  };

  const uploadExcelFile = async (
    file: File,
    collectionName: string
  ): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("collectionName", collectionName);

      const response = await axios.post<any>(
        `${baseUrl}/api/excel/uploadFiles`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      return response.data.message;
    } catch (error: any) {
      console.error(
        "Error uploading Excel file:",
        error.response?.data || error.message
      );
      throw new Error(error.response?.data?.message || "Upload failed");
    }
  };

  const getAllCheckerRequests = async (
    employeeID: string,
    checkerId: string
  ): Promise<ICheckerReq[] | null> => {
    try {
      const response = await axios.get<{
        success: boolean;
        data: ICheckerReq[];
      }>(`${baseUrl}/api/checker/checker-requests`, {
        params: { employeeID, checkerId },
        withCredentials: true,
      });
      return response.data.data;
    } catch (error) {
      console.error("Error fetching checker requests:", error);
      return null;
    }
  };

  const approveCheckerRequest = async (uniqueId: string): Promise<boolean> => {
    try {
      const response = await axios.put<{ success: boolean }>(
        `${baseUrl}/api/checker/checker-requests/approve/${uniqueId}`,
        {},
        {
          withCredentials: true, // Important for cookie sending
        }
      );
      return response.data.success;
    } catch (error) {
      console.error("Error approving checker request:", error);
      return false;
    }
  };

  const declineCheckerRequest = async (
    uniqueId: string,
    comment: string,
    createdBy: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<{ success: boolean }>(
        `${baseUrl}/api/checker/decline/${uniqueId}`,
        { comment, createdBy }, // POST body
        { withCredentials: true } // config
      );

      return response.data.success;
    } catch (error) {
      console.error("Error declining checker request:", error);
      return false;
    }
  };

  const evaluateAndCreateSystemTriggers = async (): Promise<boolean> => {
    try {
      const response = await axios.post<{ success: boolean }>(
        `${baseUrl}/api/systemTrigger/evaluate-triggers`,
        {}, // empty body
        { withCredentials: true }
      );

      console.log("System trigger evaluation completed.");
      return response.data.success;
    } catch (error) {
      console.error("Error evaluating system triggers:", error);
      return false;
    }
  };

  //Dashboar
  type SeverityCountResponse = {
    success: boolean;
    data: { severity: string; count: number }[];
  };

  const getSeverityCount = async (): Promise<
    { severity: string; count: number }[]
  > => {
    try {
      const response = await axios.get<SeverityCountResponse>(
        `${baseUrl}/api/dasboardCharts/severity-count`,
        {
          withCredentials: true,
        }
      );

      return response.data.data;
    } catch (error) {
      console.error("Error fetching severity count:", error);
      return [];
    }
  };

  //radar
  const getRadarChartDataByCaseType = async (): Promise<
    RadarChartData[] | null
  > => {
    try {
      const response = await axios.get<RadarChartData[]>(
        `${baseUrl}/api/dasboardCharts/radar/case-type`,
        {
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      console.error("Failed to fetch radar chart data by case type:", error);
      return null;
    }
  };

  const getCaseCountByStatus = async (): Promise<
    { status: string; count: number }[]
  > => {
    try {
      const response = await axios.get<{ status: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/cases/status-count`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by status:", error);
      return [];
    }
  };

  const getCaseAgeDistribution = async (): Promise<
    { label: string; value: number }[] | null
  > => {
    try {
      const response = await axios.get<{
        success: boolean;
        data: { label: string; value: number }[];
      }>(`${baseUrl}/api/dasboardCharts/case-age-distribution`, {
        withCredentials: true,
      });

      if (response.data.success) {
        return response.data.data;
      }
      return null;
    } catch (error) {
      console.error("Error fetching case age distribution:", error);
      return null;
    }
  };

  //change database
  // const switchDatabase = async (dbKey: 'housingLoan' | 'workingCapital'): Promise<string | null> => {
  //   try {
  //     const response = await axios.get<{ message: string }>(`${baseUrl}/api/dbRoutes/switch-db?db=${dbKey}`,{ withCredentials: true });
  //     return response.data.message;
  //   } catch (error: any) {
  //     console.error('Failed to switch database:', error.message);
  //     return null;
  //   }
  // };

  const getAllActionsAndCommentsByLoanIdAndUniqueId = async (
    loanId: string,
    uniqueId: string
  ): Promise<any[] | null> => {
    try {
      const response = await axios.get<{ success: boolean; data: any[] }>(
        `${baseUrl}/api/case/actions-comments/${loanId}/${uniqueId}`,
        { withCredentials: true }
      );

      if (response.data.success) {
        return response.data.data;
      }

      return null;
    } catch (error) {
      console.error("Failed to fetch actions and comments:", error);
      return null;
    }
  };

  interface AddActionResponse {
    success: boolean;
    message?: string;
    [key: string]: any; // optional, for any other props
  }
  const addActionToCase = async (
    loanId: string,
    uniqueId: string,
    action: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<AddActionResponse>(
        `${baseUrl}/api/case/cases/${loanId}/${uniqueId}/actions`,
        { action },
        { withCredentials: true }
      );

      if (response.data.success) {
        console.log("Action added successfully:", response.data);
        return true;
      } else {
        console.error("Failed to add action:", response.data.message);
        return false;
      }
    } catch (error) {
      console.error("Error adding action:", error);
      return false;
    }
  };

  interface Action {
    _id: string;
    actionToBeTaken: string;
    personResponsible: string;
    status: string;
    comments: {
      text: string;
      date: string; // ISO string
      createdBy: string;
    }[];
  }
  const addCommentToAction = async (
    loanId: string,
    uniqueId: string,
    actionId: string,
    text: string,
    createdBy: string
  ): Promise<Action | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        data: Action;
      }>(
        `${baseUrl}/api/case/cases/${loanId}/${uniqueId}/actions/${actionId}/comments`,
        {
          text,
          createdBy,
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        return response.data.data; // This is the updated Action
      } else {
        console.error(
          "Failed to add comment to action:",
          response.data.message
        );
        return null;
      }
    } catch (error) {
      console.error("Error adding comment to action:", error);
      return null;
    }
  };

  interface AddRecommendedActionsResponse {
    success: boolean;
    message?: string;
    data?: any[]; // If your controller returns AllActionsToBeOrTaken array
    [key: string]: any; // for any additional props
  }
  const addRecommendedActionsToCase = async (
    loanId: string,
    uniqueId: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<AddRecommendedActionsResponse>(
        `${baseUrl}/api/case/cases/${loanId}/${uniqueId}/recommended-actions`,
        {},
        { withCredentials: true }
      );

      if (response.data.success) {
        console.log("Recommended actions added successfully:", response.data);
        return true;
      } else {
        console.error(
          "Failed to add recommended actions:",
          response.data.message
        );
        return false;
      }
    } catch (error) {
      console.error("Error adding recommended actions:", error);
      return false;
    }
  };

  const getActionsByLoanIdUniqueIdAndTriggerId = async (
    loanId: string,
    uniqueId: string,
    triggerID: string
  ): Promise<any[] | null> => {
    try {
      const response = await axios.get<{ actions: any[] }>(
        `${baseUrl}/api/case/actions/${loanId}/${uniqueId}/${triggerID}`,
        { withCredentials: true }
      );
      return response.data.actions || [];
    } catch (error) {
      console.error(
        "Error fetching actions by loanId, uniqueId, and triggerID:",
        error
      );
      return null;
    }
  };

  const toggleWatchlist = async (
    uniqueId: string
  ): Promise<{ success: boolean; watchlist: boolean } | null> => {
    try {
      const response = await axios.patch<{
        success: boolean;
        message: string;
        data: { uniqueId: string; watchlist: boolean };
      }>(
        `${baseUrl}/api/case/cases/${uniqueId}/toggle-watchlist`,
        {},
        { withCredentials: true }
      );

      if (response.data.success) {
        return {
          success: true,
          watchlist: response.data.data.watchlist,
        };
      }
      return null;
    } catch (error) {
      console.error("Failed to toggle watchlist:", error);
      return null;
    }
  };

  const getCaseCountByDepartmentKey = async (
    departmentKey: string
  ): Promise<{ caseType: string; count: number }[] | null> => {
    try {
      const response = await axios.get<{ caseType: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/department-case-count/${departmentKey}`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by department key:", error);
      return null;
    }
  };
  //graph by state
  const getCaseCountByState = async (): Promise<
    { state: string; count: number }[] | null
  > => {
    try {
      const response = await axios.get<{ state: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/case-count-by-state`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by state:", error);
      return null;
    }
  };

  // const getCaseCountByBranch = async (): Promise<
  //   { branch: string; count: number }[] | null
  // > => {
  //   try {
  //     const response = await axios.get<{ branch: string; count: number }[]>(
  //       `${baseUrl}/api/dasboardCharts/case-count-by-branch`,
  //       { withCredentials: true }
  //     );
  //     return response.data;
  //   } catch (error) {
  //     console.error("Error fetching case count by branch:", error);
  //     return null;
  //   }
  // };
  const getCaseCountByBranch = async (
    state: string
  ): Promise<{ branch: string; count: number }[] | null> => {
    try {
      const encodedState = encodeURIComponent(state); //  Encode special characters
      const response = await axios.get<{ branch: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/case-count-by-branch/${encodedState}`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by branch:", error);
      return null;
    }
  };

  const getCaseCountBySeverityInBranch = async (
    branch: string
  ): Promise<{ severity: string; count: number }[] | null> => {
    try {
      const response = await axios.get<{ severity: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/case-count-by-severity/${branch}`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by severity in branch:", error);
      return null;
    }
  };

  const getCaseCountByCaseTypeInBranchAndSeverity = async (
    branch: string,
    severity: string
  ): Promise<{ caseType: string; count: number }[] | null> => {
    try {
      const response = await axios.get<{ caseType: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/case-count-by-casetype/${branch}/${severity}`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by case type:", error);
      return null;
    }
  };
  const getRootCauseCountByCaseType = async (
    branch: string,
    caseType: string
  ): Promise<
    { rootCauseName: string; issue: string; count: number }[] | null
  > => {
    try {
      const response = await axios.get<
        { rootCauseName: string; issue: string; count: number }[]
      >(
        `${baseUrl}/api/dasboardCharts/cases/rootcause/${encodeURIComponent(
          branch
        )}/${encodeURIComponent(caseType)}`,
        { withCredentials: true }
      );

      return response.data;
    } catch (error) {
      console.error("Error fetching root cause count by case type:", error);
      return null;
    }
  };

  const getActiveVsResolvedCasesByMonth = async (): Promise<
    { month: string; active: number; resolved: number }[]
  > => {
    try {
      const response = await axios.get<
        { month: string; active: number; resolved: number }[]
      >(`${baseUrl}/api/dasboardCharts/active-vs-resolved`, {
        withCredentials: true,
      });
      return response.data;
    } catch (error) {
      console.error("Error fetching active vs resolved cases by month:", error);
      return [];
    }
  };

  const getCasesBySeverityForEmployee = async (
    employeeID: string
  ): Promise<{ severity: string; count: number }[]> => {
    try {
      const response = await axios.get<{ severity: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/severity-count/${employeeID}`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case severity counts for employee:", error);
      return [];
    }
  };

  const getCaseTypesBySeverityAndEmployee = async (
    employeeID: string,
    severity: string
  ): Promise<{ caseType: string; count: number }[]> => {
    try {
      const response = await axios.get<{ caseType: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/caseType-by-severity`,
        {
          params: { employeeID, severity },
          withCredentials: true,
        }
      );
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching case types by severity for employee:",
        error
      );
      return [];
    }
  };

  const getCaseCountByActionableTrigger = async (
    userHrmsDept: string
  ): Promise<{ caseType: string; count: number }[] | null> => {
    try {
      const encodedUserHrmsDept = encodeURIComponent(userHrmsDept);
      const response = await axios.get<{ caseType: string; count: number }[]>(
        `${baseUrl}/api/dasboardCharts/cases-by-actionable-trigger?userHrmsDept=${encodedUserHrmsDept}`,
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error fetching case count by actionable trigger:", error);
      return null;
    }
  };
  const generateCasesFromPopup = async (
    cases: { LoanID: string; PersonResponsible: string }[]
  ): Promise<{
    success: boolean;
    message: string;
    cases: any[];
    reports: any[];
  } | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        cases: any[];
        reports: any[];
      }>(
        `${baseUrl}/api/manualTrigger/case/generate-batch`, // This endpoint is `generate-batch`
        cases,
        { withCredentials: true }
      );
      if (response.data.success) {
        return response.data;
      }
      return null;
    } catch (error) {
      console.error("API call to generate cases failed:", error);
      throw error;
    }
  };
  const updateCbrEad = async (data: {
    triggerId: string;
    totalEAD: number;
  }) => {
    try {
      const response = await axios.post(
        `${baseUrl}/api/manualTrigger/update-cbr-ead`, // Using the manualTrigger route for consistency
        data, // The body of the request, containing triggerId and totalEAD
        { withCredentials: true } // Crucial for authentication
      );
      return response.data;
    } catch (error) {
      console.error("Error updating CBR EAD:", error);
      throw error;
    }
  };
  const processDisbursementTechVeri = async (
    formData: FormData
  ): Promise<any[] | null> => {
    try {
      const response = await axios.post<any[]>(
        `${baseUrl}/api/manualTrigger/process-disbursement-tech-veri`,
        formData,
        {
          withCredentials: true,
        }
      );
      return response.data; // The backend returns the array of shaped rows
    } catch (error) {
      console.error(
        "API call to process Disbursement/Tech Veri files failed:",
        error
      );
      throw error;
    }
  };
  const createCasesFromDisbTechVeri = async (cases: any[]) => {
    try {
      const response = await axios.post(
        `${baseUrl}/api/manualTrigger/case/create-disb-tech-veri`,
        { cases }, // Send the selected rows in the body
        { withCredentials: true }
      );
      return response.data;
    } catch (error) {
      console.error("Error creating cases from Disb/Tech Veri:", error);
      throw error;
    }
  };
  const previewFinalCollectionFilteredRows = async (
    files: File[]
  ): Promise<{
    success: boolean;
    totalMatchedAppNosCount: number;
    filteredBucketCount: number;
    filteredData: any[];
  } | null> => {
    try {
      const formData = new FormData();
      files.forEach((file) => {
        formData.append("files", file);
      });

      const response = await axios.post<{
        success: boolean;
        totalMatchedAppNosCount: number;
        filteredBucketCount: number;
        filteredData: any[];
      }>(`${baseUrl}/api/manualTrigger/final-collection/preview`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });

      return response.data;
    } catch (error) {
      console.error("Error previewing final collection filtered rows:", error);
      return null;
    }
  };
  const createCasesFromFinalCollection = async (
    mappings: {
      appNo: string;
      severity: string;
      personResponsible: string;
    }[],
    filteredRows: any[]
  ): Promise<{
    success: boolean;
    message: string;
    createdCases: any[];
    createdReports: any[];
  } | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        createdCases: any[];
        createdReports: any[];
      }>(
        `${baseUrl}/api/manualTrigger/final-collection/create-cases`,
        { mappings, filteredRows },
        { withCredentials: true }
      );

      return response.data;
    } catch (error) {
      console.error("Error creating final collection cases:", error);
      return null;
    }
  };

  const previewMissingDisbursedApplications = async (
    file1: File,
    file2: File
  ): Promise<any[] | null> => {
    try {
      const formData = new FormData();
      formData.append("files", file1);
      formData.append("files", file2);

      const response = await axios.post<{
        success: boolean;
        count: number;
        data: any[];
      }>(
        `${baseUrl}/api/manualTrigger/missing-applications-disb-date`,
        formData,
        {
          headers: { "Content-Type": "multipart/form-data" },
          withCredentials: true,
        }
      );

      return response.data.data;
    } catch (error) {
      console.error("Error previewing missing disbursed applications:", error);
      return null;
    }
  };
  const createCasesFromMissingDisbursementData = async (
    file1: File,
    file2: File,
    mappings: {
      applicationNo: string;
      severity: string;
      personResponsible: string;
    }[]
  ): Promise<{
    success: boolean;
    message: string;
    caseCount: number;
    createdCases: any[];
    createdReports: any[];
  } | null> => {
    try {
      const formData = new FormData();
      formData.append("files", file1);
      formData.append("files", file2);
      formData.append("mappings", JSON.stringify(mappings));

      const response = await axios.post<{
        success: boolean;
        message: string;
        caseCount: number;
        createdCases: any[];
        createdReports: any[];
      }>(
        `${baseUrl}/api/manualTrigger/create-missing-disbursement-cases`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error(
        "Error creating cases from missing disbursement data:",
        error
      );
      return null;
    }
  };
  const previewFilterExcelByColumnsDPD = async (
    file: File
  ): Promise<{
    success: boolean;
    matchedCaseCount: number;
    totalEAD: number;
    data: any[];
  } | null> => {
    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await axios.post<{
        success: boolean;
        matchedCaseCount: number;
        totalEAD: number;
        data: any[];
      }>(`${baseUrl}/api/manualTrigger/filter/dpd30-plus`, formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
        withCredentials: true,
      });

      return response.data;
    } catch (error) {
      console.error("Error previewing filtered Excel data:", error);
      return null;
    }
  };
  const createCasesFromDPDFilteredData = async (
    matchedData: any[],
    mappings: {
      applicationNo: string;
      severity: string;
      personResponsible: string;
    }[]
  ): Promise<{
    success: boolean;
    message: string;
    caseCount: number;
    createdCases: any[];
    createdReports: any[];
  } | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        caseCount: number;
        createdCases: any[];
        createdReports: any[];
      }>(
        `${baseUrl}/api/manualTrigger/create-cases-from-dpd`,
        {
          matchedData,
          mappings,
        },
        {
          withCredentials: true,
        }
      );

      return response.data;
    } catch (error) {
      console.error("Error creating cases from DPD filtered data:", error);
      return null;
    }
  };

  ///////////
  ////////////////////////////////
  //new actions
  const getActionsFromNextBest123 = async (
    loanId: string,
    uniqueId: string,
    triggerID: string
  ): Promise<ActionWithDepartment[] | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        actions: ActionWithDepartment[];
      }>(
        `${baseUrl}/api/case/actions-from-next-best`,
        { loanId, uniqueId, triggerID },
        { withCredentials: true }
      );

      return response.data.actions;
    } catch (error) {
      console.error("Error fetching next best actions:", error);
      return null;
    }
  };

  const addflowchartActionToCase = async (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    createdBy: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<AddActionResponse>(
        `${baseUrl}/api/case/add-action`,
        {
          LoanID,
          uniqueId,
          triggerID,
          action,
          createdBy,
        },
        { withCredentials: true }
      );

      return response.data.success; // No more TypeScript error
    } catch (error) {
      console.error("Error adding action to case:", error);
      return false;
    }
  };
  interface GetCommentsTextResponse {
    success: boolean;
    commentTexts: string[];
  }

  const getCommentsTextFromNextBest123 = async (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string
  ): Promise<string[] | null> => {
    try {
      const response = await axios.post<GetCommentsTextResponse>(
        `${baseUrl}/api/case/next-best/comments`, // adjust if route differs
        { LoanID, uniqueId, triggerID, action, condition },
        { withCredentials: true }
      );

      return response.data.commentTexts;
    } catch (error) {
      console.error(
        "Error fetching comments text from next_best_actions_123:",
        error
      );
      return null;
    }
  };
  const addCommentToCaseAction = async (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string,
    actionMongoId: string,
    comment: string,
    createdBy: string
  ): Promise<any | null> => {
    try {
      const response = await axios.post(
        `${baseUrl}/api/case/case/action/add-comment`, // Adjust if your route differs
        {
          LoanID,
          uniqueId,
          triggerID,
          action,
          condition,
          actionMongoId,
          comment,
          createdBy,
        },
        { withCredentials: true }
      );

      return response.data;
    } catch (error) {
      console.error("Error adding comment to case action:", error);
      return null;
    }
  };
  const getSubActionsFromNextBest = async (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string,
    comment?: string
  ): Promise<string[] | null> => {
    try {
      const response = await axios.post<{
        success: boolean;
        subActions: string[];
        message?: string;
      }>(
        `${baseUrl}/api/case/next-best/subactions`,
        {
          LoanID,
          uniqueId,
          triggerID,
          action,
          condition,
          comment,
        },
        { withCredentials: true }
      );

      if (response.data.success) {
        return response.data.subActions;
      } else {
        console.warn("SubActions fetch failed:", response.data.message);
        return null;
      }
    } catch (error) {
      console.error("Error fetching subActions:", error);
      return null;
    }
  };
  const createActionInCase = async (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    action: string,
    condition: string,
    comment: string,
    subActions: string,
    createdBy: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
      }>(
        `${baseUrl}/api/case/case/create-action`,
        {
          LoanID,
          uniqueId,
          triggerID,
          action,
          condition,
          comment,
          subActions,
          createdBy,
        },
        { withCredentials: true }
      );

      return response.data.success;
    } catch (error) {
      console.error("Error creating action in case:", error);
      return false;
    }
  };
  const updateCasePersonResponsibleFromNext = async (
    PersonResponsible: string,
    triggerID: string,
    uniqueId: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<{
        success: boolean;
        message: string;
        updatedCase?: any;
      }>(
        `${baseUrl}/api/case/cases/update-person-responsible`,
        { PersonResponsible, triggerID, uniqueId },
        { withCredentials: true }
      );

      if (response.data.success) {
        return true;
      } else {
        console.warn("Failed to update case:", response.data.message);
        return false;
      }
    } catch (error) {
      console.error("Error updating case person responsible from next:", error);
      return false;
    }
  };
  //delete comment from actions
  const deleteActionComment = async (
    LoanID: string,
    uniqueId: string,
    triggerID: string,
    actionId: string,
    commentId: string
  ): Promise<boolean> => {
    try {
      const response = await axios.post<{ success: boolean; message: string }>(
        `${baseUrl}/api/case/case/delete-action-comment`,
        {
          LoanID,
          uniqueId,
          triggerID,
          actionId,
          commentId,
        },
        {
          withCredentials: true,
        }
      );

      return response.data.success;
    } catch (error) {
      console.error("Error deleting action comment:", error);
      return false;
    }
  };
  //Upload file to case
  const uploadCaseAttachment = async (
    uniqueId: string,
    file: File,
    uploadedBy: string
  ): Promise<{ fileName: string; filePath: string } | null> => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("uploadedBy", uploadedBy);

      const response = await axios.post<{
        success: boolean;
        message: string;
        attachment: {
          fileName: string;
          filePath: string;
          uploadedAt: string;
          uploadedBy: string;
        };
      }>(
        `${baseUrl}/api/fileUploadDownload/cases/${uniqueId}/upload`,
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
          withCredentials: true,
        }
      );

      return response.data.attachment ?? null;
    } catch (error) {
      console.error("Error uploading attachment:", error);
      return null;
    }
  };
  //download file from case
  const downloadCaseAttachment = (fileName: string): string => {
    return `${baseUrl}/api/fileUploadDownload/case/download/${fileName}`;
  };

  const getLiveLocations = async () => {
  try {
    const response = await fetch(`${baseUrl}/api/locations`, {
      method: "GET",
      credentials: "include",
    });
    console.log(response)

    if (!response.ok) {
      throw new Error("Failed to fetch live locations");
    }

    return await response.json();
  } catch (error) {
    console.error("Error fetching live locations:", error);
    throw error;
  }
};


  return (
    <BackendContext.Provider
      value={{
        user,
        login,
        getCases,
        getCaseById,
        getBorrowerInfo,
        getLmsDataByLoanId,
        getCaseDocuments,
        getComments,
        createComment,
        fetchUserInfo,
        userInfo,
        deleteComment,
        updateComment,
        getCasesByCustomerId,
        changeCaseStatus,
        escalateCase,
        getAvailableUsers,
        reassignCase,
        requestResolution,
        getAllLoanIds,
        getAllManualTriggers,
        getDescriptionsByManualTrigger,
        getTargetActionByManualTrigger,
        getAllEmployeeIDs,
        getEmployeeDetailsByID,
        createCase,
        createManualTrigger,
        getAllEwsTriggers,
        toggleSystemTrigger,
        getAllEmployees,
        updateCheckerEscalateByEmployeeID,
        deleteManualTrigger,
        getAllReports,
        deleteReport,
        uploadExcelFile,
        getAllCheckerRequests,
        approveCheckerRequest,
        declineCheckerRequest,
        evaluateAndCreateSystemTriggers,
        getSeverityCount,
        getRadarChartDataByCaseType,
        getCaseCountByStatus,
        logout,
        getCaseAgeDistribution,
        getAllActionsAndCommentsByLoanIdAndUniqueId,
        addActionToCase,
        addCommentToAction,
        addRecommendedActionsToCase,
        getActionsByLoanIdUniqueIdAndTriggerId,
        toggleWatchlist,
        getCaseCountByDepartmentKey,
        getCaseCountByState,
        // getCaseCountByBranch,
        getCaseCountByBranch,
        getCaseCountBySeverityInBranch,
        getCaseCountByCaseTypeInBranchAndSeverity,
        getRootCauseCountByCaseType,
        getActiveVsResolvedCasesByMonth,
        getCasesBySeverityForEmployee,
        getCaseTypesBySeverityAndEmployee,
        getCaseCountByActionableTrigger,
        generateCasesFromPopup,
        processDisbursementTechVeri,
        createCasesFromDisbTechVeri,
        previewFinalCollectionFilteredRows,
        createCasesFromFinalCollection,
        previewMissingDisbursedApplications,
        createCasesFromMissingDisbursementData,
        previewFilterExcelByColumnsDPD,
        createCasesFromDPDFilteredData,
        updateCbrEad,

        ///
        getActionsFromNextBest123,
        addflowchartActionToCase,
        getCommentsTextFromNextBest123,
        addCommentToCaseAction,
        getSubActionsFromNextBest,
        createActionInCase,
        updateCasePersonResponsibleFromNext,
        deleteActionComment,
        //upload file
        uploadCaseAttachment,
        //Downlaod file
        downloadCaseAttachment,
        getLiveLocations
      }}
    >
      {children}
    </BackendContext.Provider>
  );
};


// Custom hook to access backend context
export const useBackend = () => {
  const context = useContext(BackendContext);
  if (!context) {
    throw new Error("useBackend must be used within a BackendProvider");
  }
  return context;
};
