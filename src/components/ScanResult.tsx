"use client";

import { ArrowLeft, Copy, Check, ExternalLink } from "lucide-react";
import { ScanResponse, Verdict, RiskLevel } from "@/types";
import { useState } from "react";

interface Props { data: ScanResponse; onReset: () => void; }

const VERDICT_CONFIG: Record<Verdict, {
  label: string;
  color: string;
  bg: string;
  border: string;
  pill: string;
}> = {
  "Scam":        { label: "SCAM",         color: "#c8311a", bg: "#fdf2f0", border: "#f5c0b8", pill: "#c8311a" },
  "Likely Scam": { label: "LIKELY SCAM",  color: "#c96a12", bg: "#fdf4ec", border: "#f5d4b4", pill: "#c96a12" },
  "Suspicious":  { label: "SUSPICIOUS",   color: "#a87620", bg: "#fdf8ec", border: "#f0dcb0", pill: "#a87620" },
  "Likely Safe": { label: "LIKELY SAFE",  color: "#1a7a3f", bg: "#f0faf4", border: "#b0e0c4", pill: "#1a7a3f" },
  "Safe":        { label: "SAFE",         color: "#1a7a3f", bg: "#f0faf4", border: "#b0e0c4", pill: "#1a7a3f" },
};

const RISK_CONFIG: Record<RiskLevel, { color: string; bg: string }> = {
  Critical: { color: "#c8311a", bg: "#fde8e4" },
  High:     { color: "#c96a12", bg: "#fdebd8" },
  Medium:   { color: "#a87620", bg: "#fdf3d8" },
  Low:      { color: "#1a7a3f", bg: "#dff5e8" },
};

const HELPLINES = [
  { label: "National Cybercrime Helpline", number: "1930", href: "tel:1930" },
  { label: "NPCI UPI Helpline", number: "1800-120-1740", href: "tel:18001201740" },
  { label: "Report at Cybercrime Portal", number: "cybercrime.gov.in", href: "https://cybercrime.gov.in" },
];

export default function ScanResult({ data, onReset }: Props) {
  const { result } = data;
  const cfg = VERDICT_CONFIG[result.verdict] ?? VERDICT_CONFIG["Suspicious"];
  const riskCfg = RISK_CONFIG[result.riskLevel] ?? RISK_CONFIG["Medium"];
  const [copied, setCopied] = useState(false);
  const isScam = ["Scam", "Likely Scam", "Suspicious"].includes(result.verdict);

  function handleShare() {
    const text = `UPI Shield Verdict: ${result.verdict} (Risk: ${result.riskLevel})\n${result.summary}\n\nCheck any UPI message free at upishield.vercel.app`;
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  return (
    <div className="animate-fade-in-up" style={{ padding: "40px 0" }}>

      {/* Nav */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "36px" }}>
        <button
          onClick={onReset}
          style={{
            display: "flex", alignItems: "center", gap: "6px",
            fontSize: "13px", fontWeight: 600, color: "var(--ink-3)",
            background: "none", border: "none", cursor: "pointer", padding: 0,
          }}
        >
          <ArrowLeft size={13} /> Scan another
        </button>
        <button
          onClick={handleShare}
          style={{
            display: "flex", alignItems: "center", gap: "5px",
            fontSize: "12px", fontWeight: 600,
            padding: "6px 12px", border: "1px solid var(--ink-5)",
            borderRadius: "6px", background: "white",
            color: copied ? "var(--green)" : "var(--ink-3)",
            cursor: "pointer", transition: "all 0.15s",
          }}
        >
          {copied ? <Check size={11} /> : <Copy size={11} />}
          {copied ? "Copied" : "Share result"}
        </button>
      </div>

      {/* Verdict — big editorial headline */}
      <div style={{
        background: cfg.bg, border: `1px solid ${cfg.border}`,
        borderRadius: "12px", padding: "32px 28px 28px", marginBottom: "2px",
      }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "16px", marginBottom: "12px" }}>
          <h2 style={{
            fontSize: "clamp(40px, 8vw, 58px)",
            fontWeight: 900,
            lineHeight: 0.95,
            letterSpacing: "-0.04em",
            color: cfg.color,
            margin: 0,
          }}>
            {cfg.label}
          </h2>
          <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "6px", paddingTop: "4px" }}>
            <span style={{
              fontSize: "11px", fontWeight: 700, padding: "3px 10px",
              borderRadius: "20px", background: riskCfg.bg, color: riskCfg.color,
              letterSpacing: "0.04em", whiteSpace: "nowrap",
            }}>
              {result.riskLevel.toUpperCase()} RISK
            </span>
            {result.scamType !== "None" && (
              <span style={{
                fontSize: "11px", fontWeight: 600, padding: "3px 10px",
                borderRadius: "20px", background: "rgba(0,0,0,0.06)", color: "var(--ink-2)",
                whiteSpace: "nowrap", textAlign: "right",
              }}>
                {result.scamType}
              </span>
            )}
          </div>
        </div>

        <p style={{ fontSize: "14px", color: "var(--ink-2)", lineHeight: "1.65", margin: "0 0 20px", maxWidth: "520px" }}>
          {result.summary}
        </p>

        {/* Confidence */}
        <div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
            <span style={{ fontSize: "11px", fontWeight: 600, color: "var(--ink-3)", letterSpacing: "0.04em", textTransform: "uppercase" }}>
              Confidence
            </span>
            <span style={{ fontSize: "11px", fontWeight: 700, color: cfg.color }}>
              {result.confidence}%
            </span>
          </div>
          <div style={{ height: "3px", background: "rgba(0,0,0,0.08)", borderRadius: "2px", overflow: "hidden" }}>
            <div
              className="animate-bar"
              style={{ height: "100%", width: `${result.confidence}%`, background: cfg.color, borderRadius: "2px" }}
            />
          </div>
        </div>
      </div>

      {/* Analysis */}
      <div style={{
        background: "white", border: "1px solid var(--ink-5)", borderRadius: "0 0 0 0",
        padding: "20px 28px", marginBottom: "2px",
        borderTop: "none",
      }}>
        <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "var(--ink-4)", textTransform: "uppercase", marginBottom: "8px" }}>
          Analysis
        </p>
        <p style={{ fontSize: "14px", color: "var(--ink-3)", lineHeight: "1.75", margin: 0 }}>
          {result.explanation}
        </p>
      </div>

      {/* Red flags + What to do — side by side */}
      <div style={{ display: "grid", gridTemplateColumns: result.redFlags.length > 0 ? "1fr 1fr" : "1fr", gap: "2px", marginBottom: "2px" }}>
        {result.redFlags.length > 0 && (
          <div style={{
            background: "white", border: "1px solid var(--ink-5)", borderTop: "none",
            padding: "20px 24px",
          }}>
            <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#c8311a", textTransform: "uppercase", marginBottom: "12px" }}>
              Red Flags
            </p>
            <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
              {result.redFlags.map((flag, i) => (
                <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                  <span style={{ color: "#c8311a", marginTop: "2px", flexShrink: 0, fontSize: "10px" }}>✕</span>
                  <span style={{ fontSize: "13px", color: "var(--ink-3)", lineHeight: "1.6" }}>{flag}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div style={{
          background: "white", border: "1px solid var(--ink-5)", borderTop: "none",
          padding: "20px 24px",
        }}>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "#1a7a3f", textTransform: "uppercase", marginBottom: "12px" }}>
            What To Do
          </p>
          <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "flex", flexDirection: "column", gap: "8px" }}>
            {result.whatToDo.map((step, i) => (
              <li key={i} style={{ display: "flex", gap: "8px", alignItems: "flex-start" }}>
                <span style={{ color: "#1a7a3f", marginTop: "2px", flexShrink: 0, fontSize: "10px" }}>✓</span>
                <span style={{ fontSize: "13px", color: "var(--ink-3)", lineHeight: "1.6" }}>{step}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Helplines */}
      {isScam && (
        <div style={{
          background: "white", border: "1px solid var(--ink-5)", borderTop: "none",
          padding: "20px 28px", borderRadius: "0 0 12px 12px",
        }}>
          <p style={{ fontSize: "10px", fontWeight: 700, letterSpacing: "0.1em", color: "var(--ink-4)", textTransform: "uppercase", marginBottom: "12px" }}>
            Report &amp; Helplines
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
            {HELPLINES.map((h) => (
              <a
                key={h.label}
                href={h.href}
                target={h.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "10px 14px", borderRadius: "6px",
                  background: "var(--bg)", border: "1px solid var(--ink-5)",
                  textDecoration: "none", transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--ink-4)";
                  e.currentTarget.style.background = "var(--bg-2)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--ink-5)";
                  e.currentTarget.style.background = "var(--bg)";
                }}
              >
                <span style={{ fontSize: "12px", color: "var(--ink-3)" }}>{h.label}</span>
                <span style={{ fontSize: "12px", fontWeight: 700, color: "var(--ink)", display: "flex", alignItems: "center", gap: "4px" }}>
                  {h.number}
                  {h.href.startsWith("http") && <ExternalLink size={10} color="var(--ink-4)" />}
                </span>
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
