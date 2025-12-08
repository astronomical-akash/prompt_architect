---
description: How to deploy NotebookLM Architect to Vercel
---

# Deploying to Vercel

Follow these steps to deploy your Next.js application to Vercel.

## 1. Push to GitHub

First, ensure your local changes are committed (already done). Now, push your code to a new GitHub repository.

1.  **Create a new repository** on GitHub (e.g., `notebooklm-architect`).
2.  **Run the following commands** in your terminal (replace `<username>` and `<repo-name>`):

```bash
git branch -M main
git remote add origin https://github.com/<username>/<repo-name>.git
git push -u origin main
```

## 2. Deploy on Vercel

1.  Go to the [Vercel Dashboard](https://vercel.com/dashboard).
2.  Click **"Add New..."** -> **"Project"**.
3.  **Import** your `notebooklm-architect` repository.
4.  **Configure Project:**
    - **Framework Preset:** Next.js (should be auto-detected).
    - **Root Directory:** `./` (default).
    - **Environment Variables:**
        - Add `GEMINI_API_KEY`: Paste your Google Gemini API Key here.
        - Add `GOOGLE_API_KEY`: (Optional, as a fallback) Paste the same key.
5.  Click **"Deploy"**.

## 3. Verify Deployment

- Once deployment is complete, Vercel will provide a URL (e.g., `https://notebooklm-architect.vercel.app`).
- Visit the URL and test usage.
- **Troubleshooting:**
    - If you see "API Key missing", ensure you added the Environment Variables in the Vercel project settings *exactly* as named.
    - Check "Runtime Logs" in Vercel if generation fails.

## Important Note on Edge Functions
If you plan to use Vercel Edge functions in the future, ensure your API routes use the correct runtime. Currently, they use the default Node.js runtime, which is recommended for the Google Generative AI SDK.
