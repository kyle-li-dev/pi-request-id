import type { ExtensionAPI, SessionEntry } from "@earendil-works/pi-coding-agent";

const WIDGET_KEY = "pi-request-id";
const REQUEST_ID_LABEL_PREFIX = "xrid:";
const REQUEST_ID_LABEL_SEPARATOR = " | ";

type SessionMessageEntry = Extract<SessionEntry, { type: "message" }>;
type AssistantMessageLike = {
	role: "assistant";
	timestamp: number;
	provider: string;
	model: string;
	api: string;
};
type AssistantMessageEntry = SessionMessageEntry & { message: AssistantMessageLike };

function normalizeRequestId(value: string | undefined): string | undefined {
	const trimmed = value?.trim();
	return trimmed ? trimmed : undefined;
}

function isAssistantMessageEntry(entry: SessionEntry): entry is AssistantMessageEntry {
	return entry.type === "message" && entry.message.role === "assistant";
}

function findAssistantEntry(entries: SessionEntry[], message: AssistantMessageLike): AssistantMessageEntry | undefined {
	for (let index = entries.length - 1; index >= 0; index -= 1) {
		const entry = entries[index];
		if (isAssistantMessageEntry(entry) && entry.message === message) return entry;
	}

	for (let index = entries.length - 1; index >= 0; index -= 1) {
		const entry = entries[index];
		if (
			isAssistantMessageEntry(entry) &&
			entry.message.timestamp === message.timestamp &&
			entry.message.provider === message.provider &&
			entry.message.model === message.model &&
			entry.message.api === message.api
		) {
			return entry;
		}
	}

	return undefined;
}

function withRequestIdLabel(existingLabel: string | undefined, requestId: string): string {
	const requestIdLabel = `${REQUEST_ID_LABEL_PREFIX}${requestId}`;
	if (!existingLabel) return requestIdLabel;

	const parts = existingLabel
		.split(REQUEST_ID_LABEL_SEPARATOR)
		.map((part) => part.trim())
		.filter((part) => part && !part.startsWith(REQUEST_ID_LABEL_PREFIX));

	return [...parts, requestIdLabel].join(REQUEST_ID_LABEL_SEPARATOR);
}

export default function requestIdExtension(pi: ExtensionAPI) {
	const pendingRequestIds: Array<string | undefined> = [];

	pi.on("after_provider_response", (event, ctx) => {
		const requestId = normalizeRequestId(event.headers["x-request-id"]);
		pendingRequestIds.push(requestId);

		if (requestId && ctx.hasUI) {
			ctx.ui.setWidget(WIDGET_KEY, [`x-request-id: ${requestId}`], { placement: "belowEditor" });
		}
	});

	pi.on("turn_end", (event, ctx) => {
		const requestId = pendingRequestIds.shift();
		if (!requestId || event.message.role !== "assistant") return;

		const entry = findAssistantEntry(ctx.sessionManager.getEntries(), event.message);
		if (!entry) return;

		pi.setLabel(entry.id, withRequestIdLabel(ctx.sessionManager.getLabel(entry.id), requestId));
	});
}
