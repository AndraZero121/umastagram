import { RouterProvider } from "@tanstack/react-router";
import ReactDOM from "react-dom/client";
import { readInitialLanguage } from "#/lib/i18n";
import { useUiStore } from "#/stores/use-ui-store";
import { getRouter } from "./router";

const router = getRouter();

function updateDocumentLanguage() {
	const current = useUiStore.getState().language || readInitialLanguage();
	document.documentElement.lang = current;
}

updateDocumentLanguage();
router.subscribe("onResolved", updateDocumentLanguage);

const rootElement = document.getElementById("app")!;

if (!rootElement.innerHTML) {
	const root = ReactDOM.createRoot(rootElement);
	root.render(<RouterProvider router={router} />);
}
