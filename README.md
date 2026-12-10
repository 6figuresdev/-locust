# Locust

**The exitability intelligence protocol for tokenized equities.**

Tokenized stocks show a price, not an exit. Locust simulates selling a position of your size against real Solana pool liquidity, stress-tests it, scores exitability and produces a hash-verifiable exit passport.

CoinGecko Long Tail hackathon, Trading & Financial Markets track.

## Run
```bash
npm install
cp .env.example .env.local   # add COINGECKO_API_KEY
npm run dev                  # http://localhost:3000
```
- `/` landing page, `/launch` simulator, `GET /api/exit?mint=&sizeUsd=&tranches=`, `POST /api/passport`.
- Anchor a passport hash on Solana (Memo): `node scripts/anchor.mjs <sha256>` (devnet).

## Roadmap
- [ ] CoinGecko RWA API: discover tokenized equities + issuers (fill `data/equities.json` mints)
- [ ] Executable route quotes instead of the constant-product approximation
- [ ] Redemption status / issuer terms
- [ ] Phantom wallet connect + portfolio scan
- [ ] Public score API + on-chain registry
