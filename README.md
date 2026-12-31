# Night Raid

A co-op raid game that runs in the browser, for friends.

## Put it online (Cloudflare)

1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → `night-raid`.
   Leave the build command empty. The deploy command is `npx wrangler deploy`.
2. In the new Worker: Settings → Variables and Secrets → Add → type **Secret**. Add two:
   - `HOST_WORD`: yours alone. Only someone who typed this can start an online game.
   - `SQUAD_WORD`: what your friends type. They can join your games, not start their own.
   Make them different. Without `HOST_WORD`, nobody can host.
   Leave preview builds off, and don't turn on the Worker's one-click Cloudflare Access:
   it blocks the WebSocket the game plays over.
3. Open https://raid.bosatek.com

Never put either word in this repo. Every push to `main` updates the game.

## Change the game

Edit the files in `src/`, run `python3 build.py`, then commit `public/index.html` with them.

## Play

- **Story** tab: twenty raids in order, 1942 to 2026, on a spinning globe. Finishing one opens the next.
  Friends join the host's chosen mission.
- Versus matches can be Quick, Normal, Long or Marathon.
- **M** turns on proximity chat: friends near you hear you, and so do guards.
- Hold **N** for the walkie-talkie: friends hear you anywhere, and guards near them hear it too.
