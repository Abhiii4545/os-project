export interface Resource {
  id: string;
  name: string;
  totalInstances: number;
}

export interface Process {
  id: string;
  name: string;
}

export type ActionType = 'request' | 'allocate' | 'release';

export interface LogEntry {
  id: string;
  timestamp: number;
  type: ActionType;
  processId: string;
  resourceId: string;
  instances: number;
}

export interface SystemState {
  resources: Record<string, Resource>;
  processes: Record<string, Process>;
  allocations: Record<string, Record<string, number>>; // processId -> resourceId -> instances
  requests: Record<string, Record<string, number>>; // processId -> resourceId -> instances
  logs: LogEntry[];
}
