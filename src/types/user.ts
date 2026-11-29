export type UserPersona =
  | 'general'
  | 'kids_family'
  | 'asthmatic'
  | 'elderly'
  | 'athlete';

export interface PersonaMetadata {
  id: UserPersona;
  title: string;
  subtitle: string;
  icon: string;
  description: string;
  vulnerabilityFactor: 'Standard' | 'High' | 'Severe' | 'Critical';
}

export interface ActionPlanItem {
  time: string;           // e.g. "06:00 - 08:00"
  hour: number;
  predictedAqi: number;
  status: 'safe' | 'caution' | 'danger';
  title: string;
  recommendation: string;
  rationale: string;
  allowedActivities: string[];
  restrictedActivities: string[];
}

export interface DailyActionPlan {
  persona: UserPersona;
  city: string;
  date: string;
  headline: string;
  overallVerdict: 'favorable' | 'moderate_risk' | 'high_risk' | 'severe_emergency';
  cleanestWindow: string;
  peakPollutionWindow: string;
  hourlySchedule: ActionPlanItem[];
  indoorActions: string[];
  commuteAdvice: string;
  disclaimer: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  citations?: {
    metric: string;
    value: string | number;
  }[];
}
