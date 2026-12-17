// Map Hevy API workouts -> Next Session Coach HISTORY entries.
// Hevy workout shape (api.hevyapp.com/v1/workouts): {id,title,start_time,end_time,
// exercises:[{title, sets:[{type,weight_kg,reps,rpe}]}]}
function mapWorkouts(workouts, now = Date.now()) {
  const byExercise = new Map();
  for (const w of Array.isArray(workouts) ? workouts : []) {
    if (!w || typeof w !== 'object') continue; // skip corrupt workout entries
    const parsed = new Date(w.start_time || w.created_at || now).getTime();
    const start = Number.isFinite(parsed) ? parsed : now; // bad date -> treat as today, don't poison daysAgo with NaN
    const daysAgo = Math.max(0, Math.round((now - start) / 86400000));
    for (const ex of Array.isArray(w.exercises) ? w.exercises : []) {
      if (!ex || !ex.title) continue;
      const sets = (Array.isArray(ex.sets) ? ex.sets : []).filter(s => s && Number.isFinite(s.weight_kg) && s.weight_kg > 0 && Number.isFinite(s.reps) && s.reps > 0);
      if (!sets.length) continue;
      const topRaw = sets.reduce((a, s) => (s.weight_kg > a.weight_kg ? s : a), sets[0]);
      const validRpe = v => Number.isFinite(v) && v >= 1 && v <= 10; // Hevy RPE is 1-10; ignore corrupt values
      const top = { ...topRaw, rpe: validRpe(topRaw.rpe) ? topRaw.rpe : 8 };
      const prev = byExercise.get(ex.title);
      if (prev && prev.daysAgo <= daysAgo) continue; // keep most recent session per exercise
      byExercise.set(ex.title, {
        name: ex.title,
        kg: top.weight_kg,
        reps: top.reps,
        sets: sets.length,
        rpe: top.rpe ?? 8, // Hevy RPE is optional; default to "just right"
        daysAgo,
        last: daysAgo === 0 ? "今天" : daysAgo + " 天前",
        vol: Math.round(sets.reduce((a, s) => a + s.weight_kg * s.reps, 0)),
        totalReps: sets.reduce((a, s) => a + s.reps, 0),
        avgKg: Math.round(sets.reduce((a, s) => a + s.weight_kg * s.reps, 0) / sets.reduce((a, s) => a + s.reps, 0) * 10) / 10, // rep-weighted average load
        est1rm: Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10, // Epley estimate from top set
        bestSetVol: Math.max(...sets.map(s => s.weight_kg * s.reps)), // largest single-set volume (kg x reps)
        avgRepsPerSet: Math.round(sets.reduce((a, s) => a + s.reps, 0) / sets.length * 10) / 10, // average reps per set
        kgRange: Math.round((Math.max(...sets.map(s => s.weight_kg)) - Math.min(...sets.map(s => s.weight_kg))) * 10) / 10, // load spread across sets (kg)
        topSetShare: Math.round(Math.max(...sets.map(s => s.weight_kg * s.reps)) / sets.reduce((a, s) => a + s.weight_kg * s.reps, 0) * 1000) / 10, // % of volume from best set
        repsRange: Math.max(...sets.map(s => s.reps)) - Math.min(...sets.map(s => s.reps)), // rep spread across sets
        volPerSet: Math.round(sets.reduce((a, s) => a + s.weight_kg * s.reps, 0) / sets.length * 10) / 10, // average volume per set (kg x reps)
        intensityPct: Math.round(top.weight_kg / (top.weight_kg * (1 + top.reps / 30)) * 1000) / 10, // top-set load as % of Epley est. 1RM
        rpeCoverage: Math.round(sets.filter(s => validRpe(s.rpe)).length / sets.length * 1000) / 10, // % of sets with logged RPE (coach confidence)
        avgRpe: (() => { const r = sets.filter(s => validRpe(s.rpe)); return r.length ? Math.round(r.reduce((a, s) => a + s.rpe, 0) / r.length * 10) / 10 : 8; })(), // mean logged RPE, default 8 when none logged
        warmupKg: Math.round(top.weight_kg * 0.5 / 2.5) * 2.5, // suggested warm-up load: 50% of top set, rounded to nearest 2.5kg plate step
        rampKg: Math.round(top.weight_kg * 0.75 / 2.5) * 2.5, // second warm-up ramp step: 75% of top set, rounded to nearest 2.5kg plate step
        backoffKg: Math.round(top.weight_kg * 0.85 / 2.5) * 2.5, // suggested back-off load: 85% of top set, rounded to nearest 2.5kg plate step
        nextKg: (top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg, // progressive overload: +2.5kg next session when top set RPE <=8, else repeat
        deloadKg: Math.round(top.weight_kg * 0.6 / 2.5) * 2.5, // deload-week load: 60% of top set, rounded to nearest 2.5kg plate step
        heavySets: sets.filter(s => s.weight_kg >= top.weight_kg * 0.9).length, // sets at >=90% of top load (near-max work sets)
        maxRpe: (() => { const r = sets.filter(s => validRpe(s.rpe)); return r.length ? Math.max(...r.map(s => s.rpe)) : 8; })(), // peak logged effort; default 8 when none logged (coach caution signal)
        topReps: sets.filter(s => s.weight_kg === top.weight_kg).reduce((a, s) => a + s.reps, 0), // total reps done at top load (progression readiness)
        minKg: Math.min(...sets.map(s => s.weight_kg)), // lightest working load logged (warm-up/back-off anchor)
        nextTopVol: ((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * top.reps, // next-session top-set volume target (nextKg x top reps)
        nextEst1rm: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + top.reps / 30) * 10) / 10, // projected Epley 1RM if nextKg top set hits same reps
        nextEst1rmGain: Math.round((Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + top.reps / 30) * 10) / 10 - Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10) * 10) / 10, // projected est. 1RM gain next session (nextEst1rm - est1rm, kg)
        nextEst1rmGainPct: Math.round((Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + top.reps / 30) * 10) / 10 - Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10) / (Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10) * 1000) / 10, // projected est. 1RM gain as % of current est1rm
        nextLoadGainPct: Math.round((((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) - top.weight_kg) / top.weight_kg * 1000) / 10, // next-session load increase as % of top load (0 when repeating)
        nextRepGoal: (top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps, // next-session rep target at nextKg: +1 rep when top set RPE <=8, else repeat reps
        nextGoalVol: ((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps), // next-session goal top-set volume (nextKg x nextRepGoal)
        nextGoalVolGainPct: Math.round((((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps) - top.weight_kg * top.reps) / (top.weight_kg * top.reps) * 1000) / 10, // goal top-set volume gain vs last top set, %
        nextGoalEst1rm: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps) / 30) * 10) / 10, // projected Epley 1RM if goal set (nextKg x nextRepGoal) is hit
        nextGoalEst1rmGain: Math.round((Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps) / 30) * 10) / 10 - Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10) * 10) / 10, // projected est. 1RM gain if goal set is hit (nextGoalEst1rm - est1rm, kg)
        nextGoalEst1rmGainPct: Math.round((Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps) / 30) * 10) / 10 - Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10) / (Math.round(top.weight_kg * (1 + top.reps / 30) * 10) / 10) * 1000) / 10, // goal-set est. 1RM gain as % of current est1rm
        nextWarmupKg: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * 0.5 / 2.5) * 2.5, // next-session warm-up load: 50% of nextKg, rounded to nearest 2.5kg plate step
        nextRampKg: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * 0.75 / 2.5) * 2.5, // next-session second ramp step: 75% of nextKg, rounded to nearest 2.5kg plate step
        nextBackoffKg: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * 0.85 / 2.5) * 2.5, // next-session back-off load: 85% of nextKg, rounded to nearest 2.5kg plate step
        nextDeloadKg: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * 0.6 / 2.5) * 2.5, // deload load off nextKg: 60%, rounded to nearest 2.5kg plate step
        nextGoalIntensityPct: Math.round(((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) / (((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * (1 + ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps) / 30)) * 1000) / 10, // goal-set load as % of its projected Epley 1RM
        nextTopVolGain: Math.round((((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * top.reps - top.weight_kg * top.reps) * 10) / 10, // next top-set volume gain vs last top set at same reps, kg x reps
        nextGoalVolGain: Math.round((((top.rpe ?? 8) <= 8 ? top.weight_kg + 2.5 : top.weight_kg) * ((top.rpe ?? 8) <= 8 ? top.reps + 1 : top.reps) - top.weight_kg * top.reps) * 10) / 10, // goal top-set volume gain vs last top set, kg x reps
      });
    }
  }
  return [...byExercise.values()].sort((a, b) => a.daysAgo - b.daysAgo);
}
if (typeof module !== "undefined") module.exports = { mapWorkouts };
export { mapWorkouts };
