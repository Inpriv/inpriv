# Inpriv Cloud design

How [cloud.inpriv.xyz](https://cloud.inpriv.xyz) looks and moves. Cloud uses the shared Inpriv core, so colours, type, glass, icons and the backdrop are in the main [DESIGN.md](../DESIGN.md). This file covers what Cloud adds: a sign-in that is worth watching, a queue, a clock and a terminal that takes over the screen.

Cloud's code isn't in this repository.

---

## 1. Ideas behind it

1. **One thing at a time.** The page shows a single card: sign in, pick a machine, wait, or see that it's over. A session replaces everything else.
2. **Screens turn into each other.** The terminal opens out of the button you pressed and closes back into the card. Nothing is simply swapped.
3. **Time is always visible.** The clock is the first thing in the bar, in the largest figures.
4. **Say it with words, then colour.** Every state is written out. Colour and motion only back it up.
5. **The terminal comes first.** During a session nothing moves unless it has changed, because every frame spent on decoration is a frame typing doesn't get.

---

## 2. Screens

| Screen | What's in it |
|---|---|
| Signed out | One sentence, **Sign in with Inpriv ID**, a link to create an account |
| Machines | Both machines with their state, **Start a session** or **Join the queue** |
| Queue | Your number on reels, the line of people, the expected wait, **Leave the queue** |
| Session | The bar and the terminal, nothing else |
| Ended | A tick, why it ended, **Start another session** |
| Offline | "You're offline", **Try again**; it carries on by itself when the connection is back |

- The headline is "Fast Linux VMs." with "By Inpriv Labs" in `--text-3`.
- The card is 540px wide at most, radius 32px (28px on phones), padding 24px (18px).
- Below it are glass rows that open: what you get, internet and limits, what we keep. **Install the app** is the last row, and shows only where the browser can install.
- In a session the shell grows to 1120px. Up to 600px wide, or 520px high, the terminal is the whole screen.

---

## 3. Components

### Sign-in button
The primary button splits into **four drops**, one for each step of signing in.
- The button melts into four 21px drops that bob while they wait. The next one to fill is orange.
- Each finished step fills a drop to 32px with a small splash.
- When all four are full they run together into one drop, which stretches back into the button with a tick and your name.
- If it fails they turn `--danger`, shake once and become the button again.
- The drops merge through an SVG "goo" filter. The line under the button folds away meanwhile, so the card never has a hole in it.

### Machine rows
A list in `--fill` with a hairline, radius 20px, rows at least 54px tall. The name is on the left and the state on the right, always on one line. Phones get shorter words ("Free in 4:12" for "In use, free in 4:12").

| Dot | Meaning |
|---|---|
| `--text` | Free |
| `--danger` | In use |
| `#f7a01d` | Being erased and restarted |

Dots are 10px and never move.

### Queue
- **Reels:** one cell per digit (92px tall, 80px and 70px on smaller phones), 640-weight rounded figures. They spin to your number and roll on as the line moves.
- **The line:** people ahead are dots in `--text`, you are a larger orange one, people behind are dimmer. A slow wave runs through them. When someone leaves, their dot shrinks away and the others close up.

### Session bar
Three separate pieces of glass: the **clock**, **copy and paste** (touch screens), and **End**. They are 40px tall, 44px on phones. On computers they sit on the terminal's glass card, so there they are plain fills: glass never stacks on glass. On phones faint digits run behind the bar, to give the glass something to bend.

### Clock
- A 20px ring that empties as time runs out, then the time in 640 17px rounded tabular figures. Digits that change turn over.
- **+5** sits inside the clock while more time is available: once per session, and only if nobody is waiting. It turns orange in the last minute.
- **Time added:** a thin light in `--text` starts in the middle of the clock's top and bottom edges, spreads left and right together, and fades. 1.6s in all.
- Under 30 seconds the clock is orange and beats once a second. In the last ten it beats harder.

### End
Ending a session can't be undone, so it takes two taps.
- The button widens into **Tap again** in `--danger`. The old word leaves upwards, the new one comes from below.
- A red fill drains out of it over 3 seconds. When it's empty the button goes back to **End**.
- After the second tap it stays as it is until the terminal closes, so it never jumps back halfway.

### Terminal
- The page's own colours, `--font-mono`, an orange cursor, radius 20px on computers and none on phones.
- Phones get keys their keyboard lacks (Esc, Ctrl, Tab, arrows, `|`, `/`, `-`, `~`): two rows of seven, 42px tall, radius 14px. A key shrinks to .86 when pressed and springs back. Arrows repeat when held.
- The keyboard never opens by itself. It waits for a tap on the terminal.
- A finger scrolls, with momentum. Copying opens the text on a sheet, where it can be selected.

### Messages
The shared toast. In a session on a phone it drops in under the bar, clear of the prompt, the keys and your thumb.

---

## 4. Motion

Same easings as the rest of Inpriv, plus a slow one for things that fold: `cubic-bezier(.45, 0, .15, 1)`.

| Moment | What happens |
|---|---|
| Page opens | The headline arrives word by word, then the cards rise |
| Signed in | Your name spins into place letter by letter, like the reels. Each letter gets its real width, so nothing moves when it lands |
| Card changes | The old content lifts off, the card takes its new height, the new content follows line by line |
| Session starts | The terminal opens out of the pressed button, the bar drops in, the keys come up one after another |
| Session ends | The screen goes out like an old monitor: down to a bright line, then a dot that lands in the card as the round tick |

- **Never fade a parent of glass.** The lens has no backdrop to bend until the parent is solid. Fade each piece of glass itself.
- Anything that leaves is a lifeless copy. The real page has already changed underneath, so a slow animation can't block a tap.
- With reduced motion everything changes at once and every screen still works.

---

## 5. Weak devices

The tiers are the shared ones (full, simple, lite, still). Cloud adds two things:
- At **simple**, the terminal's card on computers goes without its lens. Every typed letter would have it worked out again: that took 735% of a core without a graphics chip, and takes 209% now.
- The frame rate is checked again during a session. Two slow readings a few seconds apart are needed before anything is turned down, so one busy moment doesn't count.

The terminal is the biggest part of the page and loads only after signing in.

---

## 6. Installed app

- Standalone window, `#0c0c0b` behind it, the light logo on a dark tile. The maskable icon keeps the logo inside the safe circle.
- Opening the app again returns to the running session instead of reloading it.
- Offline it opens to the **You're offline** card. Only the page itself is kept on the device.

---

## 7. Words

- Short and literal: "Free", "Being erased", "Tap again", "Five more minutes".
- Say what happened and what it means: "Your machine and everything on it has been deleted."
- Be plain about the limits. The session isn't end-to-end encrypted, and the page says so.
