/* 固定模板 + 按实际日期保存的训练日志。 */
"use strict";
(() => {
  const P = window.TrainingPlan, KEY = "fitness-templates-v17";
  const OLD_KEYS = ["fitness-templates-v16", "fitness-cycle-v15", "fitness-cycle-v14", "fitness-cycle-v13", "fitness-cycle-v12", "fitness-cycle-v11", "fitness-cycle-v10", "fitness-cycle-v9", "bench-rotation-v8", "bench-smolov-v7", "bench-personal-v6", "bench-fenjue-v5", "bench-rebuild-v4", "bench-fen-jue-v3"];
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? "").replace(/[&<>"']/g, x => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[x]);
  const clone = value => JSON.parse(JSON.stringify(value));
  function read(key) { try { const raw = localStorage.getItem(key); return raw === null ? null : JSON.parse(raw); } catch { return null; } }
  const previous = read("fitness-templates-v16") || read("fitness-cycle-v15"), saved = read(KEY);
  let state = saved?.version === 17 && Array.isArray(saved.records) ? saved : { version: 17, records: P.initialRecords(previous), draft: previous?.version === 16 && P.template(previous.draft?.templateId) ? clone(previous.draft) : null };
  function persist() { try { localStorage.setItem(KEY, JSON.stringify(state)); return true; } catch { return false; } }
  if (!state.backRecordNov13) {
    if (!state.records.some(r => r.date === "2026-11-13" && r.templateId === "back")) state.records.push(P.seedRecords().find(r => r.templateId === "back"));
    state.backRecordNov13 = true; persist();
  }
  if (!state.confirmedRecordsNov17) {
    for (const record of P.recentRecords()) {
      if (!state.records.some(r => r.date === record.date && r.templateId === record.templateId)) state.records.push(record);
    }
    state.confirmedRecordsNov17 = true; persist();
  }
  if (!state.benchCNov15WeightConfirmed) {
    state.records = state.records.map(record => record.date === "2026-11-15" && record.templateId === "bench-c" ? { ...record, setWeights: Array(5).fill(150) } : record);
    if (state.draft?.date === "2026-11-15" && state.draft.templateId === "bench-c") state.draft.setWeights = Array(5).fill(150);
    state.benchCNov15WeightConfirmed = true; persist();
  }
  if (!state.confirmedBenchDNov18) {
    const date = "2026-11-18", templateId = "bench-d";
    const existing = state.records.find(record => record.date === date && record.templateId === templateId);
    const record = {
      id: "confirmed-2026-11-18-bench-d", notes: "", triceps: "", ...existing,
      date, templateId, result: "done", setWeights: [80, 80, 80, 80, 80], snapshot: clone(P.template(templateId)),
    };
    state.records = P.upsertRecord(state.records, record);
    if (state.draft?.date === date && state.draft.templateId === templateId) {
      state.draft = { ...state.draft, result: record.result, setWeights: [...record.setWeights], snapshot: clone(record.snapshot) };
    }
    state.confirmedBenchDNov18 = true;
    persist();
  }
  if (!state.confirmedRecordsNov22) {
    const isMistakenRecord = record => record?.date === "2026-11-19" && record.templateId === "squat-b";
    state.records = state.records.filter(record => !isMistakenRecord(record));
    if (isMistakenRecord(state.draft)) state.draft = null;

    const pullup = P.seedRecords().find(record => record.date === "2026-11-13");
    const previousPullup = state.records.find(record => record.date === pullup.date && record.templateId === pullup.templateId);
    const pullupNotes = previousPullup?.notes;
    const notes = pullupNotes?.includes(pullup.notes) ? pullupNotes : [pullup.notes, pullupNotes].filter(Boolean).join(" · ");
    const accessoryResults = previousPullup?.snapshot?.equalExercises ? previousPullup : pullup;
    state.records = P.upsertRecord(state.records, { ...pullup, ...accessoryResults, snapshot: pullup.snapshot, notes });

    for (const [date, templateId, weight] of [["2026-11-21", "bench-a", 125], ["2026-11-22", "squat-b", 120]]) {
      const existing = state.records.find(record => record.date === date && record.templateId === templateId);
      const snapshot = clone(P.template(templateId));
      const record = {
        id: `confirmed-${date}-${templateId}`, notes: "", triceps: "", ...existing,
        date, templateId, result: "done", setWeights: Array(snapshot.main.sets).fill(weight), snapshot,
      };
      state.records = P.upsertRecord(state.records, record);
      if (state.draft?.date === date && state.draft.templateId === templateId) {
        state.draft = { ...state.draft, result: record.result, setWeights: [...record.setWeights], snapshot: clone(snapshot) };
      }
    }
    state.confirmedRecordsNov22 = true;
    persist();
  }
  if (!state.confirmedBenchBNov25) {
    const date = "2026-11-25", templateId = "bench-b";
    const existing = state.records.find(record => record.date === date && record.templateId === templateId);
    const record = {
      id: "confirmed-2026-11-25-bench-b", notes: "", triceps: "", ...existing,
      date, templateId, result: "done", setWeights: [130, 135, 135, 135, 135], snapshot: clone(P.template(templateId)),
    };
    state.records = P.upsertRecord(state.records, record);
    if (state.draft?.date === date && state.draft.templateId === templateId) {
      state.draft = { ...state.draft, result: record.result, setWeights: [...record.setWeights], snapshot: clone(record.snapshot) };
    }
    state.confirmedBenchBNov25 = true;
    persist();
  }
  if (!state.confirmedPullupNov26) {
    const date = "2026-11-26", templateId = "back";
    const existing = state.records.find(record => record.date === date && record.templateId === templateId);
    const snapshot = {
      ...P.template(templateId), equalExercises: true,
      main: { name: "引体向上", sets: 4, reps: "5", showWeight: false },
      accessories: [
        { id: "pulldown", name: "高位下拉", sets: 4, reps: "10" },
        { id: "rear-delt-fly", name: "后束飞鸟", sets: 4, reps: "10" },
        { id: "curl", name: "哑铃弯举", sets: 1, reps: "5" },
        { id: "rowing-machine", name: "划船机", reps: "50", showWeight: false },
      ],
    };
    const record = {
      id: `confirmed-${date}-${templateId}`, notes: "", triceps: "", ...existing,
      date, templateId, result: "done", setWeights: Array(4).fill(null),
      additionalWeights: { pulldown: Array(4).fill(50), "rear-delt-fly": Array(4).fill(20), curl: [25], "rowing-machine": [] },
      snapshot,
    };
    state.records = P.upsertRecord(state.records, record);
    if (state.draft?.date === date && state.draft.templateId === templateId) {
      state.draft = { ...state.draft, result: record.result, setWeights: [...record.setWeights], additionalWeights: clone(record.additionalWeights), snapshot: clone(snapshot) };
    }
    state.confirmedPullupNov26 = true;
    persist();
  }
  if (!state.confirmedBenchCNov28) {
    const date = "2026-11-28", templateId = "bench-c";
    const existing = state.records.find(record => record.date === date && record.templateId === templateId);
    const record = {
      id: `confirmed-${date}-${templateId}`, notes: "", triceps: "", ...existing,
      date, templateId, result: "done", setWeights: [150, 150, 150, 150, 150], snapshot: clone(P.template(templateId)),
    };
    state.records = P.upsertRecord(state.records, record);
    if (state.draft?.date === date && state.draft.templateId === templateId) {
      state.draft = { ...state.draft, result: record.result, setWeights: [...record.setWeights], snapshot: clone(record.snapshot) };
    }
    state.confirmedBenchCNov28 = true;
    persist();
  }
  if (!state.confirmedSquatBNov29) {
    const date = "2026-11-29", templateId = "squat-b";
    const existing = state.records.find(record => record.date === date && record.templateId === templateId);
    const snapshot = {
      ...P.template(templateId), equalExercises: true,
      accessories: [
        { id: "stiff-leg-deadlift", name: "直腿硬拉", sets: 4, reps: "6" },
        { id: "single-leg-squat-walk", name: "单腿深蹲行走", reps: "20", repUnit: "步", showWeight: false },
      ],
    };
    const record = {
      id: `confirmed-${date}-${templateId}`, notes: "", triceps: "", ...existing,
      date, templateId, result: "done", setWeights: [120, 125, 125, 125, 125],
      additionalWeights: { "stiff-leg-deadlift": [80, 80, 80, 80], "single-leg-squat-walk": [] },
      snapshot,
    };
    state.records = P.upsertRecord(state.records, record);
    if (state.draft?.date === date && state.draft.templateId === templateId) {
      state.draft = { ...state.draft, result: record.result, setWeights: [...record.setWeights], additionalWeights: clone(record.additionalWeights), snapshot: clone(snapshot) };
    }
    state.confirmedSquatBNov29 = true;
    persist();
  }
  if (!state.decemberDeloadAndBenchC) {
    const entries = [
      ["2026-12-02", "bench-a", "deload"],
      ["2026-12-05", "bench-b", "deload"],
      ["2026-12-06", "squat-b", "deload"],
      ["2026-12-08", "bench-c", "planned"],
    ];
    for (const [date, templateId, result] of entries) {
      const existing = state.records.find(record => record.date === date && record.templateId === templateId);
      if (result === "planned" && existing && existing.result !== "planned") continue;
      const snapshot = clone(P.template(templateId));
      const record = {
        id: `confirmed-${date}-${templateId}`, notes: "", triceps: "", ...existing,
        date, templateId, result, setWeights: Array(snapshot.main.sets).fill(null), additionalWeights: {}, snapshot,
      };
      delete record.legacyWeight;
      state.records = P.upsertRecord(state.records, record);
      if (state.draft?.date === date && state.draft.templateId === templateId) {
        state.draft = { ...state.draft, result, setWeights: [...record.setWeights], additionalWeights: {}, snapshot: clone(snapshot) };
        delete state.draft.legacyWeight;
      }
    }
    state.decemberDeloadAndBenchC = true;
    persist();
  }
  if (!state.completedDec8To10) {
    const entries = [
      { date: "2026-12-08", templateId: "bench-c", setWeights: [150, 150, 150, 150, 150] },
      { date: "2026-12-09", templateId: "deadlift", setWeights: [110, 110, 110, 110, 110] },
      { date: "2026-12-10", templateId: "cardio", setWeights: [], durationMinutes: 40 },
    ];
    for (const { date, templateId, setWeights, durationMinutes } of entries) {
      const existing = state.records.find(record => record.date === date && record.templateId === templateId);
      if (date === "2026-12-08" && existing?.result === "done" && existing.setWeights?.some(Number.isFinite)) continue;
      const snapshot = clone(P.template(templateId));
      if (durationMinutes) snapshot.main.durationMinutes = durationMinutes;
      const record = {
        id: `confirmed-${date}-${templateId}`, notes: "", triceps: "", ...existing,
        date, templateId, result: "done", setWeights, additionalWeights: {}, snapshot,
      };
      delete record.legacyWeight;
      state.records = P.upsertRecord(state.records, record);
      if (state.draft?.date === date && state.draft.templateId === templateId) {
        state.draft = { ...state.draft, result: record.result, setWeights: [...setWeights], additionalWeights: {}, snapshot: clone(snapshot) };
        delete state.draft.legacyWeight;
      }
    }
    state.completedDec8To10 = true;
    persist();
  }
  if (state !== saved) persist();
  let draft = null, noticeTimer;
  let selectedDate = state.records.map(r => r.date).sort().at(-1) || P.today(), displayedMonth = selectedDate.slice(0, 7);
  const weightText = record => record.setWeights?.some(x => x !== null) ? `${record.setWeights.map(x => x === null ? "—" : x).join(" / ")} kg` : Number.isFinite(record.legacyWeight) ? `旧记录 ${record.legacyWeight} kg` : "";
  const dateText = date => P.validDate(date) ? date.replaceAll("-", ".") : "日期未记";
  const isPlanOrDeload = record => record.result === "planned" || record.result === "deload";
  function calendarRecordText(record) {
    if (record.result === "planned") return `待练 · ${P.prescription((record.snapshot || P.template(record.templateId)).main)}`;
    if (record.result === "deload") return "减载";
    return P.actualWeightSummary(record);
  }
  function compactWeightText(record) {
    if (isPlanOrDeload(record)) return P.results[record.result];
    const main = (record.snapshot || P.template(record.templateId))?.main;
    if (main?.durationMinutes) return `${main.durationMinutes}分`;
    if (main?.showWeight === false) return P.dose(main);
    const weights = (record.setWeights || []).filter(Number.isFinite);
    if (!weights.length) return Number.isFinite(record.legacyWeight) ? String(record.legacyWeight) : "未填";
    const low = Math.min(...weights), high = Math.max(...weights);
    return String(low === high ? low : `${low}–${high}`);
  }
  function announce(message) { clearTimeout(noticeTimer); $("#saveStatus").textContent = message; noticeTimer = setTimeout(() => { $("#saveStatus").textContent = ""; }, 3500); }
  function renderWarmup(warmup) {
    if (!warmup) return "";
    return `<span class="cell-aux-row cell-warmup"><span><small>热身</small>${esc(warmup.name)}</span><span>${esc(P.prescription(warmup))}</span></span>`;
  }
  function renderCard(t) {
    const category = t.type === "chest" ? "卧推" : t.type === "back" ? "背部" : "腿部";
    return `<button type="button" class="calendar-cell" data-template="${t.id}" data-tone="${t.id}" aria-haspopup="dialog" aria-label="记录${esc(t.title)}，${esc(t.kind)}">
      <span class="cell-top"><span class="cell-category"><svg class="icon"><use href="#i-barbell" /></svg>${category}</span><span class="cell-kind">${t.kind}</span></span>
      <strong class="cell-main">${t.title}</strong>${renderWarmup(t.warmup)}${t.equalExercises ? `<span class="equal-exercises">${P.recordedExercises(t).map(a => `<span class="cell-aux-row"><span>${a.name}</span><span>${P.prescription(a)}</span></span>`).join("")}</span>` : `<span class="cell-primary"><span class="cell-exercise">${t.main.name}</span>
      <span class="cell-dose"><span>${P.prescription(t.main)}</span></span></span>
      ${t.accessories.length ? `<span class="cell-aux">${t.accessories.map(a => `<span class="cell-aux-row"><span>${a.name}</span><span>${P.prescription(a)}</span></span>`).join("")}</span>` : ""}` }
      ${t.equipmentNote && !t.warmup ? `<span class="equipment-note">${esc(t.equipmentNote)}</span>` : ""}
    </button>`;
  }
  function renderBoard() {
    const all = P.templates();
    $("#planCalendar").innerHTML = `<div class="bench-templates">${all.filter(t => t.type === "chest").map(renderCard).join("")}</div><div class="other-templates">${all.filter(t => t.type !== "chest").map(renderCard).join("")}</div>`;
    $("#historyCount").textContent = state.records.length;
  }
  function historyRow(record) {
    const t = record.snapshot || P.template(record.templateId), weight = weightText(record);
    const result = record.result === "done" ? "" : P.results[record.result];
    const notes = [result, record.notes].filter(Boolean).join(" · ");
    const notesLine = notes ? `<p>${esc(notes)}</p>` : "";
    if (t?.equalExercises) return `<div class="history-row" data-tone="${esc(record.templateId)}"><div><strong>${esc(t.title)}</strong>${P.recordedExercises(t).map((a, i) => `<p class="history-main-lift">${esc(a.name)}</p><p class="history-weights">${esc(P.actualWeightSummary({ snapshot: { main: a }, setWeights: i ? record.additionalWeights?.[a.id] : record.setWeights }))}</p>`).join("")}${notesLine}</div><button type="button" class="edit-record" data-record="${esc(record.id)}">编辑</button></div>`;
    const weightLine = record.result === "planned"
      ? `<p class="history-weights">计划 ${esc(P.prescription(t.main))}</p>`
      : t?.main?.showWeight === false || (record.result === "deload" && !weight)
        ? ""
        : `<p class="history-weights">主项实重：${esc(weight || "未填写")}</p>`;
    const doseLine = t?.main && !isPlanOrDeload(record) ? `<span class="history-dose">${P.dose(t.main)}</span>` : "";
    return `<div class="history-row" data-tone="${esc(record.templateId)}"><div><strong>${esc(t?.title || "训练")}${doseLine}</strong>${t?.main ? `<p class="history-main-lift">${esc(t.main.name)}</p>` : ""}${weightLine}${notesLine}</div><button type="button" class="edit-record" data-record="${esc(record.id)}" aria-label="编辑${dateText(record.date)}${esc(t?.title)}">编辑</button></div>`;
  }
  function renderLegacy() {
    const groups = OLD_KEYS.map(key => ({ key, data: read(key) })).filter(x => x.data && x.data.version !== 16);
    const rows = value => Array.isArray(value) ? value : value && typeof value === "object" ? Object.values(value) : [];
    function oldRows(data) {
      return [...rows(data.records), ...rows(data.attempts)].filter(r => r.templateId !== "rest" && r.plan?.type !== "rest" && r.label !== "休息").map(r => `<div class="legacy-record"><strong>${esc(r.date || "日期未记")} · ${esc(r.plan?.style || r.plan?.name || r.label || "训练")}</strong><span>${esc([Number.isFinite(r.actualWeight) ? `${r.actualWeight} kg` : "", typeof r.actual === "string" ? r.actual : r.actual ? JSON.stringify(r.actual) : "", r.notes].filter(Boolean).join(" · "))}</span></div>`).join("");
    }
    $("#legacyNote").innerHTML = groups.length ? `<details><summary>旧版记录</summary>${groups.map(({ data }) => `${oldRows(data)}${rows(data.archives).map(a => `<details class="archive-item"><summary>旧周期</summary>${oldRows(a)}</details>`).join("")}`).join("")}</details>` : "";
  }
  function renderHistory() {
    const monthText = `${displayedMonth.slice(0, 4)}年${Number(displayedMonth.slice(5))}月`;
    const oldScroll = $("#historyCalendar .month-scroll")?.scrollLeft || 0;
    $("#historyCalendar").innerHTML = `<div class="month-toolbar"><button type="button" class="icon-button" data-month-step="-1" aria-label="上一月"><svg class="icon"><use href="#i-chevron" /></svg></button><strong>${monthText}<small class="calendar-weight-unit">实重 · kg</small></strong><button type="button" class="icon-button next-month" data-month-step="1" aria-label="下一月"><svg class="icon"><use href="#i-chevron" /></svg></button></div><div class="month-scroll" tabindex="0" aria-label="训练月历，可横向滚动"><div class="month-content"><div class="record-weekdays">${["周一", "周二", "周三", "周四", "周五", "周六", "周日"].map(x => `<span>${x}</span>`).join("")}</div><div class="record-calendar-grid">${P.monthSlots(displayedMonth).map(date => {
      if (!date) return '<span class="calendar-blank" aria-hidden="true"></span>';
      const records = state.records.filter(r => r.date === date);
      const summary = records.map(r => `${(r.snapshot || P.template(r.templateId)).title}，${calendarRecordText(r)}`).join("；");
      const dayTone = records.length === 1 ? `data-tone="${esc(records[0].templateId)}"` : "";
      const entries = records.map(record => {
        const title = (record.snapshot || P.template(record.templateId)).title;
        const entryTone = records.length > 1 ? `data-tone="${esc(record.templateId)}"` : "";
        return `<span class="day-record" ${entryTone}><strong>${esc(title)}</strong><span class="day-record-weights">${esc(calendarRecordText(record))}</span><span class="day-record-load">${esc(compactWeightText(record))}</span></span>`;
      }).join("");
      return `<button type="button" class="record-day ${records.length ? "has-records" : ""} ${date === selectedDate ? "selected" : ""}" data-log-date="${date}" ${dayTone} aria-pressed="${date === selectedDate}" aria-label="${dateText(date)}${summary ? `，${esc(summary)}` : ""}"><span class="record-day-number">${Number(date.slice(8))}</span>${entries ? `<span class="day-records">${entries}</span>` : ""}</button>`;
    }).join("")}</div></div></div><p class="calendar-scroll-hint">点选日期查看逐组重量</p>`;
    $("#historyCalendar .month-scroll").scrollLeft = oldScroll;
    ensureSelectedDayVisible();
    $("#historyDate").textContent = dateText(selectedDate);
    $("#historyList").innerHTML = state.records.filter(r => r.date === selectedDate).map(historyRow).join("");
    renderLegacy();
  }
  function ensureSelectedDayVisible() {
    const viewport = $("#historyCalendar .month-scroll"), day = $("#historyCalendar .record-day.selected");
    if (!viewport?.clientWidth || !day) return;
    const box = viewport.getBoundingClientRect(), cell = day.getBoundingClientRect();
    if (cell.right > box.right) viewport.scrollLeft += cell.right - box.right;
    else if (cell.left < box.left) viewport.scrollLeft -= box.left - cell.left;
  }
  $("#history").addEventListener("toggle", () => { if ($("#history").open) ensureSelectedDayVisible(); });
  function freshDraft(templateId = "") { return { recordId: null, templateId, date: P.today(), setWeights: Array(P.template(templateId)?.main?.sets || 0).fill(null), additionalWeights: Object.fromEntries((P.template(templateId)?.equalExercises ? P.template(templateId).accessories : []).map(a => [a.id, Array(a.sets).fill(null)])), result: "done", notes: "", triceps: P.template(templateId)?.accessories.find(a => a.id === "triceps")?.name || "" }; }
  function fromRecord(r) { return { ...clone(r), recordId: r.id }; }
  function renderSession() {
    const t = draft.snapshot || P.template(draft.templateId);
    const templates = P.templates();
    if (t?.type === "cardio") templates.push(t);
    $("#workout-title").textContent = draft.recordId ? "编辑记录" : "记录训练";
    $("#sessionCard").innerHTML = `<form id="logForm">
      <div class="record-fields"><label>日期<input name="date" type="date" value="${esc(draft.date)}" max="${P.today()}" required /></label><label>模板<select name="templateId" required><option value="" disabled ${!t ? "selected" : ""}>选择模板</option>${templates.map(x => `<option value="${x.id}" ${x.id === t?.id ? "selected" : ""}>${x.title}</option>`).join("")}</select></label></div>
      ${t?.equipmentNote ? `<p class="equipment-note">${esc(t.equipmentNote)}</p>` : ""}
      ${renderWarmup(t?.warmup)}
      ${P.recordedExercises(t).map((exercise, index) => {
        const showWeight = exercise.showWeight !== false;
        const prefix = index ? `extra-${exercise.id}` : "weight";
        const weights = index ? draft.additionalWeights?.[exercise.id] : draft.setWeights;
        const fields = showWeight ? `<fieldset class="set-log"><legend>逐组实重 <span>kg · 选填</span></legend>
          <button type="button" class="copy-weight" ${index ? "" : 'id="copyWeight"'} data-copy="${index ? exercise.id : "main"}">同首组</button>
          <div class="weight-grid" style="--set-count:${Math.min(exercise.sets, 5)}">${Array.from({ length: exercise.sets }, (_, i) => `<label>第${i + 1}组<input name="${prefix}-${i}" type="number" min="0" max="500" step="any" inputmode="decimal" placeholder="—" value="${esc(weights?.[i] ?? "")}" /></label>`).join("")}</div>
        </fieldset>` : "";
        return `<div class="record-main"><div><strong>${esc(exercise.name)}</strong></div><small>${showWeight ? "模板：" : ""}${esc(P.prescription(exercise))}</small></div>${fields}`;
      }).join("")}
      ${t && t.type !== "rest" ? `<details class="record-extra" ${isPlanOrDeload(draft) ? "open" : ""}><summary>补充记录</summary><div class="record-fields"><label>完成情况<select name="result">${Object.entries(P.results).map(([value, label]) => `<option value="${value}" ${draft.result === value ? "selected" : ""}>${label}</option>`).join("")}</select></label><label class="full-field">备注<input name="notes" type="text" maxlength="300" placeholder="动作感受、辅助重量等" value="${esc(draft.notes)}" /></label></div></details>` : ""}
      <div class="record-actions"><button type="submit" class="primary-button">保存记录</button></div><p class="form-message" id="recordStatus" role="status"></p>
    </form>`;
  }
  function openWorkout(templateId = "", recordId = null, date = null) {
    const record = recordId ? state.records.find(r => r.id === recordId) : null;
    draft = record ? fromRecord(record) : date ? { ...freshDraft(templateId), date } : state.draft && (!templateId || state.draft.templateId === templateId) && !state.draft.recordId ? clone(state.draft) : freshDraft(templateId);
    if (templateId && !record) draft.templateId = templateId;
    renderSession();
    if (!$("#workout").open) $("#workout").showModal();
    $("#workout").scrollTop = 0;
  }
  function collectDraft() {
    const form = new FormData($("#logForm")), t = draft.snapshot && draft.templateId === form.get("templateId") ? draft.snapshot : P.template(form.get("templateId"));
    const additionalWeights = Object.fromEntries((t?.equalExercises ? t.accessories : []).map(a => [a.id, Array.from({ length: a.sets || 0 }, (_, i) => { const raw = String(form.get(`extra-${a.id}-${i}`) ?? "").trim(); return raw === "" ? null : Number(raw); })]));
    return { ...draft, additionalWeights, templateId: String(form.get("templateId") || ""), date: String(form.get("date") || ""), result: String(form.get("result") || "done"), notes: String(form.get("notes") ?? draft.notes ?? "").trim(), triceps: draft.triceps || t?.accessories.find(a => a.id === "triceps")?.name || "", setWeights: Array.from({ length: t?.main?.sets || 0 }, (_, i) => { const raw = String(form.get(`weight-${i}`) ?? "").trim(); return raw === "" ? null : Number(raw); }) };
  }
  $("#planCalendar").addEventListener("click", e => { const card = e.target.closest("[data-template]"); if (card) openWorkout(card.dataset.template); });
  $("#openWorkout").addEventListener("click", () => openWorkout());
  $("#recordSelectedDay").addEventListener("click", () => openWorkout("", null, selectedDate));
  $("#historyCalendar").addEventListener("click", e => {
    const dateButton = e.target.closest("[data-log-date]"), stepButton = e.target.closest("[data-month-step]");
    if (dateButton) selectedDate = dateButton.dataset.logDate;
    else if (stepButton) { displayedMonth = P.shiftMonth(displayedMonth, Number(stepButton.dataset.monthStep)); selectedDate = state.records.filter(r => r.date.startsWith(displayedMonth)).map(r => r.date).sort().at(-1) || `${displayedMonth}-01`; }
    else return;
    renderHistory();
    const target = dateButton ? `[data-log-date="${selectedDate}"]` : `[data-month-step="${stepButton.dataset.monthStep}"]`;
    $("#historyCalendar").querySelector(target)?.focus({ preventScroll: true });
  });
  $("#historyList").addEventListener("click", e => { const button = e.target.closest("[data-record]"); if (button) openWorkout("", button.dataset.record); });
  $("#closeWorkout").addEventListener("click", () => $("#workout").close());
  $("#workout").addEventListener("click", e => { const box = e.currentTarget.getBoundingClientRect(); if (e.target === e.currentTarget && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) e.currentTarget.close(); });
  $("#workout").addEventListener("close", () => { document.querySelector(`[data-template="${draft?.templateId}"]`)?.focus({ preventScroll: true }); });
  $("#sessionCard").addEventListener("input", e => { if (!e.target.name) return; draft = collectDraft(); state.draft = clone(draft); persist(); });
  $("#sessionCard").addEventListener("change", e => {
    if (!["templateId", "date"].includes(e.target.name)) return;
    draft = collectDraft();
    if (e.target.name === "templateId") { delete draft.snapshot; draft.setWeights = Array(P.template(draft.templateId)?.main?.sets || 0).fill(null); draft.additionalWeights = freshDraft(draft.templateId).additionalWeights; delete draft.legacyWeight; draft.triceps = P.template(draft.templateId)?.accessories.find(a => a.id === "triceps")?.name || ""; }
    const existing = state.records.find(r => r.date === draft.date && r.templateId === draft.templateId);
    if (existing) draft = fromRecord(existing);
    state.draft = clone(draft); persist(); renderSession();
  });
  $("#sessionCard").addEventListener("click", e => {
    const button = e.target.closest("[data-copy]"); if (!button) return;
    const id = button.dataset.copy;
    const first = $(`#logForm [name="${id === "main" ? "weight" : `extra-${id}`}-0"]`);
    if (!first?.value) { $("#recordStatus").textContent = "先填写第1组重量。"; return; }
    draft = collectDraft(); (id === "main" ? draft.setWeights : draft.additionalWeights[id]).fill(Number(first.value)); state.draft = clone(draft); persist(); renderSession();
  });
  $("#sessionCard").addEventListener("submit", e => {
    if (e.target.id !== "logForm") return;
    e.preventDefault(); draft = collectDraft();
    const record = { id: draft.recordId || crypto.randomUUID(), date: draft.date, templateId: draft.templateId, result: draft.result, setWeights: draft.setWeights, additionalWeights: draft.additionalWeights, notes: draft.notes.slice(0, 300), triceps: draft.triceps, snapshot: clone(draft.snapshot || P.template(draft.templateId)) };
    if (Number.isFinite(draft.legacyWeight)) record.legacyWeight = draft.legacyWeight;
    const error = P.validateRecord(record);
    if (error) { $("#recordStatus").textContent = error; return; }
    const nextState = { ...state, records: P.upsertRecord(state.records, record), draft: null }, previousState = state;
    state = nextState;
    if (!persist()) { state = previousState; $("#recordStatus").textContent = "保存失败，请备份后重试。"; return; }
    selectedDate = record.date; displayedMonth = record.date.slice(0, 7);
    renderBoard(); renderHistory(); $("#workout").close(); $("#history").open = true; announce("记录已保存");
  });
  function download(content, mime, name) { const url = URL.createObjectURL(new Blob([content], { type: mime })), a = document.createElement("a"); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
  $("#exportJson").addEventListener("click", () => { const legacy = {}; OLD_KEYS.forEach(key => { try { const raw = localStorage.getItem(key); if (raw !== null) { try { legacy[key] = JSON.parse(raw); } catch { legacy[key] = { raw }; } } } catch {} }); download(JSON.stringify({ exportedAt: new Date().toISOString(), current: state, templates: P.templates(), legacy }, null, 2), "application/json", "健身计划-全部记录.json"); });
  $("#exportCsv").addEventListener("click", () => {
    const cell = value => { let text = String(value ?? ""); if (/^\s*[=+\-@\t\r]/.test(text)) text = `'${text}`; return `"${text.replace(/"/g, '""')}"`; };
    const rows = [["日期", "模板", "动作", "参考组次", "参考重量kg", "第1组kg", "第2组kg", "第3组kg", "第4组kg", "第5组kg", "旧版实重kg", "完成情况", "三头动作", "备注"]];
    [...state.records].sort((a, b) => a.date.localeCompare(b.date)).forEach(r => { const t = r.snapshot || P.template(r.templateId); P.recordedExercises(t).forEach((a, index) => rows.push([r.date, t?.title, a.name, P.dose(a), a.referenceWeight ?? "", ...Array.from({ length: 5 }, (_, i) => (index ? r.additionalWeights?.[a.id] : r.setWeights)?.[i] ?? ""), r.legacyWeight ?? "", P.results[r.result] || "未完成", r.triceps || "", r.notes || ""])); });
    download("\ufeff" + rows.map(row => row.map(cell).join(",")).join("\r\n"), "text/csv;charset=utf-8", "健身计划-训练记录.csv");
  });
  $("#printButton").addEventListener("click", () => window.print());
  renderBoard(); renderHistory();
})();
