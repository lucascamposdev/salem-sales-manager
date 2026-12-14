import type { LeadExecutionUpdatePayload } from "@shared/ipc/schemas/lead-execution.schema";
import { addLeadTag, removeLeadTag } from "./tags-runner";
import { updateLeadTemperature } from "./leads-runner";
import { createLeadNote, updateLeadNote } from "./notes-runner";
import { moveLeadStage } from "./stage-move-runner";
import { sendLeadWhatsappMessage } from "./whatsapp-runner";

export async function applyLeadExecutionUpdate(
  leadId: number,
  leadExternalId: string,
  initialPayload: LeadExecutionUpdatePayload,
  onProgress: (step: string) => void,
  onStepComplete: (remaining: LeadExecutionUpdatePayload) => void,
): Promise<void> {
  let payload = initialPayload;

  while (payload.tagsToRemove.length > 0) {
    const [tag, ...rest] = payload.tagsToRemove;
    onProgress(`Removendo tag "${tag!.title}"`);
    await removeLeadTag(leadId, leadExternalId, tag!.id);
    payload = { ...payload, tagsToRemove: rest };
    onStepComplete(payload);
  }

  while (payload.tagsToAdd.length > 0) {
    const [tag, ...rest] = payload.tagsToAdd;
    onProgress(`Adicionando tag "${tag!.title}"`);
    await addLeadTag(leadId, leadExternalId, tag!.id);
    payload = { ...payload, tagsToAdd: rest };
    onStepComplete(payload);
  }

  if (payload.temperature) {
    onProgress("Atualizando temperatura");
    await updateLeadTemperature(leadId, leadExternalId, payload.temperature);
    payload = { ...payload, temperature: null };
    onStepComplete(payload);
  }

  while (payload.notesToCreate.length > 0) {
    const [note, ...rest] = payload.notesToCreate;
    onProgress(`Criando nota "${note!.title}"`);
    await createLeadNote(leadId, leadExternalId, note!.title, note!.content);
    payload = { ...payload, notesToCreate: rest };
    onStepComplete(payload);
  }

  while (payload.notesToUpdate.length > 0) {
    const [note, ...rest] = payload.notesToUpdate;
    onProgress(`Atualizando nota "${note!.title}"`);
    await updateLeadNote(note!.noteId, leadId, note!.title, note!.content);
    payload = { ...payload, notesToUpdate: rest };
    onStepComplete(payload);
  }

  if (payload.stageMoveSteps.length > 0) {
    await moveLeadStage(leadId, leadExternalId, payload.stageMoveSteps, onProgress, (remainingSteps) => {
      payload = { ...payload, stageMoveSteps: remainingSteps };
      onStepComplete(payload);
    });
  }

  if (payload.whatsappMessage) {
    onProgress("Enviando mensagem no whatsapp");
    const phone = payload.whatsappMessage.phone.replace(/\D/g, "");
    await sendLeadWhatsappMessage(phone, payload.whatsappMessage.message);
    payload = { ...payload, whatsappMessage: null };
    onStepComplete(payload);
  }
}
