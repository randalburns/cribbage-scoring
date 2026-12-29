# Cribbage

A cribbage board for your phone: three-lane board, metal pegs, and a set of games to play for. Built for an iPhone home screen, and works without a connection.

**Play it:** https://randalburns.github.io/cribbage-scoring/

<img src="public/icon-512.png" alt="Cribbage app icon" width="160">

## Using it

1. Open the link in Safari on your iPhone, tap Share, then **Add to Home Screen**.
2. Tap **New Set**, enter two or three players and pick a lane for each if you don't want the defaults. Two players get red with black pegs and blue with gold; three get red with black, green with gold and blue with silver.
3. To score, tap a player, then tap the points. The **Go** and **2** buttons under each player peg one or two points in a single tap. The back peg jumps over the front one, as on a real board.
4. **Undo** takes back the last score. **Scores** lists the whole game; tap any score to correct or delete it.
5. For two scorers, turn the phone on its side and lay it on the table between you. In a two-player set the board turns sideways, each long edge gets that player's **Go**, **2**, **Peg** and **Undo** buttons, and the far edge reads the right way up from across the table. Turn the phone upright again for one scorer. The screen has to be free to turn, so switch off the rotation lock in Control Centre first.

Sets are saved on the device after every score. Removing the app from the home screen, or clearing Safari's website data, deletes them.

## Rules it applies

- The first player to reach 121 wins the game. It ends immediately, and extra points are not counted.
- The pad offers every score a cribbage hand can make, so 0, 19, 25, 26 and 27 are missing.
- A set works like tennis: 6 games wins it with a lead of two, and a 7th game wins it outright. The third peg counts games won.
- A loser on 90 or fewer is skunked, and on 60 or fewer is double skunked. With three players, both losers must be behind the line.
- A skunk counts as two games. A double skunk wins the set on the spot, whatever the score.

## Development

```sh
npm install
npm run dev      # local dev server
npm run lint
npm test         # rules and board layout
npm run build    # production build in dist/
```

React with Vite, no backend. The deploy workflow uses Node 22.

| File | What it holds |
|---|---|
| [src/scoring.js](src/scoring.js) | All the rules, including the set length and skunk lines |
| [src/boardLayout.js](src/boardLayout.js) | Where every hole and lane is drawn |
| [src/storage.js](src/storage.js) | Saving and loading sets in `localStorage` |
| [src/update.js](src/update.js) | Offline support and updating to a new version |
| [src/components/](src/components/) | Screens, board and sheets |

A game is stored only as its list of scores. Totals, peg positions and winners are worked out from that list each time.

Every push to `main` is linted, tested, built and published to GitHub Pages.
