export type LeadType = 'company' | 'student' | 'free_trial' | 'unknown';
export type CompanySize = 'small' | 'medium' | 'large' | 'unknown';
export type UrgencyLevel = 'low' | 'medium' | 'high' | 'unknown';
export type InterestLevel = 'low' | 'genuine' | 'high' | 'unknown';

export interface Lead {
  id: string;
  name: string;
  email: string;
  companyName: string;
  companySize: CompanySize;
  type: LeadType;
  urgency: UrgencyLevel;
  hasBudget: boolean;
  interestLevel: InterestLevel;
  notes?: string;
}

export interface RouteResult {
  route: string;
  actions: string[];
  timestamp: string;
  leadReceived: Lead;
}
