import { CHANNEL_PLAYBOOKS } from "../domain/channels.js";
import type { ContentDraft, ManualDeliveryKit } from "../domain/types.js";
import { captureContraPreviewWithAnchor } from "./anchorbrowser.js";

export async function buildManualDeliveryKit(input: {
  draft: ContentDraft;
  useAnchorPreview?: boolean;
}): Promise<ManualDeliveryKit> {
  const { draft } = input;
  const playbook = CHANNEL_PLAYBOOKS[draft.channel];

  let screenshotUrl: string | undefined;
  let note = "Manual posting kit ready. Copy, open the channel, post, then mark posted manually in Cutroom.";

  if (draft.channel === "contra_community" && input.useAnchorPreview) {
    const preview = await captureContraPreviewWithAnchor({
      title: draft.title,
      tags: draft.tags,
    });
    screenshotUrl = preview.screenshotUrl;
    note = preview.note;
  }

  return {
    draftId: draft.id,
    channel: draft.channel,
    channelLabel: playbook.label,
    composeUrl: playbook.composeUrl,
    copyText: draft.body,
    topHook: draft.topHook,
    tags: draft.tags,
    addWorkToProfile: Boolean(draft.addWorkToProfile),
    steps: playbook.manualSteps,
    screenshotUrl,
    note,
  };
}
