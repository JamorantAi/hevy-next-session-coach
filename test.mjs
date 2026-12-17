import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const { mapWorkouts } = require("./hevy-data.js");
const now = Date.parse("2026-12-16T00:00:00Z");
const out = mapWorkouts([
  { start_time: "2026-12-10T00:00:00Z", exercises: [{ title: "Squat", sets: [{ weight_kg: 60, reps: 5 }] }] },
  { start_time: "2026-12-15T00:00:00Z", exercises: [
    { title: "Squat", sets: [{ weight_kg: 65, reps: 5, rpe: 8 }, { weight_kg: 60, reps: 8 }] },
    { title: "Bench Press", sets: [{ weight_kg: 40, reps: 10 }] },
    { title: "Empty", sets: [{ weight_kg: 0, reps: 0 }] },
  ]},
], now);
console.assert(out.length === 2, "empty exercise dropped, 2 kept");
console.assert(out[0].name === "Squat" && out[0].kg === 65 && out[0].daysAgo === 1, "most recent Squat kept");
console.assert(out[0].vol === 65 * 5 + 60 * 8, "volume summed");
console.assert(out[1].rpe === 8, "missing RPE defaults to 8");
console.assert(out[0].est1rm === 75.8, "Epley est1rm 65x5 = 75.8");
console.assert(out[0].totalReps === 13, "total reps summed 5+8");
console.assert(out[0].avgKg === 61.9, "rep-weighted avg load 805/13=61.9");
console.assert(out[0].bestSetVol === 480, "best single-set volume 60x8=480 > 65x5=325");
console.assert(out[0].topSetShare === 59.6, "best set share 480/805=59.6%");
console.assert(out[0].avgRepsPerSet === 6.5, "avg reps per set 13/2=6.5");
console.assert(out[0].kgRange === 5, "load spread 65-60=5kg");
console.assert(out[0].repsRange === 3, "rep spread 8-5=3");
console.assert(out[0].volPerSet === 402.5, "avg volume per set 805/2=402.5");
console.assert(out[0].intensityPct === 85.7, "top-set intensity 65/75.83=85.7% of est1rm");
console.assert(out[0].rpeCoverage === 50 && out[1].rpeCoverage === 0, "RPE coverage 1/2 sets=50%, none logged=0%");
console.assert(out[0].avgRpe === 8 && out[1].avgRpe === 8, "avg logged RPE 8, fallback 8 when none logged");
console.assert(out[0].warmupKg === 32.5 && out[1].warmupKg === 20, "warm-up load 50% of top set rounded to 2.5kg: 65->32.5, 40->20");
console.assert(out[0].backoffKg === 55 && out[1].backoffKg === 35, "back-off load 85% of top set rounded to 2.5kg: 65->55, 40->35");
console.assert(out[0].rampKg === 50 && out[1].rampKg === 30, "warm-up ramp 75% of top set rounded to 2.5kg: 65->50, 40->30");
console.assert(out[0].nextKg === 67.5 && out[1].nextKg === 42.5, "next load +2.5kg when RPE<=8/default: 65->67.5, 40->42.5");
console.assert(out[0].deloadKg === 40 && out[1].deloadKg === 25, "deload load 60% of top set rounded to 2.5kg: 65->40, 40->25");
console.assert(out[0].heavySets === 2 && out[1].heavySets === 1, "heavy sets >=90% of top load: Squat 65+60 both >=58.5, Bench 1");
console.assert(out[0].maxRpe === 8 && out[1].maxRpe === 8, "peak logged RPE 8, fallback 8 when none logged");
console.assert(out[0].topReps === 5 && out[1].topReps === 10, "reps at top load: Squat 5@65, Bench 10@40");
console.assert(out[0].minKg === 60 && out[1].minKg === 40, "lightest working load: Squat 60, Bench 40");
console.assert(out[0].nextTopVol === 337.5 && out[1].nextTopVol === 425, "next top-set volume target: 67.5x5=337.5, 42.5x10=425");
console.assert(out[0].nextEst1rm === 78.8 && out[1].nextEst1rm === 56.7, "projected next est1rm: 67.5x5=78.8, 42.5x10=56.7");
console.assert(out[0].nextEst1rmGain === 3 && out[1].nextEst1rmGain === 3.4, "projected est1rm gain: Squat 78.8-75.8=3, Bench 56.7-53.3=3.4");
console.assert(out[0].nextEst1rmGainPct === 4 && out[1].nextEst1rmGainPct === 6.4, "projected est1rm gain %: Squat 3/75.8=4%, Bench 3.4/53.3=6.4%");
console.assert(out[0].nextLoadGainPct === 3.8 && out[1].nextLoadGainPct === 6.3, "next load gain %: Squat 2.5/65=3.8%, Bench 2.5/40=6.3%");
console.assert(out[0].nextRepGoal === 6 && out[1].nextRepGoal === 11, "next rep goal +1 when RPE<=8/default: Squat 5->6, Bench 10->11");
console.assert(out[0].nextGoalVol === 405 && out[1].nextGoalVol === 467.5, "next goal top-set volume: 67.5x6=405, 42.5x11=467.5");
console.assert(out[0].nextGoalVolGainPct === 24.6 && out[1].nextGoalVolGainPct === 16.9, "goal vol gain %: Squat 80/325=24.6%, Bench 67.5/400=16.9%");
console.assert(out[0].nextGoalEst1rm === 81 && out[1].nextGoalEst1rm === 58.1, "goal-set projected est1rm: 67.5x6=81, 42.5x11=58.1");
console.assert(out[0].nextGoalEst1rmGain === 5.2 && out[1].nextGoalEst1rmGain === 4.8, "goal-set est1rm gain: Squat 81-75.8=5.2, Bench 58.1-53.3=4.8");
console.assert(out[0].nextGoalEst1rmGainPct === 6.9 && out[1].nextGoalEst1rmGainPct === 9, "goal-set est1rm gain %: Squat 5.2/75.8=6.9%, Bench 4.8/53.3=9%");
console.assert(out[0].nextWarmupKg === 35 && out[1].nextWarmupKg === 22.5, "next warm-up 50% of nextKg rounded to 2.5kg: 67.5->35, 42.5->22.5");
console.assert(out[0].nextRampKg === 50 && out[1].nextRampKg === 32.5, "next ramp 75% of nextKg rounded to 2.5kg: 67.5->50, 42.5->32.5");
console.assert(out[0].nextBackoffKg === 57.5 && out[1].nextBackoffKg === 35, "next back-off 85% of nextKg rounded to 2.5kg: 67.5->57.5, 42.5->35");
console.assert(out[0].nextDeloadKg === 40 && out[1].nextDeloadKg === 25, "next deload 60% of nextKg rounded to 2.5kg: 67.5->40, 42.5->25");
console.assert(out[0].nextGoalIntensityPct === 83.3 && out[1].nextGoalIntensityPct === 73.2, "goal-set intensity: Squat 67.5/81=83.3%, Bench 42.5/58.08=73.2%");
console.assert(out[0].nextTopVolGain === 12.5 && out[1].nextTopVolGain === 25, "next top vol gain same reps: Squat 337.5-325=12.5, Bench 425-400=25");
console.assert(out[0].nextGoalVolGain === 80 && out[1].nextGoalVolGain === 67.5, "goal vol gain: Squat 405-325=80, Bench 467.5-400=67.5");
console.assert(mapWorkouts([], now).length === 0 && mapWorkouts(null, now).length === 0, "empty input ok");
const bad = mapWorkouts([{ start_time: "not-a-date", exercises: [
  { title: "Deadlift", sets: [{ weight_kg: NaN, reps: 5 }, { weight_kg: 100, reps: Infinity }, { weight_kg: 100, reps: 3 }] },
  { sets: [{ weight_kg: 50, reps: 5 }] },
]}], now);
console.assert(bad.length === 1 && bad[0].name === "Deadlift" && bad[0].daysAgo === 0 && bad[0].vol === 300, "bad date/sets/title guarded");
const badRpe = mapWorkouts([{ start_time: "2026-12-15T00:00:00Z", exercises: [{ title: "Row", sets: [{ weight_kg: 50, reps: 5, rpe: 99 }, { weight_kg: 45, reps: 5, rpe: "hard" }] }] }], now);
console.assert(badRpe[0].rpe === 8 && badRpe[0].rpeCoverage === 0 && badRpe[0].avgRpe === 8 && badRpe[0].maxRpe === 8, "out-of-range/non-numeric RPE ignored, defaults to 8");
console.assert(mapWorkouts("nope", now).length === 0 && mapWorkouts([null, {exercises:"x"}, {exercises:[null,{title:"Curl",sets:"x"}]}, {exercises:[{title:"Curl",sets:[null,{weight_kg:20,reps:8}]}]}], now)[0].vol === 160, "non-array/null workout data guarded");
console.log("SELFTEST OK", JSON.stringify(out));
