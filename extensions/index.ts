import type { ExtensionAPI } from "@earendil-works/pi-coding-agent";

const WIDGET_KEY = "pi-request-id";

export default function requestIdExtension(pi: ExtensionAPI) {
	pi.on("after_provider_response", (event, ctx) => {
		const requestId = event.headers["x-request-id"];
		if (!requestId || !ctx.hasUI) return;

		ctx.ui.setWidget(WIDGET_KEY, [`x-request-id: ${requestId}`], { placement: "belowEditor" });
	});
}
