export type ModalMode =
  | 'start-free'
  | 'login'
  | 'demo'
  | 'contact'
  | 'pricing'
  | 'overview'
  | 'resource'
  | null;

export interface ResourceModalPayload {
  title: string;
  category: string;
  summary: string;
  specs: string[];
}

export interface DecisionLogEntry {
  id: string;
  timestamp: string;
  code: string;
  accent: 'secondary' | 'neutral' | 'muted';
}
