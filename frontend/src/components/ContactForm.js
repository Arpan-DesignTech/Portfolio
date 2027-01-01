import { useEffect, useRef, useState } from "react";
import axios from "axios";
import { toast } from "sonner";
import { DESIGNER } from "@/content";

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;
const INQUIRIES = [
    "Product design",
    "Advisory",
    "Cinematography",
    "Speaking",
    "Travel tales",
    "Something else",
];

const fieldCls =
    "w-full rounded-xl border border-white/12 bg-white/[0.04] px-4 py-3 text-sm text-stone-100 placeholder:text-stone-500 transition-colors focus:border-lime-300/60 focus:outline-none";

export default function ContactForm() {
    const [form, setForm] = useState({
        name: "",
        email: "",
        inquiry: INQUIRIES[0],
        message: "",
    });
    const [status, setStatus] = useState("idle");
    const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

    const submit = async (e) => {
        e.preventDefault();
        if (status === "sending") return;
        setStatus("sending");
        try {
            await axios.post(`${API}/contact`, form);
            setStatus("sent");
            toast.success("Message received — talk soon.");
        } catch (err) {
            setStatus("error");
            if (err?.response?.status === 422) return toast.error("Please add your name, a valid email and a message.");
            if (err?.response?.status === 429) return toast.error("That's a lot of messages. Try again in a few minutes.");
            toast.error(
                `Couldn't send — email ${DESIGNER.email} directly instead.`
            );
        }
    };

    return (
        <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
                <div>
                    <label
                        htmlFor="cf-name"
                        className="hud-mono mb-2 block text-[10px] uppercase tracking-[0.2em] text-stone-400"
                    >
                        Name
                    </label>
                    <input
                        id="cf-name"
                        data-testid="contact-form-name"
                        className={fieldCls}
                        value={form.name}
                        onChange={set("name")}
                        placeholder="Your name"
                        required
                    />
                </div>
                <div>
                    <label
                        htmlFor="cf-email"
                        className="hud-mono mb-2 block text-[10px] uppercase tracking-[0.2em] text-stone-400"
                    >
                        Email
                    </label>
                    <input
                        id="cf-email"
                        data-testid="contact-form-email"
                        type="email"
                        className={fieldCls}
                        value={form.email}
                        onChange={set("email")}
                        placeholder="you@studio.com"
                        required
                    />
                </div>
            </div>
            <div>
                <label
                    htmlFor="cf-inquiry"
                    className="hud-mono mb-2 block text-[10px] uppercase tracking-[0.2em] text-stone-400"
                >
                    Inquiry type
                </label>
                <select
                    id="cf-inquiry"
                    data-testid="contact-form-inquiry"
                    className={`${fieldCls} appearance-none`}
                    value={form.inquiry}
                    onChange={set("inquiry")}
                >
                    {INQUIRIES.map((i) => (
                        <option key={i} value={i} className="bg-[#151513]">
                            {i}
                        </option>
                    ))}
                </select>
            </div>
            <div>
                <label
                    htmlFor="cf-message"
                    className="hud-mono mb-2 block text-[10px] uppercase tracking-[0.2em] text-stone-400"
                >
                    Message
                </label>
                <textarea
                    id="cf-message"
                    data-testid="contact-form-message"
                    rows={4}
                    className={`${fieldCls} resize-none`}
                    value={form.message}
                    onChange={set("message")}
                    placeholder="What are we making together?"
                    required
                />
            </div>
            <button
                type="submit"
                data-testid="contact-submit-btn"
                disabled={status === "sending"}
                className="btn-primary w-full disabled:opacity-50"
            >
                {status === "sending" ? "Sending…" : "Send message"}
            </button>
            {status === "sent" && (
                <p
                    data-testid="contact-success-note"
                    className="hud-mono text-[11px] text-emerald-400"
                >
                    Received. Arpan replies from {DESIGNER.email}.
                </p>
            )}
        </form>
    );
}
