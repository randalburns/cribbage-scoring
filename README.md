# Cribbage

A cribbage board for your phone: a three-lane board that runs out and back twice, with metal pegs, and a set of games to play for. Built for an iPhone home screen, and works without a connection.

**Play it:** https://randalburns.github.io/cribbage-scoring/

<img src="public/icon-512.png" alt="Cribbage app icon" width="160">

## Using it

1. Open the link in Safari on your iPhone, tap Share, then **Add to Home Screen**.
2. Tap **New Set**, enter two or three players and pick a lane for each if you don't want the defaults. Red is the lane along the top and bottom edges and has black pegs, blue is the middle lane with silver, and green has gold. Two players get red and green, either side of blue; a third gets blue.
3. The board is played with the phone on its side, like a board lying on the table. It looks the same whether or not the screen turns, so the rotation lock doesn't matter.
4. To score, tap **Peg** on a player's edge, then the points. **Go** and **2** peg one or two points in a single tap. The back peg jumps over the front one, as on a real board.
5. **Undo** takes back the last score. **Menu** has **Scores**, which lists the whole game (tap any score to correct or delete it), and **Exit**.
6. In a two-player set each player scores for themselves: the far edge, its number pad and its menu are turned round to read the right way up from across the table. If one person is scoring for both, **Menu → One scorer** turns both edges the same way. Three players always have one scorer.

Sets are saved on the device after every score. Removing the app from the home screen, or clearing Safari's website data, deletes them.

## Rules it applies

- The track runs out and back twice with no hole used twice, and the last point goes in the ringed finish hole. Each turn carries three holes, and the middle one is marked: **30**, **60** and **S** for the skunk line at 90.
- The first player to reach 121 wins the game. It ends immediately, and extra points are not counted.
- The pad offers every score a cribbage hand can make, so 0, 19, 25, 26 and 27 are missing.
- A set works like tennis: 6 games wins it with a lead of two, and a 7th game wins it outright. Games won are counted beside each player's score.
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
