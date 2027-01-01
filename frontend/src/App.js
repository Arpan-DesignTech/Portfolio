import { Toaster } from "sonner";
import "@/App.css";
import "@/index.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import Experience from "@/components/Experience";

export default function App() {
    return (
        <ErrorBoundary>
            <Experience />
            <Toaster
                theme="dark"
                position="top-right"
                richColors
                toastOptions={{
                    style: {
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: "12px",
                        background: "#0d1322",
                        border: "1px solid rgba(255,255,255,0.12)",
                        color: "#f8fafc",
                    },
                }}
            />
        </ErrorBoundary>
    );
}
