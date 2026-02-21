import { test, expect } from "@playwright/test";

const SCAM_RESULT = {
  result: {
    verdict: "Scam",
    riskLevel: "Critical",
    scamType: "KYC/Account Freeze Threat",
    confidence: 97,
    summary: "This is a classic KYC threat scam urging immediate action.",
    redFlags: ["Urgency language", "Fake KYC requirement", "Suspicious link"],
    whatToDo: [
      "Do not click any links",
      "Report to cybercrime.gov.in",
      "Call 1930 for assistance",
    ],
    explanation:
      "This message uses urgency to pressure victims into clicking a malicious link. Legitimate banks never threaten to block accounts via SMS.",
  },
};

const SAFE_RESULT = {
  result: {
    verdict: "Safe",
    riskLevel: "Low",
    scamType: "None",
    confidence: 95,
    summary: "This appears to be a legitimate payment confirmation message.",
    redFlags: [],
    whatToDo: ["No action needed", "Keep records of all UPI transactions"],
    explanation:
      "This message follows the standard format of a legitimate bank payment confirmation with no suspicious elements.",
  },
};

test.describe("UPI Shield", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/");
  });

  test("renders the home page correctly", async ({ page }) => {
    await expect(page.getByText("UPI Shield")).toBeVisible();
    await expect(page.getByText("Is this a UPI scam?")).toBeVisible();
    await expect(
      page.getByText("Paste a suspicious message or upload a screenshot")
    ).toBeVisible();
  });

  test("shows text mode by default with placeholder", async ({ page }) => {
    const textarea = page.locator("textarea");
    await expect(textarea).toBeVisible();
    await expect(textarea).toHaveAttribute(
      "placeholder",
      /Paste the suspicious UPI message/
    );
  });

  test("scan button is disabled when input is empty", async ({ page }) => {
    const scanBtn = page.getByRole("button", { name: /Scan Now/ });
    await expect(scanBtn).toBeDisabled();
  });

  test("scan button enables when text is entered", async ({ page }) => {
    await page.locator("textarea").fill("Test message");
    const scanBtn = page.getByRole("button", { name: /Scan Now/ });
    await expect(scanBtn).toBeEnabled();
  });

  test("switches to screenshot mode", async ({ page }) => {
    await page.getByRole("button", { name: "Screenshot" }).click();
    await expect(page.getByText("Drop a screenshot here")).toBeVisible();
    await expect(page.getByText("SMS, WhatsApp, payment app screenshots")).toBeVisible();
  });

  test("shows example scam messages in text mode", async ({ page }) => {
    await expect(
      page.getByText("Test with real scam patterns")
    ).toBeVisible();
    // Check at least one example is shown
    await expect(
      page.getByText(/UPI account will be blocked/)
    ).toBeVisible();
  });

  test("clicking an example populates the textarea", async ({ page }) => {
    const firstExample = page
      .locator("button")
      .filter({ hasText: /UPI account will be blocked/ });
    await firstExample.click();
    const textarea = page.locator("textarea");
    await expect(textarea).toHaveValue(/UPI account will be blocked/);
  });

  test("shows char count in the footer bar", async ({ page }) => {
    const textarea = page.locator("textarea");
    await textarea.fill("Hello scam");
    await expect(page.getByText(/10 chars/)).toBeVisible();
  });

  test("shows scam result correctly after scan", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Dear customer, your UPI account will be blocked.");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Scam Detected")).toBeVisible();
    await expect(page.getByText("Critical Risk")).toBeVisible();
    await expect(page.getByText("KYC/Account Freeze Threat")).toBeVisible();
    await expect(page.getByText("97%")).toBeVisible();
  });

  test("shows confidence bar in result", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Suspicious message");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Confidence")).toBeVisible();
  });

  test("shows red flags section for scam", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Suspicious message");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Red Flags")).toBeVisible();
    await expect(page.getByText("Urgency language")).toBeVisible();
  });

  test("shows what to do section in result", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Suspicious message");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("What To Do", { exact: true })).toBeVisible();
    await expect(page.getByText("Do not click any links")).toBeVisible();
  });

  test("shows helplines section for scam verdicts", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Suspicious message");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Report & Helplines")).toBeVisible();
    await expect(page.getByText("National Cybercrime Helpline")).toBeVisible();
    await expect(page.getByText("1930", { exact: true })).toBeVisible();
  });

  test("does not show helplines for safe verdicts", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SAFE_RESULT });
    });

    await page.locator("textarea").fill("Payment confirmed Rs.500 to merchant.");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Likely Safe").or(page.getByText("Safe"))).toBeVisible();
    await expect(page.getByText("Report & Helplines")).not.toBeVisible();
  });

  test("scan another button resets the view", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Suspicious message");
    await page.getByRole("button", { name: /Scan Now/ }).click();
    await expect(page.getByText("Scam Detected")).toBeVisible();

    await page.getByRole("button", { name: /Scan another/ }).click();
    await expect(page.locator("textarea")).toBeVisible();
    await expect(page.getByText("Is this a UPI scam?")).toBeVisible();
  });

  test("shows error message on API failure", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({
        status: 500,
        json: { error: "Analysis failed. Please try again." },
      });
    });

    await page.locator("textarea").fill("Some message");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Scan failed")).toBeVisible();
    await expect(page.getByText("Analysis failed. Please try again.")).toBeVisible();
  });

  test("share button copies to clipboard", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Suspicious message");
    await page.getByRole("button", { name: /Scan Now/ }).click();
    await expect(page.getByText("Scam Detected")).toBeVisible();

    await page.getByRole("button", { name: /Share/ }).click();
    await expect(page.getByText("Copied!")).toBeVisible();
  });

  test("shows loading state while scanning", async ({ page }) => {
    let resolve: () => void;
    const promise = new Promise<void>((r) => (resolve = r));

    await page.route("/api/analyze", async (route) => {
      await promise;
      route.fulfill({ status: 200, json: SCAM_RESULT });
    });

    await page.locator("textarea").fill("Checking scam");
    await page.getByRole("button", { name: /Scan Now/ }).click();

    await expect(page.getByText("Analyzing for scam patterns...")).toBeVisible();
    resolve!();
  });

  test("supports Ctrl+Enter keyboard shortcut to scan", async ({ page }) => {
    await page.route("/api/analyze", (route) => {
      route.fulfill({ status: 200, json: SAFE_RESULT });
    });

    await page.locator("textarea").fill("Test message via keyboard");
    await page.locator("textarea").press("Control+Enter");

    await expect(page.getByText(/Safe|Likely Safe/)).toBeVisible();
  });
});
