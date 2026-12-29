import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import vm from "node:vm";
import ts from "typescript";

const source = ts.transpileModule(readFileSync(new URL("../src/features/home/views/TaskGantt/ganttProjectSummary.ts", import.meta.url), "utf8"), { compilerOptions: { module: ts.ModuleKind.ES2022 } }).outputText;
const module = new vm.SourceTextModule(source);
await module.link(() => { throw Error("Summary is local presentation"); }); await module.evaluate();
const summary = module.namespace.ganttProjectSummary;
const project = { start_date: "2026-01-01", end_date: "2026-12-31", task_states: { states: [{ code: "CUSTOM", category: "done" }] } };
test("official summary counts authorized parents and children by category, without modifying tasks", () => {
  const tasks = [{ id: 1, parent_id: null, state_code: "CUSTOM", start_date: "2026-02-01", due_date: null }, { id: 2, parent_id: 1, state_category: "active", start_date: "2026-03-01", due_date: "2026-04-01" }];
  const before = JSON.stringify(tasks), result = summary(project, tasks);
  assert.equal(result.percent, 50); assert.equal(result.start, project.start_date); assert.equal(result.end, project.end_date); assert.equal(JSON.stringify(tasks), before);
});
test("Gantt follows Overview when parents and subtasks close or reopen", async () => {
  const collection = new vm.SourceTextModule(ts.transpileModule(
    readFileSync(new URL("../src/features/home/utils/taskCollection.ts", import.meta.url), "utf8"),
    { compilerOptions: { module: ts.ModuleKind.ES2022, target: ts.ScriptTarget.ES2022 } },
  ).outputText);
  await collection.link(() => { throw Error("Unexpected runtime import"); });
  await collection.evaluate();
  const current = { task_states: { states: [
    { id: 4, code: "4", name: "En proceso", category: "ACTIVO" },
    { id: 9, code: "9", name: "Finalizado", category: "CERRADO" },
    { id: 10, code: "10", name: "Entregado", category: "CERRADO" },
  ] } };
  let tasks = [
    { id: 1, parent_id: null, estado_id: 9, state_code: "COMPLETADA" },
    { id: 2, parent_id: 1, estado_id: 4 },
    { id: 3, parent_id: null, estado_id: 4 },
  ];
  assert.equal(summary(current, tasks).percent, 33);
  for (const [id, estado_id, expected] of [[2, 10, 67], [3, 9, 100], [1, 4, 67], [2, 4, 33]]) {
    const saved = { ...tasks.find(task => task.id === id), estado_id };
    tasks = collection.namespace.reconcileTasks(tasks, [saved]);
    assert.equal(summary(current, tasks).percent, expected);
  }
  assert.equal(summary(current, [
    { estado_id: null, state_category: "CERRADO" },
    { estado_id: 99, state_category: "CERRADO" },
  ]).percent, 0);
});
test("empty, nullable and inverted ranges never create a fictional interval", () => {
  assert.equal(summary(project, []).percent, null);
  const missing = { ...project, start_date: null, end_date: null };
  assert.equal(summary(missing, []).reliable, false);
  const tasks = [{ start_date: "2026-01-01", due_date: null }];
  assert.equal(summary(missing, tasks).reliable, false);
  assert.equal(summary({ ...project, start_date: "2027-01-01" }, tasks).reliable, false);
  assert.equal(summary(missing, [{ ...tasks[0], due_date: "2026-04-01" }]).reliable, true);
});
