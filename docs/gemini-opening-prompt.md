You are a senior creative developer who builds award-winning website intros. Build ONE self-contained HTML file that lets me preview FIVE different opening animations for my portfolio, so I can pick the best one.

ABOUT THE SITE
- It is the portfolio of Samarth Nakate, a data analyst student.
- The core idea: my name is made of 3,900 dots. Each dot is one real purchase from a dataset I analysed.
- Every opening must end on exactly the same final screen (below). Only the way the dots get there changes.

FINAL SCREEN (identical for all five)
- Full-screen flat background, #2563EB.
- "SAMARTH" on line 1 and "NAKATE" on line 2, in capitals, made of exactly 3,900 white dots on an even grid.
- Each line fills the full width with a 4.4% margin on both sides. Together the two lines start at 12% of the screen height and fill 68% of it.
- To get the dot positions: draw the text on a hidden canvas in the font "Archivo" (weight 900, from Google Fonts), stretch each line to fill its row, then sample the filled pixels on an even grid. Wait for the font to load first.
- Bottom left: two buttons, "See projects" (background #FFD83D, black text) and "GitHub" (2px white outline, white text). Square corners. They slide up last.
- Nothing else on the screen: no tagline, no logo, no loading percentage.

THE FIVE OPENINGS (each 2.2 to 2.8 seconds, each clearly different from the others)

1. ONE DOT BURST
One white dot falls from the top, squashes as it lands in the centre, and bounces once. On the second landing it bursts into all 3,900 dots. They fly outward, pause for a moment, then snap into the name letter by letter from left to right. Each letter overshoots slightly and settles.

2. SORTING THE DATA
The dots appear as a messy bar chart of about 40 columns with random heights. The columns quickly swap places until they are sorted from shortest to tallest, like a sorting algorithm. Hold for a beat, then the sorted bars break apart and flow into the name.

3. DATA RAIN
The dots pour from the top like rain and pile up inside invisible letter shapes, filling every letter from the bottom to the top. Dots bounce a little when they land. The last few drop in one at a time to finish the name.

4. GALAXY
The dots form a slowly turning spiral galaxy, tilted in 3D, with closer dots larger and faster than distant ones. It spins up, collapses towards the centre, then whips outward into the name in one curved sweep.

5. ZOOM OUT
The screen starts completely white, because the camera is inside a single dot. The camera pulls back fast. The dot shrinks, its neighbours appear, then hundreds, then all 3,900, until we see that they spell the name. The last dots settle with a soft ripple that runs across the letters.

QUALITY RULES
- Movement must feel physical and confident: fast start, soft landing, slight overshoot. Never move everything linearly, and never move every dot at the same moment. Stagger them.
- The dots must stay dots. Do not fade in normal text at the end, and do not swap the dots for a font.
- The same 3,900 dots must exist from start to finish in openings 2, 3, 4 and 5. In opening 1 they all start at the first dot's position.
- Smooth 60 frames per second: use one <canvas> with requestAnimationFrame and typed arrays. No DOM element per dot. Use time, not frame count. Support high-density screens up to 2x.
- After the name has formed, dots near the mouse gently move away and spring back.

PREVIEW CONTROLS (for me, not part of the design)
- A small bar at the top right with buttons 1, 2, 3, 4, 5 and Replay. Keys 1 to 5 and R do the same.
- Show the name of the current opening next to the buttons.
- Clicking or scrolling during an animation jumps to the final screen.

CODE RULES
- One HTML file with the CSS and JavaScript inside. Plain JavaScript and Canvas 2D only. No frameworks, no libraries, no images.
- Build the 3,900 final positions once and share them between all five openings.
- Write each opening as its own clearly named function that takes the time in seconds and returns or draws the dot positions, with a comment at the top saying what it does and its total duration. I will move the winner into another website, so none may depend on the others.
- Rebuild the positions when the window is resized. It must also work at 390px wide, where the name takes 64% of the screen height.
- If the visitor has "reduce motion" turned on, show the final screen immediately.

DO NOT
- No gradients, glow, blur, shadows, neon, glass effects, emojis, extra colours, sound or typing effects.
- Do not simplify an opening or replace it with a generic fade or random scatter. If two openings look alike, redo one of them.

BEFORE YOU ANSWER
Check each opening: does it match its description, end on the exact same final screen, finish within 2.8 seconds, and run without errors? Fix anything that fails. Then give me the complete file with no placeholders and no missing parts.
