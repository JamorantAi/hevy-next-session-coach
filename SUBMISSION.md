# Hevy Labs Submission Draft — Next Session Coach

Deadline: 2027-01-17 15:59 Beijing time. Prize pool €11,000.
TODO markers = fill after deployment / real-data verification. Do not submit with TODOs.

## Project name
Next Session Coach

## One-liner
Turns your last Hevy workouts plus how you slept and how sore you are into
today's session plan — every set explained, plus a nudge message that gets
you to actually start.

## Problem
Most lifters don't skip training because they lack a program; they skip
because deciding today's weights after a bad night, a sore back, or a
two-week break feels like homework. Static routines ignore readiness, so
people either overreach and get hurt or undertrain and stall.

## What it does
- Connects to Hevy with OAuth (read-only: workouts, routines, exercises, profile).
- Reads your most recent session per exercise: top set, volume, RPE,
  estimated 1RM, days since trained.
- You add four quick inputs: goal, sleep, soreness, days since last session
  (and available minutes).
- Generates the next session: exercise, load, sets × reps, each with a
  plain-language reason ("RPE 9 last time and poor sleep → hold load,
  cut one set").
- Produces copy-ready reminder messages in a supportive tone for the days
  motivation is low.
- No real data yet? It runs on clearly-labelled sample data so judges can
  try the flow before connecting.

## How it works
- Static front end on GitHub Pages (single page, no build step).
- OAuth authorization code flow; the code is exchanged server-side by a
  small Cloudflare Worker so the client secret never reaches the browser.
  The Worker fetches the latest 10 workouts, maps them to per-exercise
  history (top set, volume, rep-weighted load, Epley 1RM estimate,
  RPE coverage), and returns only that summary — tokens stay server-side.
- Prescription logic is deterministic and explainable: readiness score from
  sleep/soreness/gap adjusts load and volume; every adjustment carries its
  reason string. No black-box model, no medical claims.

## Why Hevy
The coach is only as good as the log. Hevy already captures sets, reps,
weight and RPE with the least friction; Next Session Coach closes the loop
from "what I did" to "what I do next" without asking users to re-enter data.

## Links
- Live demo: https://jamorantai.github.io/hevy-next-session-coach/ (verified live 2026-12-16, HTTP 200; /callback reachable)
- Demo video: https://youtu.be/_F4RJ6mD1Jg (72s, public, verified playable 2026-12-17; feature walkthrough — ideally re-record with real connected history after Worker deployment)
- Token-exchange Worker: https://hevy-token-exchange.aihjmaixj.workers.dev/ (deployed 2026-12-17, GET verified 405 POST only; CLIENT_ID var being set, CLIENT_SECRET pending owner Rotate into Worker env, real-workout verification pending)
- Repository: https://github.com/JamorantAi/hevy-next-session-coach (public, verified 2026-12-16)

## Testing notes
- Data mapping covered by automated self-tests (most-recent session kept,
  volume/1RM/RPE math, bad dates and empty sets guarded). SELFTEST OK.
- TODO: end-to-end test with a real account after logging one real workout;
  record username, exercises loaded, and a screenshot.
- TODO: confirm OAuth app status requirements (Development 10-account limit
  vs Production) against Hevy Labs rules before submitting.

## Roadmap
- Refresh-token storage for persistent connection.
- Routine write-back (create the generated session as a Hevy routine)
  once write scopes are approved.
- Deload detection across 4-week volume trends; plate-math helper.
