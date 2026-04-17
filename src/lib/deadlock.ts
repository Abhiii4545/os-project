import { SystemState } from '../types';

export interface DeadlockResult {
  isDeadlocked: boolean;
  deadlockedProcesses: string[];
  deadlockedResources: string[];
}

export function detectDeadlock(state: SystemState): DeadlockResult {
  const { resources, processes, allocations, requests } = state;

  // Calculate available resources
  const available: Record<string, number> = {};
  for (const resId in resources) {
    available[resId] = resources[resId].totalInstances;
  }

  for (const procId in allocations) {
    for (const resId in allocations[procId]) {
      available[resId] -= allocations[procId][resId];
    }
  }

  // Graph reduction
  let progress = true;
  const finished: Record<string, boolean> = {};
  const processIds = Object.keys(processes);

  while (progress) {
    progress = false;
    for (const procId of processIds) {
      if (!finished[procId]) {
        // Check if all requests can be satisfied
        let canFinish = true;
        const procRequests = requests[procId] || {};
        for (const resId in procRequests) {
          if (procRequests[resId] > (available[resId] || 0)) {
            canFinish = false;
            break;
          }
        }

        if (canFinish) {
          finished[procId] = true;
          progress = true;
          // Release allocated resources
          const procAllocations = allocations[procId] || {};
          for (const resId in procAllocations) {
            available[resId] += procAllocations[resId];
          }
        }
      }
    }
  }

  const deadlockedProcesses = processIds.filter(id => !finished[id]);
  const deadlockedResources = new Set<string>();

  if (deadlockedProcesses.length > 0) {
    deadlockedProcesses.forEach(procId => {
      const procRequests = requests[procId] || {};
      for (const resId in procRequests) {
        if (procRequests[resId] > (available[resId] || 0)) {
          deadlockedResources.add(resId);
        }
      }
    });
  }

  return {
    isDeadlocked: deadlockedProcesses.length > 0,
    deadlockedProcesses,
    deadlockedResources: Array.from(deadlockedResources),
  };
}
