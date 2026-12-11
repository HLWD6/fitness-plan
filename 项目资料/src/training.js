/* 固定训练模板。参考重量不参与实际训练记录的计算。 */
(function (root) {
  "use strict";
  const clone = value => JSON.parse(JSON.stringify(value));
  const results = Object.freeze({ done: "完成", incomplete: "未完成", paused: "暂停", deload: "减载", planned: "待练" });
  function freeze(value) { Object.values(value).forEach(x => { if (x && typeof x === "object") freeze(x); }); return Object.freeze(value); }
  const arms = name => [
    { id: "triceps", name, sets: 5, reps: "10–15" },
    { id: "curl", name: "哑铃弯举", sets: 1, reps: "12", referenceWeight: 22.5 },
    { id: "core", name: "平板支撑 / 卷腹", sets: 4, reps: "", note: "自重" },
  ];
  const backExercises = () => [{ id: "pulldown", name: "高位下拉", sets: 5, reps: "10", referenceWeight: 50 }, { id: "row", name: "器械划船", sets: 5, reps: "10", referenceWeight: 50 }];
  const squatMain = referenceWeight => ({ name: "杠铃深蹲", sets: 5, reps: "5", referenceWeight });
  const squatWarmup = { id: "split-squat", name: "保加利亚分腿蹲", sets: 2, showWeight: false };
  const squatAccessories = [
    { id: "extension", name: "腿屈伸", sets: 4, reps: "10–15" },
    { id: "leg-curl", name: "腿弯举", sets: 4, reps: "10–15" },
  ];
  const [pulldown, row] = backExercises();
  const pullupNov13 = { id: "back", title: "引体", kind: "引体日", type: "back", equalExercises: true, main: pulldown, accessories: [row] };
  const oldSquatA = { id: "squat-a", title: "深蹲 A", kind: "深蹲日", type: "legs", equipmentNote: "无装 · 不使用腰带、助力带等装备", main: squatMain(120), accessories: squatAccessories };
  const oldSquatB = { id: "squat-b", title: "深蹲 B", kind: "单腿日", type: "legs", main: { name: "保加利亚分腿蹲", sets: 4, reps: "8–10", perLeg: true, note: "自重 / 哑铃" }, accessories: [] };
  const TEMPLATES = freeze([
    { id: "bench-a", title: "卧推 A", kind: "容量日", type: "chest", main: { name: "快速卧推", sets: 5, reps: "8", referenceWeight: 120 }, accessories: [{ id: "press", name: "实力推", sets: 4, reps: "10", referenceWeight: 40 }, ...arms("直杆臂屈伸")] },
    { id: "bench-b", title: "卧推 B", kind: "控制日", type: "chest", main: { name: "停顿卧推", sets: 5, reps: "5", referenceWeight: 135 }, accessories: [{ id: "dips", name: "自重臂屈伸", sets: 4, reps: "12", note: "自重" }, ...arms("绳索臂屈伸")] },
    { id: "bench-c", title: "卧推 C", kind: "赛推日", type: "chest", main: { name: "赛推", sets: 5, reps: "3", referenceWeight: 150 }, accessories: [{ id: "pushups", name: "俯卧撑", sets: 4, reps: "25", note: "自重" }, ...arms("直杆臂屈伸")] },
    { id: "bench-d", title: "卧推 D", kind: "减载日", type: "chest", main: { name: "无腿卧推", sets: 5, reps: "8", referenceWeight: 80 }, accessories: arms("JM卧推") },
    { id: "squat-a", title: "深蹲 A", kind: "腰带＋套膝", type: "legs", equipmentNote: "使用腰带和套膝", warmup: squatWarmup, main: squatMain(130), accessories: squatAccessories },
    { id: "squat-b", title: "深蹲 B", kind: "完全无装", type: "legs", equipmentNote: "不使用腰带、套膝等装备", warmup: squatWarmup, main: squatMain(120), accessories: squatAccessories },
    { id: "deadlift", title: "硬拉", kind: "硬拉日", type: "legs", equipmentNote: "无装 · 不使用腰带、助力带等装备", main: { name: "硬拉", sets: 5, reps: "5", referenceWeight: 100 }, accessories: backExercises() },
    { id: "back", title: "引体", kind: "引体日", type: "back", main: { name: "引体向上", sets: 5, reps: "8", note: "自重" }, accessories: backExercises() },
  ]);
  const cardio = freeze({ id: "cardio", title: "有氧", kind: "爬坡", type: "cardio", main: { name: "爬坡", showWeight: false }, accessories: [] });
  function templates() { return [...TEMPLATES]; }
  function template(id) { return id === cardio.id ? cardio : TEMPLATES.find(x => x.id === id) || null; }
  function today() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; }
  function validDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value || "")) return false;
    const d = new Date(`${value}T12:00:00`);
    return !Number.isNaN(d.getTime()) && `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` === value;
  }
  function dose(exercise) {
    if (!exercise) return "";
    if (exercise.durationMinutes) return `${exercise.durationMinutes}分钟`;
    const reps = String(exercise.reps || "").replace(/\s*\/\s*腿/g, "");
    const sets = exercise.sets ? `${exercise.sets}组` : "";
    return `${sets}${reps ? `${reps}${exercise.repUnit || "次"}` : ""}${exercise.perLeg || /\/\s*腿/.test(exercise.reps || "") ? "（每腿）" : ""}`;
  }
  function prescription(exercise) {
    if (exercise?.durationMinutes) return `${exercise.durationMinutes}分钟`;
    if (exercise?.showWeight === false) return dose(exercise);
    return `${dose(exercise)}${Number.isFinite(exercise?.referenceWeight) ? `${exercise.referenceWeight}kg` : exercise?.note || "重量自定"}`;
  }
  function recordedExercises(t) { return t ? [t.main, ...(t.equalExercises ? t.accessories : [])] : []; }
  function actualWeightSummary(record) {
    if (record.snapshot?.equalExercises) return recordedExercises(record.snapshot).map((exercise, i) => `${exercise.name} ${actualWeightSummary({ setWeights: i ? record.additionalWeights?.[exercise.id] : record.setWeights, snapshot: { main: exercise } })}`).join("；");
    const weights = record.setWeights || [], main = record.snapshot?.main || template(record.templateId)?.main;
    if (main?.showWeight === false) return dose(main);
    if (weights.some(x => Number.isFinite(x))) {
      const complete = weights.every(x => Number.isFinite(x));
      const load = complete && new Set(weights).size === 1 ? weights[0] : weights.map(x => Number.isFinite(x) ? x : "—").join(" / ");
      return `${dose({ ...main, sets: weights.length })}${load}kg`;
    }
    return Number.isFinite(record.legacyWeight) ? `${record.legacyWeight}kg` : "重量未填";
  }
  function seedRecords() {
    return [["2026-11-09", "bench-a", [120, 120, 120, 120, 120]], ["2026-11-11", "squat-a", [120, 120, 120, 120, 120]], ["2026-11-12", "bench-b", [120, 125, 125, 130, 130]], ["2026-11-13", "back", [50, 50, 50, 50, 50]]].map(([date, templateId, weights]) => ({
      id: `confirmed-${date}-${templateId}`, date, templateId, result: "done", setWeights: weights,
      notes: templateId === "back" ? "主项引体向上未做" : "", triceps: "",
      ...(templateId === "back" ? { additionalWeights: { row: [50, 50, 50, 50, 50] } } : {}),
      snapshot: clone(templateId === "back" ? pullupNov13 : templateId === "squat-a" ? oldSquatA : template(templateId)),
    }));
  }
  function recentRecords() {
    return [["2026-11-15", "bench-c", Array(5).fill(150)], ["2026-11-16", "deadlift", Array(5).fill(100)]].map(([date, templateId, setWeights]) => ({
      id: `confirmed-${date}-${templateId}`, date, templateId, result: "done", setWeights, notes: "", triceps: "", snapshot: clone(template(templateId)),
    }));
  }
  function validateRecord(record, latestDate = today()) {
    const current = template(record?.templateId), t = record?.snapshot || current;
    if (!current) return "请选择训练模板。";
    if (!validDate(record.date) || record.date > latestDate) return "请选择今天或之前的有效日期。";
    if (!Array.isArray(record.setWeights) || record.setWeights.length !== (t.main?.sets || 0)) return "请检查各组重量。";
    if (record.setWeights.some(x => x !== null && (typeof x !== "number" || !Number.isFinite(x) || x < 0 || x > 500))) return "每组重量需在0–500 kg之间。";
    for (const exercise of t.equalExercises ? t.accessories : []) {
      const weights = record.additionalWeights?.[exercise.id];
      if (!Array.isArray(weights) || weights.length !== (exercise.sets || 0) || weights.some(x => x !== null && (typeof x !== "number" || !Number.isFinite(x) || x < 0 || x > 500))) return "请检查各动作的逐组重量。";
    }
    if (!Object.hasOwn(results, record.result)) return "请选择完成情况。";
    if (record.result === "planned" && (record.setWeights.some(Number.isFinite) || Object.values(record.additionalWeights || {}).some(weights => Array.isArray(weights) && weights.some(Number.isFinite)) || Number.isFinite(record.legacyWeight))) return "填写实重后，请更新完成情况。";
    return "";
  }
  function upsertRecord(records, record) {
    const existing = records.find(x => x.id === record.id) || records.find(x => x.date === record.date && x.templateId === record.templateId);
    const id = existing?.id || record.id;
    return [...records.filter(x => x.id !== id && !(x.date === record.date && x.templateId === record.templateId)), { ...clone(record), id }];
  }
  function fromLegacy(record) {
    const p = record?.plan;
    if (!validDate(record?.date) || !p?.type) return null;
    const templateId = p.type === "chest" ? ["bench-a", "bench-b", "bench-c", "bench-d"][Number(p.micro) - 1] : p.type === "back" ? "back" : p.type === "legs" ? p.legVariant === "B" ? "squat-b" : "squat-a" : "rest";
    const t = template(templateId); if (!t) return null;
    const snapshot = clone(templateId === "squat-a" ? oldSquatA : templateId === "squat-b" ? oldSquatB : t);
    if (templateId === "back") { delete snapshot.equalExercises; snapshot.main = { name: "引体向上", sets: 4, reps: "8–12" }; snapshot.accessories = []; }
    if (snapshot.main && Number.isInteger(p.sets) && p.sets > 0) snapshot.main.sets = p.sets;
    if (snapshot.main && p.reps) snapshot.main.reps = String(p.reps);
    if (snapshot.main && p.style) snapshot.main.name = p.style;
    return { id: `legacy-v15-${record.date}-${record.day}`, date: record.date, templateId, result: ["done", "incomplete", "paused"].includes(record.result) ? record.result : "done", setWeights: Array(snapshot.main?.sets || 0).fill(null), legacyWeight: Number.isFinite(record.actualWeight) ? record.actualWeight : null, notes: [record.actual, record.notes].filter(Boolean).join(" · "), triceps: record.triceps || "", snapshot };
  }
  function initialRecords(previous) {
    if (previous?.version === 16 && Array.isArray(previous.records)) return clone(previous.records).filter(r => template(r.templateId) && validDate(r.date)).map(r => r.date === "2026-11-11" && r.templateId === "squat-a" ? { ...r, setWeights: [120, 120, 120, 120, 120] } : r);
    const rows = previous?.version === 15 ? [...Object.values(previous.records || {}), ...(previous.attempts || [])].map(fromLegacy).filter(Boolean).filter(x => x.date < "2026-11-09" || x.date > "2026-11-12") : [];
    return [...rows, ...seedRecords()];
  }
  function monthSlots(month) {
    if (!/^\d{4}-\d{2}$/.test(month) || !validDate(`${month}-01`)) return [];
    const first = new Date(`${month}-01T12:00:00`), offset = (first.getDay() + 6) % 7;
    const end = new Date(first); end.setMonth(end.getMonth() + 1, 0);
    const length = Math.ceil((offset + end.getDate()) / 7) * 7;
    return Array.from({ length }, (_, i) => { const day = i - offset + 1; return day > 0 && day <= end.getDate() ? `${month}-${String(day).padStart(2, "0")}` : null; });
  }
  function shiftMonth(month, delta) {
    const d = new Date(`${month}-01T12:00:00`); d.setMonth(d.getMonth() + delta);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
  }
  const api = { templates, template, results, dose, prescription, recordedExercises, actualWeightSummary, today, validDate, seedRecords, recentRecords, validateRecord, upsertRecord, initialRecords, monthSlots, shiftMonth };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.TrainingPlan = api;
})(typeof window !== "undefined" ? window : globalThis);
