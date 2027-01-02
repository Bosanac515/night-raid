# Off the Books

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
3. Open https://offthebooks.bosatek.com (the old https://raid.bosatek.com still works)

### Google sign-in (optional, replaces typing a word)

1. Google Cloud console → **Google Auth Platform** → Branding (name it Off the Books), then Clients →
   Create client → **Web application**. Authorized JavaScript origins: `https://offthebooks.bosatek.com`.
   No redirect address is needed. Then Audience → **Publish app**.
2. Back in the Worker, add three secrets:
   - `GOOGLE_ID`: the client ID Google gives you (ends in `.apps.googleusercontent.com`).
   - `HOST_EMAILS`: your own Gmail address. Can host and lift bans.
   - `FRIEND_EMAILS`: friends' Gmail addresses, separated by commas. Can join.
   Taking an address off a list signs that person out.

Signed-in players also get their progress saved, so it follows them to any computer. The words keep working.

Never put a word or anyone's email in this repo. Every push to `main` updates the game.

## Who can do what

Anyone can open the page and play alone or with AI. That is plain files and never runs the server.
Online play is hidden until a key is entered under **Settings**. Three wrong keys from one
connection bans it. To lift a ban, open Settings with your key and press **Unban**.

Banned yourself and not signed in anywhere? Add a secret called `UNBAN` with any new value,
then enter your key again. Every ban is lifted once each time you change that value.

## Change the game

Edit the files in `src/`, run `python3 build.py`, then commit `public/index.html` with them.

## Play

- **Story** tab: twenty-five raids in order, 1942 to 2026, a prologue and a few surprises, on a spinning globe. Finishing one opens the next.
  Friends join the host's chosen mission.
- Versus matches can be Quick, Normal, Long or Marathon.
- **M** turns on proximity chat: friends near you hear you, and so do guards.
- Hold **N** for the walkie-talkie: friends hear you anywhere, and guards near them hear it too.

## Staying inside the free allowance
- In online games, browsers send the game straight to each other. The server only introduces them, and carries the game only for someone whose direct link fails.
- The server counts what it uses each day and switches online play off at 98% of the free plan's allowance, until midnight UTC. Settings shows what is left.
- The count covers this game only. Other projects on the same Cloudflare account share the same allowance.
