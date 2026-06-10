export interface SourceFile {
  path: string;
  content: string;
}

export interface FlowDocument {
  name: string;
  content: string;
}

export interface TicketDetails {
  id: string;
  title: string;
  description: string;
  type: string;
  state: string;
  priority: string;
  assignedTo?: string;
  tags: string[];
  raw: Record<string, unknown>;
}

export interface BugContext {
  ticketId: string;
  ticket: TicketDetails;
  flowDocuments: FlowDocument[];
  sourceCode: SourceFile[];
}

export interface ProposedFix {
  file: string;
  description: string;
  code?: string;
}

export interface AnalysisResult {
  rootCause: string;
  affectedFiles: string[];
  missingRequirements: string[];
  recommendations: string[];
  proposedFixes: ProposedFix[];
}
