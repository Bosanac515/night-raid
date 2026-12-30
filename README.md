# Night Raid

A co-op raid game that runs in the browser, for friends.

## Put it online (Cloudflare)

1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → `night-raid`.
   Leave the build command empty. The deploy command is `npx wrangler deploy`.
2. In the new Worker: Settings → Variables and Secrets → Add → type **Secret**,
   name `SQUAD_WORD`, value = the word your friends type to get in.
3. Open https://raid.bosatek.com

Never put the word in this repo. Every push to `main` updates the game.

## Change the game

Edit the files in `src/`, run `python3 build.py`, then commit `public/index.html` with them.

## Play

- **M** turns on proximity chat: friends near you hear you, and so do guards.
- Hold **N** for the walkie-talkie: friends hear you anywhere, and guards near them hear it too.
