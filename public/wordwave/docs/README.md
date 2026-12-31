# Wordwave

Wordwave is a multiplayer word and picture game for 2–12 players. Red and Blue race to find their cards on a shared 5 × 5 board. A human or AI captain gives a one-word clue and a number. Each correct pick keeps the turn alive. Picking the black card loses the game immediately.

[Play Wordwave](https://wordwave-arcade.shorteagle64.chatgpt.site) · [Open the architecture diagram](architecture.svg)

## Architecture

![Browsers exchange moves and filtered views with a Cloudflare Worker. The Worker runs the game and AI and stores each room in D1.](architecture.svg)

A browser posts a move or a sync request to `/api/game`. The Worker checks the caller’s seat, loads the room and applies the move against the current turn. It saves changes only if the room revision still matches. If two players guess at the same time, the Worker rechecks the second request against the new turn and guess number. It then returns a view for that player.

The browser refreshes an active online room about every 1.1 seconds between requests. It also syncs near a deadline and when the tab becomes visible again. The Worker resolves a timeout on the next valid request. If every player disconnects, the room does not play through a succession of empty turns.

## Technical stack

| Layer | What Wordwave uses |
| --- | --- |
| Local development | Node.js 24 and npm. The package declares Node 22.13 or newer. Use Node 24 for the test runner and built-in SQLite. |
| Browser | React 19, TypeScript, CSS, Lucide icons and local fonts. The browser stores the room seat and preferences in local storage. |
| Build and runtime | Vite 8 and Vinext build a Next.js App Router application for a Cloudflare Worker. |
| Game server | TypeScript rules and a JSON endpoint. Short polling keeps clients in sync without a separate socket server. |
| Storage | Cloudflare D1, bound as `DB`. Drizzle defines the schema and SQL migrations. The route uses prepared D1 statements. |
| AI captain | Local word associations, 100-dimensional word vectors, Roman Hindi mappings and picture tags. No external AI service, model key or GPU is required. |
| Assets | The deployment serves 144 WebP scenes, fonts and icons. No separate asset bucket is required. |

## Run locally

Use a checkout of the project with Node.js 24 and npm. Run the commands from the project root. The first build generates the Wrangler configuration for the local D1 binding.

```sh
npm run install:ci
npm run build
```

On a new local database, apply the room migration once. Use the same persistence directory for the migration and the local server. Skip this step when the rooms table already exists.

```sh
node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/0000_wild_exodus.sql
```

Start development mode and open the URL printed in the terminal.

```sh
npm run dev
```

For a local check of the built Worker, stop development mode and run `npm start`. Test two seats with separate browser profiles or devices. Tabs in the same profile share the seat for a given room.

## How a game works

- **Create a room.** Choose AI Captain for 2–12 players or Human Captains for 4–12. Mix English, hyphenated English Duet and Roman Hindi. Choose text or pictures and set the difficulty.
- **Deal the board.** The server draws the starting color. It gets nine cards, the other side gets eight, and the remaining cards are seven neutral and one black. After two consecutive starts by the same color, the other starts the next board in that room.
- **Give a clue.** Each clue is unique within the game. A human captain can choose any count up to the number of cards left on that side. The AI looks for the largest useful connection and checks the risk of pointing to a rival or the black card.
- **Guess one card at a time.** A neutral pick ends the turn. A rival’s card scores for that side and ends the turn. After the stated count of correct guesses, the team can make one bonus guess or stop.
- **Play again.** The host can start a new game in the same room. It keeps players, sides and settings. The board, clue history and all chat channels reset. Human captains rotate.

### Separate countdowns

The host can choose Off, 30, 60, 90, 120 or 180 seconds. New online rooms default to 90 seconds per phase. A human captain gets one full countdown. Sending a valid clue starts a fresh countdown shared by all guessers, including the bonus pick. A correct pick, chat message or reconnect never adds time. Expiry during either phase ends the turn.

An AI captain supplies the clue immediately, so the human team gets the full guessing interval. In pass-and-play, the clock waits until the next player accepts the device. The server owns the deadline and the browser displays the remaining time.

### AI decisions near the finish

When either team has three cards left or fewer, the captain looks for connections across the original groups. It also tries this search when the best ordinary clue covers just one card. The search considers direct matches, secondary picture details, word similarity and what the team has already been told.

If the rival has one card left, the AI gives its team a chance to finish now. When a single clue cannot connect every remaining card, the board distinguishes the **win target** from the **linked count**. For example, “4 to win” and “2 linked” mean the clue points to two cards and four correct picks will win. Revisit opens the clue list without highlighting a previous clue. The team may still pass. Wrong guesses and the black card have their usual consequences.

The captain can see the answer key. In practice, the computer guesser ranks public cards using clues and past picks. It has no access to the hidden answer key. The associations are estimates, so players may interpret a clue differently.

### Chat and visibility

| Channel | Who can read and send |
| --- | --- |
| General | Everyone in the online room. |
| Captains | The current Red and Blue human captains. A new pair starts fresh. |
| Team | Two or more guessers on one side. A two-person AI-led team qualifies. Human captains are excluded. |

The server checks membership on both reads and writes. Each channel retains up to 60 messages of up to 280 characters each. New members cannot read earlier private messages. General chat, the game log and the names on revealed cards are visible to the room. During play, only human captains see the card key.

## Development map

| Path | Responsibility |
| --- | --- |
| `app/page.tsx` and `app/room-tools.tsx` | Room setup, board, chat, countdowns, roster and rematches |
| `app/api/game/route.ts` | HTTP actions, room lifetime, conditional writes and retries |
| `game/engine.ts` | Turn transitions, scoring, timers, private messages and player views |
| `game/race.ts` | Shuffling, group sizes, starting-side allocation and hazards |
| `game/associations.ts`, `game/bridges.ts`, `game/finish.ts` and `game/bot.ts` | Clue connections, endgame scoring and guess ranking |
| `game/pictures.ts`, `game/scenes.ts` and `public/scenes/` | Picture captions, alternate readings and artwork |
| `db/schema.ts` and `drizzle/` | Room schema and migrations |
| `tests/rooms.test.mjs` | Engine and route tests using an in-memory SQLite database |

## Validate and deploy

```sh
node --test tests/rooms.test.mjs
npm exec -- tsc --noEmit
npm run build
```

Deploy the built Worker and its static assets together with the D1 binding named `DB`. Apply pending migrations in order. The current hosting configuration declares the binding in `.openai/hosting.json`. A static-only deployment cannot run multiplayer rooms.

Each row in `rooms` has a code, revision, last update time and JSON state. Rooms expire after 24 hours without a persisted update. Creating a new room removes a batch of expired rows. Private messages and the answer key are stored in room state, so restrict database access and keep raw state out of logs.

The bundled embeddings are derived from wink-embeddings-sg-100d. See `game/wink-acknowledgement.md` and `game/wink-license.txt`. Font licenses are in `public/fonts/`.
