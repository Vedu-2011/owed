# GenHacks plan (planner draft, Nov 24, 2026)
Deadline: **Sat Dec 26, 2026, 2:00 PM PST** (live page). Our target: submit Thu Dec 24, evening.

## What the live rules change
- GenHacks scores each project inside its track first, then picks the overall top 3 from the best of each track.
  So the track matters. Robotics & IoT (needs hardware) will have far fewer entries than the AI track.
- GenHacks is ALREADY open. Anything started after Nov 1 counts. Its rules set no limit on projects per person,
  and "Create project" is still offered next to the submitted Wattch. **Ask the organizers before relying on this.**
- BUILD 4 ALL winners come out Dec 19, 11 AM — a week before the GenHacks deadline. Use the result.
- Technical execution at GenHacks literally includes "how much did the team build during the hackathon".

## The plan: same app, a lot better (PaperBot v2), Dec 13–24
Work happens on branch `next` (main is frozen for BUILD 4 ALL judging until Dec 19, 11 AM).
1. **Kids draw the maze too.** Walls, start and star are drawn by hand. Code proves the level is solvable, rates how
   hard it is, and gives it a short share code. Kids swap papers and solve each other's levels.
2. **A bigger language.** "If wall ahead", "repeat until star", and a named block (a function). A real compiler and
   a tiny virtual machine. A "show me the code" view prints the same program as Python.
3. **Live mode v2.** Smoother tracking, works on plain graph paper, the robot leaves a trail and shows the bug step
   on the paper.
4. **Class brain.** Mistake types per class (off-by-one loops, left/right swaps, missing steps) come from the fix
   search. The level designer plans the next three worksheets for that class, and code proves each one.
5. **A real robot — only if Vedhanth has hardware.** The drawn program drives a real robot from the browser
   (Web Bluetooth or Web Serial). With this, enter the **Robotics & IoT** track.
6. **PaperBench v2.** 200+ real photos, more phones and lighting, numbers on `/how` and in the README.
7. More languages for the screens; a one-page printable guide for club leaders.
8. A new 3-minute video (technical story + "built Dec 5–25" timeline), a project page with the tools list, the code
   link, and a Disclosures section (also entered in BUILD 4 ALL).

### Dates
- Dec 13–14: lessons from v1, collect more photos, set up branch `next`.
- Dec 13–18: items 1–4 (three lanes in parallel, same folder ownership as v1). Robot work starts as soon as the
  hardware is confirmed.
- Dec 19, 11 AM: BUILD 4 ALL winners. Merge `next` → `main`. Fold in any judge feedback.
- Dec 19–22: items 5–7, polish. (Cosmo Hacks opens Dec 19: attend its live workshops, start it slowly.)
- Dec 22–23: video + project page. Dec 24 evening: **submit**.
- Track: Robotics & IoT if the real robot works; otherwise AI, Agentic Systems, Cybersecurity and Dev Tools.

## More shots at GenHacks (only if the organizers say one person may enter several projects)
- **Second Look** → Healthcare & Environmental. Built Nov 8–14, so it is inside the window. Video is 2:38. It already
  won Best AI Hack at IceHacks. Needs: public code link, tools list, Disclosures.
- **Wattch** → Open. Already submitted, but its video is 3:45 and the limit is 3:00. Codex recuts it. Don't touch its
  Devpost page until Triple H winners are out (Nov 26, 3 PM PT) because the page is shared.
- If only one project per person is allowed: keep the strongest one (decide Dec 22).

## A whole different app (optional)
GenHacks is open now and the builders are free until Dec 5, so a second, GenHacks-only app could start this week and
be polished Dec 13–24. PaperBot itself cannot start early (BUILD 4 ALL rule). This is only worth doing with an idea
that is clearly great — one great app beats two okay ones. Needs its own idea hunt and Vedhanth's OK.
Also: the Cosmo Hacks app starts Dec 19. If its first week is strong and both rule sets allow it, enter it here too.

## Questions to send the GenHacks organizers ([email removed]) — Vedhanth approves before anything is sent
1. May one person submit more than one project, each in a different track, if each was started after Nov 1?
2. Is a project that is also entered in another hackathon during this window OK if the page says so?
