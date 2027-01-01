# Sticker.pi Testnet — Reviewer Notes

## Review build

Version: **v1.2.0**

URL: https://sticker-pi-testnet.vercel.app

Sticker.pi is a short-session skill game and collectible album. Players complete a 30-second Sticker Catch challenge, earn server-verified progression, open three-sticker packs and build five sequential 24-sticker collections.

## Recommended review path

1. Open the app in Pi Browser and authenticate with Pi.
2. Complete one 30-second Sticker Catch run generated from the server-issued Testnet daily seed.
3. Review score, accuracy, combo, XP, daily quest progress, Top 10 and personal rank.
4. A score of 25 or higher grants at most one gameplay pack per UTC day.
5. Open a pack and review rarity, NEW/DUPLICATE state and Album progress.
6. Open Duplicates, preview a conversion and verify it never consumes the last copy; no peer-to-peer transfer is available.
7. Optionally purchase the 0.01 Test-Pi Bonus Pack.
8. Close and reopen the app to confirm server-side persistence.
9. Switch between English and Simplified Chinese.

## Security and persistence

- Pi access tokens are verified server-side through `/v2/me`.
- Important state is authoritative in Upstash Redis; local storage is only a display cache.
- Runs require a short-lived server-issued identifier, a Testnet-specific daily seed and plausibility checks.
- Only each Pioneer’s best verified UTC-day result is ranked; score, accuracy and best combo determine order.
- Player mutations use per-player Redis locks.
- Run, pack and paid-pack rewards are idempotent.
- Payment user, direction, Testnet network, amount, memo, metadata, transaction and final status are verified server-side.
- Credentials are server-side Vercel environment variables and are not present in the browser bundle.

## Intentional limitations

- Peer-to-peer exchange and Mainnet monetization are not active.
- The controlled A2U tester reward is available after Testnet authentication and depends on Pi Platform authorization.
- Test-Pi and Testnet progression have no guaranteed Mainnet or monetary value.

## Album expansion (Testnet isolation retained)

The Testnet candidate supports five separate 24-sticker albums (120 stickers): Pioneer Collection, Ocean Wonders, Cosmic Explorers (same catalog and indices as Mainnet), Mythical Realms and Dino Discovery. It also supports duplicate conversion, a 500-gameplay-XP pack meter (up to three per UTC day), and four daily goals with one extra bonus pack per UTC day. Each next album unlocks after all preceding albums are complete; first selection grants one starter pack. Existing collection indices and inventory for Albums 1–2 are unchanged; Album 3 retains the Mainnet catalog, and Albums 4–5 append new IDs. Each album completion grants its badge, 250 XP and three packs once. Conversions retain at least one owned copy and cost 4/8/16/24 spare copies by rarity. Packs and run rewards are bound to their album. Existing 4/4 players receive the bonus on their next valid run that day.

Existing `sticker:player:*`, leaderboard and purchase records remain in place. The Testnet challenge namespace, SDK sandbox mode, product, price, credentials and controlled A2U endpoint are preserved. Previous payments without album metadata belong to Album 1. Inventory updates reject stale lock owners; opening and conversion receipts prevent duplicate delivery. No live payment or data reset is performed by tests.

Run `npm test` for UI, API, admin and the existing controlled-A2U mocks. Set `REDIS_TEST_SERVER` to a local redis-server executable for isolated Lua integration tests. Run `npm run check:build` for static syntax checks. Refresh the Testnet app in Pi Browser and verify all five albums, the bonus and mobile rankings manually.

## Dependency security checks

The Testnet candidate retains `pi-backend@0.1.3` and `stellar-sdk@10.4.1` (including the existing signing engine). Scoped overrides pin Axios 1.22.0 (Pi backend) / 0.36.0 (Stellar), follow-redirects 1.16.2, and TOML 5.0.1. Verify with `npm ci`, `npm audit --omit=dev`, and `npm test` under Node 22. The SDK transport regression uses synthetic keys and a loopback-only fake Pi/Horizon server: it checks request headers, 503 handling, amount and network, signed XDR/hash against the prior dependency set, duplicate submission rejection, completion and TOML parsing. No external Pi payment, funded wallet, live login or production dependency upgrade is exercised. The legacy Stellar packages still have upstream deprecation notices; migration is a separate task, not part of this candidate.
