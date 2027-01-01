import { BrowserRouter, Navigate, Outlet, Route, Routes } from "react-router-dom";
import { Show, SignIn, SignUp } from "@clerk/react";
import { Toaster } from "sonner";
import "@/App.css";
import "@/index.css";
import ErrorBoundary from "@/components/ErrorBoundary";
import Experience from "@/components/Experience";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import Studio from "@/components/Studio";

const AuthPage = ({ children }) => (
    <div className="flex min-h-screen flex-col items-center justify-center gap-6 bg-[#0e0e0c] px-4 py-10">
        <p className="mono text-[10px] uppercase tracking-[0.28em] text-[#a39d8f]">The Long Way Around · owner studio</p>
        {children}
    </div>
);

// Sign-in only wraps the owner routes, so the public portfolio never waits on it.
const OwnerArea = () => <ClerkAuthProvider><Outlet /></ClerkAuthProvider>;

export default function App() {
    return (
        <ErrorBoundary>
            <BrowserRouter>
                <Routes>
                    <Route path="/" element={<Experience />} />
                    <Route element={<OwnerArea />}>
                        <Route path="/sign-in/*" element={<AuthPage><SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp /></AuthPage>} />
                        <Route path="/sign-up/*" element={<AuthPage><SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /></AuthPage>} />
                        <Route path="/studio" element={<><Show when="signed-in"><Studio /></Show><Show when="signed-out"><Navigate to="/sign-in" replace /></Show></>} />
                    </Route>
                    <Route path="*" element={<Navigate to="/" replace />} />
                </Routes>
            </BrowserRouter>
            <Toaster theme="dark" position="top-right" richColors
                toastOptions={{ style: { fontFamily: "'IBM Plex Mono', monospace", fontSize: "12px", background: "#171715", border: "1px solid rgba(241,236,223,0.14)", color: "#f1ecdf" } }} />
        </ErrorBoundary>
    );
}
