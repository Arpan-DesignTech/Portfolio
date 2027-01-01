import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
    ArrowLeft,
    ArrowRight,
    Facebook,
    GraduationCap,
    Instagram,
    Linkedin,
    Mail,
    MapPin,
    X,
    Youtube,
} from "lucide-react";
import { ACCENTS, DESIGNER, EXPERTISE, PANEL, PROCESS } from "@/content";
import ContactForm from "./ContactForm";

export const Ph = ({ children }) => (
    <span className="ph-tag">{children || "Editable placeholder"}</span>
);

const Lead = ({ children }) => (
    <p className="text-sm leading-relaxed text-slate-300 sm:text-base">
        {children}
    </p>
);

const ICONS = {
    instagram: Instagram,
    facebook: Facebook,
    youtube: Youtube,
    linkedin: Linkedin,
};

export function SocialLinks({ links, prefix }) {
    return (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            {links.map((l) => {
                const Icon = ICONS[l.kind];
                return (
                    <a
                        key={l.href}
                        data-testid={`${prefix}-link-${l.kind}`}
                        href={l.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-ghost flex items-center justify-center gap-2 !py-2.5 text-sm"
                    >
                        <Icon size={15} /> {l.label}
                    </a>
                );
            })}
        </div>
    );
}

function CaseCard({ c }) {
    return (
        <article className="rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition-colors hover:border-amber-400/30 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h4 className="font-display text-lg sm:text-xl">{c.title}</h4>
                <Ph />
            </div>
            <p className="hud-mono mt-2 text-[10px] uppercase tracking-[0.18em] text-amber-400/80">
                {c.tag}
            </p>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
                {c.desc}
            </p>
            <p className="hud-mono mt-3 text-[11px] text-slate-500">
                {c.metric}
            </p>
        </article>
    );
}

function MediaCard({ m }) {
    return (
        <figure className="overflow-hidden rounded-2xl border border-white/10 bg-white/[0.03]">
            <div className="relative">
                <img
                    src={m.img}
                    alt={m.title}
                    loading="eager"
                    className="h-52 w-full object-cover sm:h-60"
                />
                <span className="absolute right-3 top-3">
                    <Ph>replace with final frame</Ph>
                </span>
            </div>
            <figcaption className="p-5">
                <h4 className="font-display text-lg">{m.title}</h4>
                <p className="hud-mono mt-1.5 text-[10px] uppercase tracking-[0.18em] text-slate-400">
                    {m.meta}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                    {m.note}
                </p>
            </figcaption>
        </figure>
    );
}

export function SectionBody({ dest }) {
    const body = PANEL[dest.contentKey];
    if (dest.contentKey === "work") {
        return (
            <div className="space-y-6">
                <Lead>{body.lead}</Lead>
                <div className="space-y-4">
                    {body.cases.map((c) => (
                        <CaseCard key={c.title} c={c} />
                    ))}
                </div>
                <div>
                    <h4 className="hud-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
                        Capabilities
                    </h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {EXPERTISE.map((e) => (
                            <li
                                key={e}
                                className="rounded-full border border-white/12 px-3 py-1.5 text-xs text-slate-300"
                            >
                                {e}
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h4 className="hud-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
                        From rough idea to refined interface
                    </h4>
                    <ol className="mt-3 space-y-2">
                        {PROCESS.map((p, i) => (
                            <li
                                key={p.step}
                                className="flex items-baseline gap-3 text-sm text-slate-300"
                            >
                                <span className="hud-mono text-[10px] text-amber-400/80">
                                    0{i + 1}
                                </span>
                                <span className="font-medium text-slate-100">
                                    {p.step}
                                </span>
                                <span className="text-slate-400">
                                    {p.note}
                                </span>
                            </li>
                        ))}
                    </ol>
                </div>
            </div>
        );
    }
    if (dest.contentKey === "photo") {
        return (
            <div className="space-y-6">
                <Lead>{body.lead}</Lead>
                <SocialLinks links={body.links} prefix="photo" />
                <div className="grid gap-4 sm:grid-cols-2">
                    {body.series.map((m, i) => (
                        <MediaCard key={i} m={m} />
                    ))}
                </div>
            </div>
        );
    }
    if (dest.contentKey === "beginnings") {
        return (
            <div className="space-y-6">
                <Lead>{body.lead}</Lead>
                <blockquote className="border-l-2 border-amber-400/50 pl-4 font-display text-base italic leading-relaxed text-slate-200 sm:text-lg">
                    {body.quote}
                </blockquote>
                <div>
                    <h4 className="hud-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
                        Early artifacts
                    </h4>
                    <div className="mt-3 grid gap-3 sm:grid-cols-3">
                        {body.slots.map((s) => (
                            <div
                                key={s}
                                className="flex min-h-28 items-center justify-center rounded-xl border border-dashed border-white/20 p-3 text-center"
                            >
                                <Ph>{s}</Ph>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        );
    }
    if (dest.contentKey === "career") {
        return (
            <div className="space-y-6">
                <Lead>{body.lead}</Lead>
                <ol className="relative space-y-4 border-l border-white/10 pl-5">
                    {body.milestones.map((m, i) => (
                        <li
                            key={i}
                            data-testid={`career-milestone-${i}`}
                            className="relative rounded-2xl border border-white/10 bg-white/[0.03] p-5"
                        >
                            <span
                                aria-hidden
                                className="absolute -left-[27px] top-6 h-2.5 w-2.5 rounded-full bg-amber-400"
                            />
                            <span className="hud-mono text-[10px] uppercase tracking-[0.2em] text-amber-400/80">
                                {m.year}
                            </span>
                            <p className="font-display mt-2 text-lg">
                                {m.role}
                            </p>
                            <p className="text-sm text-slate-300">{m.org}</p>
                            <p className="mt-2 text-sm leading-relaxed text-slate-400">
                                {m.note}
                            </p>
                        </li>
                    ))}
                </ol>
                <div>
                    <h4 className="hud-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
                        Education & courses
                    </h4>
                    <ul className="mt-3 space-y-3">
                        {body.education.map((e) => (
                            <li
                                key={e.title}
                                className="flex items-start gap-3 rounded-xl border border-white/10 p-4"
                            >
                                <GraduationCap
                                    size={16}
                                    className="mt-0.5 flex-none text-amber-400"
                                />
                                <div>
                                    <p className="text-sm font-medium text-slate-100">
                                        {e.title}
                                    </p>
                                    <p className="text-sm text-slate-400">
                                        {e.org} · {e.year}
                                    </p>
                                </div>
                            </li>
                        ))}
                    </ul>
                </div>
                <div>
                    <h4 className="hud-mono text-[10px] uppercase tracking-[0.25em] text-slate-400">
                        Tools
                    </h4>
                    <ul className="mt-3 flex flex-wrap gap-2">
                        {body.tools.map((t) => (
                            <li
                                key={t}
                                className="rounded-full border border-white/12 px-3 py-1.5 text-xs text-slate-300"
                            >
                                {t}
                            </li>
                        ))}
                    </ul>
                </div>
                <SocialLinks
                    prefix="career"
                    links={[
                        {
                            label: "Full profile on LinkedIn",
                            href: DESIGNER.linkedin,
                            kind: "linkedin",
                        },
                    ]}
                />
            </div>
        );
    }
    if (dest.contentKey === "travel") {
        return (
            <div className="space-y-6">
                <Lead>{body.lead}</Lead>
                <SocialLinks links={body.links} prefix="travel" />
                <div className="grid gap-4 sm:grid-cols-2">
                    {body.stories.map((m, i) => (
                        <MediaCard key={i} m={m} />
                    ))}
                </div>
            </div>
        );
    }
    return (
        <div className="space-y-6">
            <Lead>{body.lead}</Lead>
            <div className="flex flex-col gap-3 sm:flex-row">
                <a
                    data-testid="contact-email-link"
                    href={`mailto:${DESIGNER.email}`}
                    className="btn-ghost flex items-center justify-center gap-2 !py-3 text-sm"
                >
                    <Mail size={15} /> {DESIGNER.email}
                </a>
                <a
                    data-testid="contact-linkedin-link"
                    href={DESIGNER.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn-ghost flex items-center justify-center gap-2 !py-3 text-sm"
                >
                    <Linkedin size={15} /> LinkedIn
                </a>
            </div>
            <SocialLinks
                prefix="contact"
                links={[
                    { label: "Instagram", href: DESIGNER.instagram, kind: "instagram" },
                    { label: "Facebook", href: DESIGNER.facebook, kind: "facebook" },
                    { label: "Moto Yatra", href: DESIGNER.youtube, kind: "youtube" },
                ]}
            />
            <p className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin size={15} className="text-amber-400" />
                {DESIGNER.location} · {DESIGNER.studio}
            </p>
            <p className="text-sm text-slate-400">
                <span className="hud-mono text-[10px] uppercase tracking-[0.2em] text-slate-500">
                    Availability ·{" "}
                </span>
                {body.availability}
            </p>
            <ContactForm />
        </div>
    );
}

export default function DestinationPanel({ dest, onClose, onPrev, onNext }) {
    const closeRef = useRef(null);

    useEffect(() => {
        if (dest) closeRef.current?.focus();
    }, [dest]);

    return (
        <AnimatePresence>
            {dest && (
                <div
                    key="destination-panel"
                    data-testid="destination-panel"
                    className="fixed inset-0 z-40 flex items-end justify-center md:items-stretch md:justify-end"
                >
                    <motion.div
                        className="absolute inset-0 bg-[#05070d]/45"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.3 }}
                        onClick={onClose}
                    />
                    <motion.aside
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="dest-panel-title"
                        initial={{ y: 80, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 80, opacity: 0 }}
                        transition={{
                            duration: 0.5,
                            ease: [0.16, 1, 0.3, 1],
                        }}
                        className="glass relative z-10 flex h-[88vh] w-full flex-col rounded-t-2xl border-t border-white/10 md:h-full md:max-w-2xl md:rounded-none md:border-l md:border-t-0"
                    >
                        <div className="mx-auto mt-3 h-1 w-10 rounded-full bg-white/20 md:hidden" />
                        <div className="flex items-start justify-between gap-4 p-6 pb-4 sm:p-8 sm:pb-4">
                            <div>
                                <p
                                    className="hud-mono text-[10px] uppercase tracking-[0.25em]"
                                    style={{
                                        color: ACCENTS[dest.accent],
                                    }}
                                >
                                    Destination {dest.index} · {dest.coords}
                                </p>
                                <h2
                                    id="dest-panel-title"
                                    data-testid="destination-panel-title"
                                    className="font-display mt-2 text-2xl font-light tracking-tight sm:text-3xl"
                                >
                                    {dest.title}
                                </h2>
                                <p className="mt-1.5 text-sm text-slate-400">
                                    {dest.subtitle}
                                </p>
                            </div>
                            <button
                                ref={closeRef}
                                data-testid="destination-panel-close"
                                onClick={onClose}
                                aria-label="Close destination panel"
                                className="rounded-full border border-white/15 p-2.5 text-slate-300 transition-colors hover:border-amber-400/50 hover:text-amber-300"
                            >
                                <X size={16} />
                            </button>
                        </div>
                        <div className="flex-1 overflow-y-auto overscroll-contain px-6 pb-6 sm:px-8">
                            <SectionBody dest={dest} />
                            <p className="hud-mono mt-8 text-[10px] leading-relaxed text-slate-600">
                                Bracketed copy is intentionally placeholder —
                                ready for verified projects, dates and final
                                assets.
                            </p>
                        </div>
                        <div className="flex items-center justify-between border-t border-white/10 px-6 py-4 sm:px-8">
                            <button
                                data-testid="panel-prev-btn"
                                onClick={onPrev}
                                className="hud-btn"
                            >
                                <ArrowLeft
                                    size={12}
                                    className="mr-1.5 inline"
                                />
                                Prev
                            </button>
                            <button
                                data-testid="panel-next-btn"
                                onClick={onNext}
                                className="hud-btn"
                            >
                                Next
                                <ArrowRight
                                    size={12}
                                    className="ml-1.5 inline"
                                />
                            </button>
                        </div>
                    </motion.aside>
                </div>
            )}
        </AnimatePresence>
    );
}
