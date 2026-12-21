# Company agent portal

The Vite build is self-contained. Use Node 22.12+ on the Node 22 line and npm. No adjacent frontend checkout is required. The portal needs the matching Django API for authentication, company settings, documents, wallet and applications.

## Local QA

Copy .env.example to .env.local if missing. Run npm ci in a fresh checkout, then npm run dev -- --port 5174 --strictPort. Open http://localhost:5174/?subdomain=abcfinance with the isolated QA backend running on port 8001. Use only synthetic accounts and files.

## Deployment

Set public build variables in CI before npm run build. Replace the example API hostname with the real HTTPS backend. Use the same API base as the admin portal.

    VITE_BASE_URL=https://api.example.test/api
    VITE_API_BASE_URL=https://api.example.test
    VITE_EDU_LOAN_API_BASE_URL=https://api.example.test
    VITE_PLATFORM_DOMAIN=example.test

Publish dist to a staging host first with SPA fallback. The platform domain is a bare hostname. Use <company>-agent.example.test or a verified custom agent domain. The query-string preview is local only. Confirm the API permits the HTTPS frontend origin and requests reach the intended API. Rebuild after changing Vite variables. Do not put SMS keys, database credentials or signing secrets in Vite.

## Login and review

Regular agent login is password-based. During restricted hours the server may request a Super Admin approval code. QA uses the Django console. Company loan review is separate from borrower verification. This portal does not perform lender or borrower OTP verification at submission. Keep the local read-only review drawer in sync with the backend application response contract.
