# Night Raid

A co-op raid game that runs in the browser, for friends.

## Put it online (Cloudflare)

1. Cloudflare dashboard → Workers & Pages → Create → Import a repository → `night-raid`.
   Leave the build command empty. The deploy command is `npx wrangler deploy`.
2. In the new Worker: Settings → Variables and Secrets → Add → type **Secret**. Add two:
   - `HOST_WORD`: yours alone. Lets you start online games and lift bans. Make it long.
   - `SQUAD_WORD`: what your friends type. They can join your games, not start their own.
   Make them different. Without `HOST_WORD`, nobody can host.
   Leave preview builds off, and don't turn on the Worker's one-click Cloudflare Access:
   it blocks the WebSocket the game plays over.
3. Open https://raid.bosatek.com

Never put either word in this repo. Every push to `main` updates the game.

## Who can do what

Anyone can open the page and play alone or with AI. That is plain files and never runs the server.
Online play is hidden until a key is entered under **Settings**. Three wrong keys from one
connection bans it. To lift a ban, open Settings with your key and press **Unban**.

Banned yourself and not signed in anywhere? Add a secret called `UNBAN` with any new value,
then enter your key again. Every ban is lifted once each time you change that value.

## Change the game

Edit the files in `src/`, run `python3 build.py`, then commit `public/index.html` with them.

## Play

- **Story** tab: twenty raids in order, 1942 to 2026, on a spinning globe. Finishing one opens the next.
  Friends join the host's chosen mission.
- Versus matches can be Quick, Normal, Long or Marathon.
- **M** turns on proximity chat: friends near you hear you, and so do guards.
- Hold **N** for the walkie-talkie: friends hear you anywhere, and guards near them hear it too.
