"use client";

import { useState, useRef, useCallback } from "react";
import { ArrowRight, Upload, RotateCcw } from "lucide-react";
import ScanResult from "@/components/ScanResult";
import { ScanResponse } from "@/types";

type InputMode = "text" | "image";

const EXAMPLES = [
  { label: "KYC Threat", tag: "Most common", text: "Dear customer, your UPI account will be blocked in 24 hours. Update your KYC immediately by clicking this link or call 9876543210." },
  { label: "Wrong Transfer", tag: "Hard to spot", text: "Hi, I accidentally sent Rs.5000 to your UPI ID by mistake. Please return it urgently. My UPI: scammer@upi" },
  { label: "Prize Fraud", tag: "Classic", text: "Congratulations! You have won Rs.50,000 in the NPCI lucky draw. Send Rs.499 processing fee via UPI to claim your prize." },
  { label: "OTP Phishing", tag: "Dangerous", text: "Your SBI account is at risk. Share your OTP received on mobile to verify your identity and avoid account suspension." },
];

export default function Home() {
  const [mode, setMode] = useState<InputMode>("text");
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  function handleImageFile(file: File) {
    if (!file.type.startsWith("image/")) return;
    setImageFile(file);
    const reader = new FileReader();
    reader.onload = (e) => setImagePreview(e.target?.result as string);
    reader.readAsDataURL(file);
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImageFile(file);
  }, []);

  async function handleScan() {
    if (mode === "image" && !imagePreview) return;
    if (mode === "text" && !content.trim()) return;
    setLoading(true); setError(null); setResult(null);
    try {
      const body = mode === "image"
        ? { content: imagePreview, type: "image" }
        : { content: content.trim(), type: "text" };
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Scan failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function handleReset() {
    setResult(null); setError(null); setContent("");
    setImageFile(null); setImagePreview(null);
  }

  const canScan = mode === "image" ? !!imagePreview : !!content.trim();

  return (
    <div style={{ minHeight: "100vh", background: "#f5f1ec", display: "flex", flexDirection: "column" }}>

      {/* Top nav bar */}
      <header style={{
        borderBottom: "1px solid #e0dbd5",
        background: "#f5f1ec",
        position: "sticky", top: 0, zIndex: 10,
      }}>
        <div style={{
          maxWidth: "1200px", margin: "0 auto",
          padding: "0 32px",
          height: "52px",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <div style={{
              width: "26px", height: "26px", borderRadius: "7px",
              background: "#0f0e0d",
              display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            }}>
              <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>
                <polyline points="9 12 11 14 15 10"/>
              </svg>
            </div>
            <span style={{ fontWeight: 700, fontSize: "14px", letterSpacing: "-0.02em", color: "#0f0e0d" }}>
              UPI Shield
            </span>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "20px" }}>
            <span style={{ fontSize: "12px", color: "#8a8480" }}>Supports Hindi</span>
            <span style={{ fontSize: "12px", color: "#8a8480" }}>Screenshot OCR</span>
            <span style={{
              fontSize: "11px", fontWeight: 700, letterSpacing: "0.04em",
              background: "#0f0e0d", color: "#f5f1ec",
              padding: "4px 10px", borderRadius: "4px",
            }}>
              ASI-1 AI
            </span>
          </div>
        </div>
      </header>

      {/* Main two-column layout */}
      <main style={{ flex: 1, maxWidth: "1200px", margin: "0 auto", width: "100%", padding: "0 32px" }}>
        <div style={{
          display: "grid",
          gridTemplateColumns: "1fr 380px",
          gap: "0",
          minHeight: "calc(100vh - 52px)",
        }}>

          {/* LEFT: Input + result */}
          <div style={{ padding: "48px 48px 48px 0", borderRight: "1px solid #e0dbd5" }}>

            {/* Headline */}
            {!result && (
              <div style={{ marginBottom: "32px" }}>
                <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#c4bfba", textTransform: "uppercase", marginBottom: "8px" }}>
                  UPI Fraud Detection
                </p>
                <h1 style={{
                  fontSize: "clamp(36px, 5vw, 52px)",
                  fontWeight: 900,
                  letterSpacing: "-0.04em",
                  lineHeight: 1.0,
                  color: "#0f0e0d",
                  margin: "0 0 12px",
                }}>
                  Is this a<br />
                  <span style={{ color: "#c8311a" }}>UPI scam</span>?
                </h1>
                <p style={{ fontSize: "14px", color: "#8a8480", lineHeight: "1.7", maxWidth: "340px" }}>
                  Paste any suspicious message or upload a screenshot. Instant AI verdict with exact scam type, risk level, and what to do.
                </p>
              </div>
            )}

            {/* Mode tabs */}
            {!result && (
              <div style={{ display: "flex", gap: "0", borderBottom: "1px solid #e0dbd5", marginBottom: "0" }}>
                {(["text", "image"] as InputMode[]).map((m) => (
                  <button key={m} onClick={() => setMode(m)} style={{
                    padding: "9px 18px 10px",
                    fontSize: "13px", fontWeight: 600,
                    background: "none", border: "none",
                    borderBottom: mode === m ? "2px solid #0f0e0d" : "2px solid transparent",
                    color: mode === m ? "#0f0e0d" : "#c4bfba",
                    cursor: "pointer", marginBottom: "-1px",
                    letterSpacing: "-0.01em",
                  }}>
                    {m === "text" ? "Message / Text" : "Screenshot"}
                  </button>
                ))}
              </div>
            )}

            {/* Input */}
            {!result && !loading && (
              <div style={{ border: "1px solid #e0dbd5", borderTop: "none", background: "white", marginBottom: "16px" }}>
                {mode === "text" ? (
                  <textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) handleScan(); }}
                    placeholder={"Paste the suspicious UPI message, SMS, or WhatsApp text here…\n\nHindi supported — यहाँ संदिग्ध संदेश पेस्ट करें"}
                    rows={7}
                    style={{
                      width: "100%", padding: "20px",
                      fontSize: "14px", lineHeight: "1.8",
                      color: "#0f0e0d", background: "transparent",
                      border: "none", resize: "none", fontFamily: "inherit",
                    }}
                  />
                ) : (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
                    onDragLeave={() => setDragging(false)}
                    onDrop={onDrop}
                    onClick={() => !imagePreview && fileInputRef.current?.click()}
                    style={{
                      minHeight: "220px", display: "flex", alignItems: "center", justifyContent: "center",
                      cursor: imagePreview ? "default" : "pointer",
                      background: dragging ? "#fdf4ec" : "white",
                      outline: dragging ? "2px dashed #c96a12" : "none",
                      outlineOffset: "-6px",
                      transition: "background 0.15s",
                    }}
                  >
                    <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }}
                      onChange={(e) => e.target.files?.[0] && handleImageFile(e.target.files[0])} />
                    {imagePreview ? (
                      <div style={{ position: "relative", width: "100%", padding: "16px" }}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={imagePreview} alt="Preview" style={{ width: "100%", maxHeight: "280px", objectFit: "contain" }} />
                        <button onClick={(e) => { e.stopPropagation(); setImageFile(null); setImagePreview(null); }}
                          style={{ position: "absolute", top: "24px", right: "24px", width: "28px", height: "28px", borderRadius: "50%", background: "rgba(0,0,0,0.5)", border: "none", color: "white", cursor: "pointer", fontSize: "11px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          ✕
                        </button>
                      </div>
                    ) : (
                      <div style={{ textAlign: "center", padding: "40px 24px" }}>
                        <div style={{ width: "48px", height: "48px", borderRadius: "12px", background: "#f5f1ec", border: "1px solid #e0dbd5", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 14px" }}>
                          <Upload size={20} color="#c4bfba" />
                        </div>
                        <p style={{ fontSize: "13px", fontWeight: 600, color: "#8a8480", margin: "0 0 4px" }}>Drop screenshot or click to browse</p>
                        <p style={{ fontSize: "12px", color: "#c4bfba", margin: 0 }}>SMS, WhatsApp, payment app — PNG, JPG, WEBP</p>
                      </div>
                    )}
                  </div>
                )}

                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "10px 16px", borderTop: "1px solid #f0ebe6", background: "#faf8f5" }}>
                  <span style={{ fontSize: "11px", color: "#c4bfba" }}>
                    {mode === "text" ? `${content.length} chars · Ctrl+Enter to scan` : imageFile ? imageFile.name : "PNG, JPG, WEBP"}
                  </span>
                  <button onClick={handleScan} disabled={!canScan} style={{
                    display: "flex", alignItems: "center", gap: "6px",
                    padding: "8px 18px", fontSize: "13px", fontWeight: 700,
                    background: canScan ? "#0f0e0d" : "#e8e3de",
                    color: canScan ? "#f5f1ec" : "#c4bfba",
                    border: "none", borderRadius: "6px",
                    cursor: canScan ? "pointer" : "not-allowed",
                    letterSpacing: "-0.01em", transition: "opacity 0.15s",
                  }}>
                    Scan now <ArrowRight size={12} />
                  </button>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ padding: "14px 18px", background: "#fdf2f0", border: "1px solid #f5c0b8", borderRadius: "8px", display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "12px", marginBottom: "16px" }}>
                <div>
                  <p style={{ fontSize: "13px", fontWeight: 700, color: "#c8311a", margin: "0 0 2px" }}>Scan failed</p>
                  <p style={{ fontSize: "13px", color: "#8a8480", margin: 0 }}>{error}</p>
                </div>
                <button onClick={handleReset} style={{ display: "flex", alignItems: "center", gap: "4px", padding: "5px 10px", fontSize: "11px", fontWeight: 700, background: "none", border: "1px solid #f5c0b8", borderRadius: "5px", color: "#c8311a", cursor: "pointer", whiteSpace: "nowrap" }}>
                  <RotateCcw size={10} /> Retry
                </button>
              </div>
            )}

            {/* Loading */}
            {loading && (
              <div style={{ padding: "60px 0", textAlign: "center" }}>
                <div style={{ width: "36px", height: "36px", margin: "0 auto 18px", border: "2px solid #e8e3de", borderTop: "2px solid #0f0e0d", borderRadius: "50%", animation: "spin 0.7s linear infinite" }} />
                <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                <p style={{ fontSize: "15px", fontWeight: 700, color: "#0f0e0d", marginBottom: "6px", letterSpacing: "-0.02em" }}>Analyzing for scam patterns</p>
                <p style={{ fontSize: "13px", color: "#c4bfba" }}>Cross-checking against known UPI fraud indicators</p>
              </div>
            )}

            {/* Result */}
            {result && !loading && <ScanResult data={result} onReset={handleReset} />}

            {/* Footer */}
            <footer style={{ marginTop: "auto", paddingTop: "40px", borderTop: "1px solid #e8e3de" }}>
              <p style={{ fontSize: "11px", color: "#c4bfba" }}>
                UPI Shield · API Innovate 2026 · Always report scams to cybercrime.gov.in
              </p>
            </footer>
          </div>

          {/* RIGHT: Examples / info panel */}
          <div style={{ padding: "48px 0 48px 40px" }}>

            {!result ? (
              <>
                <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#c4bfba", textTransform: "uppercase", marginBottom: "16px" }}>
                  Test with real scam patterns
                </p>

                <div style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "40px" }}>
                  {EXAMPLES.map((ex) => (
                    <button key={ex.label} onClick={() => { setMode("text"); setContent(ex.text); }}
                      style={{
                        textAlign: "left", padding: "16px", background: "white",
                        border: "1px solid #e8e3de", borderRadius: "8px", cursor: "pointer",
                        transition: "all 0.12s",
                      }}
                      onMouseEnter={(e) => { e.currentTarget.style.borderColor = "#c4bfba"; e.currentTarget.style.background = "#faf8f5"; }}
                      onMouseLeave={(e) => { e.currentTarget.style.borderColor = "#e8e3de"; e.currentTarget.style.background = "white"; }}
                    >
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "6px" }}>
                        <span style={{ fontSize: "11px", fontWeight: 700, color: "#c8311a", textTransform: "uppercase", letterSpacing: "0.05em" }}>
                          {ex.label}
                        </span>
                        <span style={{ fontSize: "10px", color: "#c4bfba", background: "#f5f1ec", padding: "2px 7px", borderRadius: "3px" }}>
                          {ex.tag}
                        </span>
                      </div>
                      <p style={{ fontSize: "12px", color: "#8a8480", lineHeight: "1.6", margin: 0, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        {ex.text}
                      </p>
                    </button>
                  ))}
                </div>

                {/* Stats */}
                <div style={{ borderTop: "1px solid #e8e3de", paddingTop: "24px" }}>
                  <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#c4bfba", textTransform: "uppercase", marginBottom: "16px" }}>
                    By the numbers
                  </p>
                  {[
                    { n: "₹1.08L Cr", label: "lost to cyber fraud in 2023" },
                    { n: "13+", label: "scam types detected" },
                    { n: "1930", label: "national cybercrime helpline" },
                  ].map(({ n, label }) => (
                    <div key={n} style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "12px" }}>
                      <span style={{ fontSize: "20px", fontWeight: 800, letterSpacing: "-0.03em", color: "#0f0e0d" }}>{n}</span>
                      <span style={{ fontSize: "12px", color: "#8a8480" }}>{label}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              /* Right panel when result is shown — scam type explanation */
              <div>
                <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#c4bfba", textTransform: "uppercase", marginBottom: "16px" }}>
                  Know your scam
                </p>
                <div style={{ background: "white", border: "1px solid #e8e3de", borderRadius: "8px", padding: "20px" }}>
                  <p style={{ fontSize: "13px", fontWeight: 700, color: "#0f0e0d", marginBottom: "8px" }}>
                    {result.result.scamType !== "None" ? result.result.scamType : "General Fraud"}
                  </p>
                  <p style={{ fontSize: "13px", color: "#8a8480", lineHeight: "1.7", margin: 0 }}>
                    {getScamDescription(result.result.scamType)}
                  </p>
                </div>

                <div style={{ marginTop: "24px", borderTop: "1px solid #e8e3de", paddingTop: "24px" }}>
                  <p style={{ fontSize: "11px", fontWeight: 700, letterSpacing: "0.1em", color: "#c4bfba", textTransform: "uppercase", marginBottom: "12px" }}>
                    Report this scam
                  </p>
                  <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer"
                    style={{ display: "block", padding: "12px 16px", background: "#0f0e0d", borderRadius: "6px", textDecoration: "none", textAlign: "center", fontSize: "13px", fontWeight: 700, color: "#f5f1ec", letterSpacing: "-0.01em" }}>
                    cybercrime.gov.in →
                  </a>
                  <p style={{ fontSize: "12px", color: "#c4bfba", textAlign: "center", marginTop: "8px" }}>
                    or call <strong style={{ color: "#0f0e0d" }}>1930</strong>
                  </p>
                </div>
              </div>
            )}
          </div>

        </div>
      </main>
    </div>
  );
}

function getScamDescription(scamType: string): string {
  const descriptions: Record<string, string> = {
    "Fake Collect Request": "Scammers send a UPI collect request from an unknown ID, often claiming it is a refund or prize. Accepting the request sends them money instead.",
    "Wrong Transfer Scam": "The scammer claims to have sent money to your account by mistake and pressures you to return it. The original transfer is often fake or reversed.",
    "KYC/Account Freeze Threat": "Fraudsters impersonate banks or NPCI, threatening to block your account unless you complete KYC via a suspicious link or call.",
    "OTP Phishing": "Scammers pose as bank or UPI support agents and trick you into sharing the OTP sent to your phone, gaining access to your account.",
    "Fake Customer Care": "Fraudsters pose as UPI or bank helpline agents on call, gaining your trust and extracting sensitive details.",
    "QR Code Scam": "Victims are sent a QR code to 'receive' money but scanning it actually authorizes a payment from their account.",
    "Lottery / Prize Fraud": "Messages claiming you have won a prize, asking you to pay a fee via UPI to claim it.",
    "Impersonation": "Scammers pose as known contacts, government officials, or company representatives to request UPI transfers.",
    "Fake Refund": "Promises of a refund via UPI link or QR code that actually deducts money from your account.",
    "Screen Sharing Scam": "Scammers convince you to install a screen-sharing app to assist with an issue, then access your UPI or banking apps.",
    "Investment Fraud": "High-return investment schemes demanding UPI payments, often running as Ponzi schemes.",
    "Job Offer Scam": "Fake job offers requiring a registration fee or training payment via UPI.",
    "None": "No specific scam pattern detected. The message appears to be legitimate.",
    "Other": "This scam doesn't fit a common pattern but shows suspicious characteristics.",
  };
  return descriptions[scamType] ?? "An unclassified payment fraud attempt. Exercise caution and verify before taking any action.";
}
