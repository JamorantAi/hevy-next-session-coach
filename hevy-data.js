// Map Hevy API workouts -> Next Session Coach HISTORY entries.
// Hevy workout shape (api.hevyapp.com/v1/workouts): {id,title,start_time,end_time,
// exercises:[{title, sets:[{type,weight_kg,reps,rpe}]}]}
function mapWorkouts(workouts, now = Date.now()) {
  const byExercise = new Map();
  for (const w of workouts || []) {
    const parsed = new Date(w.start_time || w.created_at || now).getTime();
    const start = Number.isFinite(parsed) ? parsed : now; // bad date -> treat as today, don't poison daysAgo with NaN
    const daysAgo = Math.max(0, Math.round((now - start) / 86400000));
    for (const ex of w.exercises || []) {
      if (!ex.title) continue;
      const sets = (ex.sets || []).filter(s => Number.isFinite(s.weight_kg) && s.weight_kg > 0 && Number.isFinite(s.reps) && s.reps > 0);
      if (!sets.length) continue;
      const top = sets.reduce((a, s) => (s.weight_kg > a.weight_kg ? s : a), sets[0]);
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
        rpeCoverage: Math.round(sets.filter(s => Number.isFinite(s.rpe)).length / sets.length * 1000) / 10, // % of sets with logged RPE (coach confidence)
        avgRpe: (() => { const r = sets.filter(s => Number.isFinite(s.rpe)); return r.length ? Math.round(r.reduce((a, s) => a + s.rpe, 0) / r.length * 10) / 10 : 8; })(), // mean logged RPE, default 8 when none logged
      });
    }
  }
  return [...byExercise.values()].sort((a, b) => a.daysAgo - b.daysAgo);
}
if (typeof module !== "undefined") module.exports = { mapWorkouts };
