# UPI Shield

AI-powered UPI payment scam detector for India. Paste any suspicious message or upload a screenshot and get an instant verdict with scam type, risk level, red flags, and actionable steps.

Built for **API Innovate 2026** using the ASI-1 Mini model.

## Features

- Detect UPI scams from text messages (English and Hindi)
- Screenshot analysis — upload SMS, WhatsApp, or payment app screenshots
- Detailed breakdown: verdict, risk level, scam type, confidence score
- Red flags list and recommended actions
- Direct helpline links: National Cybercrime Helpline (1930), NPCI (1800-120-1740)
- Share results via clipboard

## Scam Types Detected

Fake Collect Request, Wrong Transfer Scam, KYC/Account Freeze Threat, OTP Phishing, Fake Customer Care, QR Code Scam, Lottery/Prize Fraud, Impersonation, Fake Refund, Screen Sharing Scam, Job Offer Scam, Investment Fraud

## Tech Stack

- **Frontend**: Next.js 15, React 19, Tailwind CSS v4
- **AI**: ASI-1 Mini via ASI-1 API
- **Deployment**: Vercel

## Getting Started

```bash
# Clone the repo
git clone https://github.com/your-username/upishield.git
cd upishield

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local and add your ASI-1 API key

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Environment Variables

| Variable | Description |
|----------|-------------|
| `ASI_API_KEY` | Your ASI-1 API key from [asi1.ai](https://asi1.ai) |

## Deployment

Deploy to Vercel in one click:

1. Push this repo to GitHub
2. Import the project in [Vercel](https://vercel.com)
3. Add `ASI_API_KEY` in the environment variables settings
4. Deploy

## API

The `/api/analyze` endpoint accepts POST requests:

```json
{
  "content": "Suspicious message text or base64 image data",
  "type": "text" | "image"
}
```

Response:
```json
{
  "result": {
    "verdict": "Scam | Likely Scam | Suspicious | Likely Safe | Safe",
    "riskLevel": "Critical | High | Medium | Low",
    "scamType": "...",
    "confidence": 95,
    "summary": "One sentence verdict",
    "redFlags": ["..."],
    "whatToDo": ["..."],
    "explanation": "2-3 sentence explanation"
  }
}
```

## Report Scams

- National Cybercrime Helpline: **1930**
- NPCI UPI Helpline: **1800-120-1740**
- Online: [cybercrime.gov.in](https://cybercrime.gov.in)
