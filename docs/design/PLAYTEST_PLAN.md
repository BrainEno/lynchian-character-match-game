# Red Room — art & UI playtest plan

Code review and automated tests cannot establish whether character portraits are recognizable at real play size. Run this plan on actual target devices before calling the visual/gameplay audit validated.

## Blind character recognition

- Recruit 8–12 players: include at least 3 who have not played before and a range of familiarity with the source material.
- Use the production build at its actual CSS pixel dimensions, with default brightness and no zoom. Test phone portrait, phone landscape, and desktop.
- Randomize at least 30 portrait/name pairs per player. Include every university/faction and the smallest portrait treatments used in gameplay, collection, and share/review screens.
- For each prompt, record response, confidence (1–5), response time, viewport, and whether the art was cropped/covered by overlays.
- Report accuracy and median response time by character and screen size; flag any character below 80% accuracy or median response over 5 seconds. Do not reveal names during the blind pass.
- Re-test flagged portraits after asset/UI changes using a fresh randomized order.

## Device and layout sweep

- Devices: smallest supported phone, common mid-size phone, tablet, and desktop browser. Include one iOS Safari and one Android Chromium device.
- For each, test portrait and landscape; verify no clipped choices, scroll traps, tiny tap targets, keyboard/close controls, or obscured timers. Record viewport dimensions and screenshots.
- Check reduced-motion enabled in OS/browser settings: transitions must remain understandable without relying on motion, and repeated flashes/shakes must be absent or substantially reduced.
- Background the app during each timed mode for 30 seconds, then return. The clock must not consume time, input must not duplicate, and transient timers must be cleaned up.

## Long-session fatigue

- Have at least 5 players complete a 30-minute mixed-mode session with no forced breaks. At 10-minute intervals ask for eye strain, motion discomfort, and perceived difficulty (1–5).
- Record session exits, mistakes, response times, and mode changes. Compare reduced-motion on/off sessions where possible.
- Treat this as exploratory evidence, not a statistically powered usability study. Summarize issues and retest after changes.

## Acceptance evidence

Attach device/browser/build details, anonymized results, screenshots, and a short issue list to the release review. Do not mark this plan as completed until real participants and devices have been tested.