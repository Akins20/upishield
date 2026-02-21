export type Verdict = "Scam" | "Likely Scam" | "Suspicious" | "Likely Safe" | "Safe";
export type RiskLevel = "Critical" | "High" | "Medium" | "Low";
export type Language = "en" | "hi";

export type ScamType =
  | "Fake Collect Request"
  | "Wrong Transfer Scam"
  | "KYC/Account Freeze Threat"
  | "OTP Phishing"
  | "Fake Customer Care"
  | "QR Code Scam"
  | "Lottery / Prize Fraud"
  | "Impersonation"
  | "Fake Refund"
  | "Screen Sharing Scam"
  | "Job Offer Scam"
  | "Investment Fraud"
  | "Other"
  | "None";

export interface ScanResult {
  verdict: Verdict;
  riskLevel: RiskLevel;
  scamType: ScamType;
  confidence: number;
  summary: string;
  redFlags: string[];
  whatToDo: string[];
  explanation: string;
}

export interface ScanResponse {
  result: ScanResult;
}
