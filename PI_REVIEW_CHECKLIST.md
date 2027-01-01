# Sticker.pi — Testnet Verification Checklist

## Verified configuration

- [x] Separate Testnet repository and deployment
- [x] Development URL and domain ownership configured
- [x] PiNet subdomain configured
- [x] Pi SDK configured with `sandbox: true`
- [x] Pi SDK authentication works in Pi Browser
- [x] 0.01 Test-Pi User-to-App purchase completed
- [x] Payment fields and completion verified server-side
- [x] Privacy and Terms available
- [x] English and Simplified Chinese interface
- [x] Server-authoritative gameplay state
- [x] Server-issued run identifiers and plausibility checks
- [x] Testnet-specific deterministic daily challenge seed
- [x] Top 10 stores only each Pioneer’s best verified UTC-day result
- [x] Idempotent run, pack and payment rewards
- [x] Per-player locks and API rate limits
- [x] Incomplete-payment recovery implemented
- [x] Duplicates conversion implemented; peer-to-peer exchange unavailable
- [x] Controlled A2U card is available after authentication on Testnet
- [ ] Verify deployed version `v1.2.0`

## Environment separation

- [x] Testnet SDK uses `sandbox: true`
- [x] U2A payments require `Pi Testnet`
- [x] Testnet product identifier differs from Mainnet
- [x] Testnet and Mainnet repositories and deployments are separate
- [x] Testnet data is not migrated to Mainnet
- [x] No Mainnet wallet secret is required by the Testnet user flow

## Final manual checks

- [ ] Open the latest Testnet production deployment in Pi Browser
- [ ] Confirm footer displays `Sticker.pi Testnet · v1.2.0`
- [ ] Confirm login, one full run, pack opening, Album and Profile
- [ ] Confirm Top 10 and personal daily rank update after a verified run
- [ ] Confirm one 0.01 Test-Pi U2A purchase or purchased state
- [ ] Confirm duplicate conversion and that peer-to-peer exchange is unavailable
- [ ] Confirm Privacy and Terms links open
- [ ] Confirm the controlled A2U card is available after Testnet authentication, without initiating a real payment

## Album expansion (Testnet isolation retained)

The Testnet candidate supports five separate 24-sticker albums (120 stickers): Pioneer Collection, Ocean Wonders, Cosmic Explorers (same catalog and indices as Mainnet), Mythical Realms and Dino Discovery. It also supports duplicate conversion, a 500-gameplay-XP pack meter (up to three per UTC day), and four daily goals with one extra bonus pack per UTC day. Each next album unlocks after all preceding albums are complete; first selection grants one starter pack. Existing collection indices and inventory for Albums 1–2 are unchanged; Album 3 retains the Mainnet catalog, and Albums 4–5 append new IDs. Each album completion grants its badge, 250 XP and three packs once. Conversions retain at least one owned copy and cost 4/8/16/24 spare copies by rarity. Packs and run rewards are bound to their album. Existing 4/4 players receive the bonus on their next valid run that day.

Existing `sticker:player:*`, leaderboard and purchase records remain in place. The Testnet challenge namespace, SDK sandbox mode, product, price, credentials and controlled A2U endpoint are preserved. Previous payments without album metadata belong to Album 1. Inventory updates reject stale lock owners; opening and conversion receipts prevent duplicate delivery. No live payment or data reset is performed by tests.

Run `npm test` for UI, API, admin and the existing controlled-A2U mocks. Set `REDIS_TEST_SERVER` to a local redis-server executable for isolated Lua integration tests. Run `npm run check:build` for static syntax checks. Refresh the Testnet app in Pi Browser and verify all five albums, the bonus and mobile rankings manually.

## Dependency checks (local, no real payments)

- [x] Node 22 static build and regression suite, including isolated Redis and controlled A2U recovery.
- [x] Scoped dependency audit: zero known vulnerabilities at verification time (2027-01-01).
- [x] Synthetic SDK transport and signed XDR/hash match the pre-patch fixture.
- [ ] Verify on the deployed Testnet in Pi Browser after approval; do not use Mainnet credentials or actual Pi.
