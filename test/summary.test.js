'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const { summarize, format } = require('../src/summary');

const todos = [
  { title: 'c', project: 'work', priority: 1, done: true },
  { title: 'b', project: 'work', priority: 2, done: false },
  { title: 'a', project: 'work', priority: 1 },
  { title: 'd', priority: 1, done: false },
];

test('summarize groups by project and counts done todos', () => {
  const summary = summarize(todos);
  assert.equal(summary.total, 4);
  assert.equal(summary.done, 1);
  assert.deepEqual(
    summary.projects.map(({ project, total, done }) => ({ project, total, done })),
    [
      { project: 'none', total: 1, done: 0 },
      { project: 'work', total: 3, done: 1 },
    ],
  );
});

test('summarize puts open todos first, then sorts by priority', () => {
  const work = summarize(todos).projects[1];
  assert.deepEqual(work.todos.map((todo) => todo.title), ['a', 'b', 'c']);
});

test('summarize does not change its input', () => {
  const before = structuredClone(todos);
  summarize(todos);
  assert.deepEqual(todos, before);
});

test('summarize accepts an empty list', () => {
  assert.deepEqual(summarize([]), { total: 0, done: 0, projects: [] });
});

test('format prints a readable summary', () => {
  assert.equal(
    format(summarize(todos)),
    '1 of 4 todos done\n\nnone (0/1)\n  [ ] d\n\nwork (1/3)\n  [ ] a\n  [ ] b\n  [x] c',
  );
});
