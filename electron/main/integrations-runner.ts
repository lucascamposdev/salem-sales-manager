import { join } from "node:path";
import { BrowserWindow } from "electron";
import {
  createCrmDataStore,
  type IntegrationQueueJob,
} from "@modules/crm/infrastructure/persistence/crm-data-store";
import type { IntegrationsPhase, IntegrationsSnapshot } from "@shared/ipc/schemas/integrations.schema";
import { leadExecutionUpdatePayloadSchema } from "@shared/ipc/schemas/lead-execution.schema";
import { resolveCrmDataDirectory } from "./resolve-crm-data-directory";
import { prefetchLeadNotesContent } from "./notes-runner";
import { syncAllTags } from "./tags-runner";
import { applyLeadExecutionUpdate } from "./lead-execution-update-runner";
import { IpcChannels } from "../ipc/channels";

const COOLDOWN_MS = 3000;
const IDLE_POLL_MS = 1500;
const STEP_LINGER_MS = 1200;

let activeJobId: number | null = null;
let phase: IntegrationsPhase = null;
let activeStep: string | null = null;

function withStore<T>(run: (store: ReturnType<typeof createCrmDataStore>) => T): T {
  const dataDirectory = resolveCrmDataDirectory();
  const store = createCrmDataStore(join(dataDirectory, "crm-data.sqlite"));
  try {
    return run(store);
  } finally {
    store.close();
  }
}

export function getIntegrationsSnapshot(): IntegrationsSnapshot {
  const jobs = withStore((store) => store.listIntegrationQueue());
  return { jobs, activeJobId, phase, activeStep };
}

function broadcastSnapshot(): void {
  const snapshot = getIntegrationsSnapshot();
  for (const window of BrowserWindow.getAllWindows()) {
    window.webContents.send(IpcChannels.INTEGRATIONS_QUEUE_UPDATED, snapshot);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function runJob(job: IntegrationQueueJob, onProgress: (step: string) => void): Promise<void> {
  switch (job.jobType) {
    case "FETCH_NOTES": {
      if (job.leadId === null || job.leadExternalId === null) {
        throw new Error(`job ${job.id} do tipo FETCH_NOTES sem lead associado`);
      }
      await prefetchLeadNotesContent(job.leadId, job.leadExternalId, onProgress);
      return;
    }
    case "SYNC_TAGS":
      await syncAllTags(onProgress);
      return;
    case "UPDATE_LEAD_EXECUTION": {
      if (job.leadId === null || job.leadExternalId === null) {
        throw new Error(`job ${job.id} do tipo UPDATE_LEAD_EXECUTION sem lead associado`);
      }
      const payloadJson = withStore((store) => store.getIntegrationJobPayload(job.id));
      if (!payloadJson) {
        throw new Error(`job ${job.id} do tipo UPDATE_LEAD_EXECUTION sem payload`);
      }
      const payload = leadExecutionUpdatePayloadSchema.parse(JSON.parse(payloadJson));
      await applyLeadExecutionUpdate(job.leadId, job.leadExternalId, payload, onProgress, (remaining) => {
        withStore((store) => store.updateIntegrationJobPayload(job.id, JSON.stringify(remaining)));
      });
      return;
    }
  }
}

async function loop(): Promise<void> {
  const next = withStore((store) => store.getNextEligibleIntegrationJob());
  if (!next) {
    setTimeout(() => void loop(), IDLE_POLL_MS);
    return;
  }

  activeJobId = next.id;
  phase = "cooldown";
  activeStep = null;
  broadcastSnapshot();
  await sleep(COOLDOWN_MS);

  phase = "running";
  broadcastSnapshot();
  try {
    await runJob(next, (step) => {
      activeStep = step;
      broadcastSnapshot();
    });
    activeStep = "Fim da Integração";
    broadcastSnapshot();
    withStore((store) => store.dequeueIntegrationJob(next.id));
    await sleep(STEP_LINGER_MS);
  } catch (error) {
    console.error(
      `[integrations] job ${next.id} (${next.jobType} lead ${next.leadId}) failed on attempt ${next.attempts + 1}, requeuing:`,
      error,
    );
    activeStep = "Erro ao integrar, tentando novamente";
    broadcastSnapshot();
    withStore((store) => store.requeueIntegrationJob(next.id));
    await sleep(STEP_LINGER_MS);
  }

  activeJobId = null;
  phase = null;
  activeStep = null;
  broadcastSnapshot();
  void loop();
}

export function startIntegrationsRunner(): void {
  void loop();
}
