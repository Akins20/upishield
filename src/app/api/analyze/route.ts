import { NextRequest, NextResponse } from "next/server";

const ASI_API_URL = "https://api.asi1.ai/v1/chat/completions";
const ASI_MODEL = "asi1-mini";

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

const SYSTEM_PROMPT = `You are UPI Shield, an expert cybersecurity analyst specializing in UPI payment scams in India. Your job is to analyze suspicious messages, scenarios, or screenshots and determine if they are scams.

You must return ONLY a valid JSON object with no markdown or code blocks:
{
  "verdict": "Scam" | "Likely Scam" | "Suspicious" | "Likely Safe" | "Safe",
  "riskLevel": "Critical" | "High" | "Medium" | "Low",
  "scamType": "Fake Collect Request" | "Wrong Transfer Scam" | "KYC/Account Freeze Threat" | "OTP Phishing" | "Fake Customer Care" | "QR Code Scam" | "Lottery / Prize Fraud" | "Impersonation" | "Fake Refund" | "Screen Sharing Scam" | "Job Offer Scam" | "Investment Fraud" | "Other" | "None",
  "confidence": <integer 0-100>,
  "summary": "<one sentence verdict explanation>",
  "redFlags": ["<specific red flag found in the content>"],
  "whatToDo": ["<specific action step>"],
  "explanation": "<2-3 sentence plain English explanation of why this is or isn't a scam>"
}

Rules:
- confidence: 0=completely uncertain, 100=absolutely certain
- redFlags: list 0-5 specific red flags found. Empty array if none.
- whatToDo: always include practical steps. For scams: include reporting links (cybercrime.gov.in, helpline 1930, NPCI 1800-120-1740). For safe content: include general safety tips.
- Understand both Hindi and English UPI scam messages
- Common scam patterns: urgency language, asking for OTP/PIN, fake KYC threats, collect requests from strangers, prizes/lottery, wrong transfer claims
- If content is an image, extract all visible text and analyze it`;

function parseResult(text: string) {
  const cleaned = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    const match = cleaned.match(/\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("Could not parse response");
  }
}

function friendlyError(error: unknown) {
  const msg = error instanceof Error ? error.message : String(error);
  if (msg.includes("401") || msg.includes("403")) return { message: "Invalid API key. Check your ASI-1 key.", status: 401 };
  if (msg.includes("429")) return { message: "Rate limited. Please wait a moment.", status: 429 };
  if (msg.includes("404")) return { message: "ASI-1 model not found. Check model name.", status: 404 };
  return { message: "Analysis failed. Please try again.", status: 500 };
}

export async function OPTIONS() {
  return new NextResponse(null, { status: 204, headers: CORS });
}

export async function POST(req: NextRequest) {
  try {
    const { content, type } = await req.json();

    if (!content || content.trim().length < 3) {
      return NextResponse.json({ error: "Please provide content to analyze." }, { status: 400, headers: CORS });
    }

    let userMessage: string;

    if (type === "image") {
      userMessage = `Analyze this image for UPI scam indicators. Extract all visible text and determine if it represents a scam.\n\nImage data: ${content}`;
    } else {
      userMessage = `Analyze this for UPI payment scam indicators:\n\n${content.trim()}`;
    }

    const response = await fetch(ASI_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.ASI_API_KEY}`,
      },
      body: JSON.stringify({
        model: ASI_MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          { role: "user", content: userMessage },
        ],
        temperature: 0.2,
        max_tokens: 1024,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error(`${response.status} ${errText}`);
    }

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content;
    if (!text) throw new Error("Empty response from ASI-1");

    const result = parseResult(text);
    return NextResponse.json({ result }, { headers: CORS });
  } catch (error) {
    console.error("UPI Shield error:", error);
    const { message, status } = friendlyError(error);
    return NextResponse.json({ error: message }, { status, headers: CORS });
  }
}
