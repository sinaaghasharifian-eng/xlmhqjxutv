# XUTV — Cloudflare Pages Deployment Package

Ready-to-deploy static website and Stellar SEP-1 asset manifest for **XUTV**.

- **Target URL**: `https://xlmhqjxutv.pages.dev/`
- **Token Name / Code**: `XUTV`
- **Issuer Public Key**: `GCHTV2JJ2I4VSHJWVBPXGMQ76JUGHBOCF3BAKBLZN5FV5AM62HQJXUTV`
- **Trading Link**: `https://stellarterm.com/exchange/XUTV-GCHTV2JJ2I4VSHJWVBPXGMQ76JUGHBOCF3BAKBLZN5FV5AM62HQJXUTV/USDC-circle.com`
- **Official Logo**: `https://xlmhqjxutv.pages.dev/assets/xutv-logo.png` (256×256 circular RGBA PNG)
- **Official Manifest**: `https://xlmhqjxutv.pages.dev/.well-known/stellar.toml`

## Deploying to Cloudflare Pages

1. Unzip `xutv-cloudflare-site.zip`.
2. In the Cloudflare Dashboard, open **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Create a project named `xlmhqjxutv` (so it deploys to `https://xlmhqjxutv.pages.dev/`).
4. Upload the contents of the unzipped folder (make sure the `.well-known` folder and `_headers` file are included).
5. Click **Deploy site**.

## Important Notes

- `_headers` automatically sets `Access-Control-Allow-Origin: *` for `/.well-known/stellar.toml`, `/stellar.toml`, and `/assets/*`, which is required by Stellar SEP-1 wallets and exchanges.
- **Buyer Ownership**: Buyers hold full, definitive self-custodial ownership of XUTV tokens stored in their personal Stellar wallets.
- You can optionally edit `ORG_OFFICIAL_EMAIL`, `fixed_number`, or `max_number` inside `.well-known/stellar.toml` (and the root `stellar.toml` copy) before uploading if you have a custom email address or capped supply figure.
