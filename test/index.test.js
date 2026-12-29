'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { parseArgs, loadTodos, main, DEFAULT_FILE } = require('../src/index');

// Reach the local test server directly, also on machines that set a proxy.
process.env.NO_PROXY = process.env.no_proxy = '127.0.0.1';

const todos = [{ title: 'Remote todo', project: 'web', priority: 1, done: true }];

async function startServer(t) {
  const server = http.createServer((req, res) => {
    const routes = { '/todos.json': todos, '/object.json': { todos } };
    const body = routes[req.url];
    res.writeHead(body ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(body || { error: 'not found' }));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  t.after(() => {
    server.close();
    server.closeAllConnections();
  });
  return `http://127.0.0.1:${server.address().port}`;
}

test('parseArgs uses the local file by default', () => {
  const expected = { file: DEFAULT_FILE, url: undefined, json: false, help: false };
  assert.deepEqual(parseArgs([]), expected);
});

test('parseArgs reads long and short options', () => {
  const long = parseArgs(['--url', 'http://localhost/todos.json', '--json']);
  assert.equal(long.url, 'http://localhost/todos.json');
  assert.equal(long.json, true);
  assert.equal(parseArgs(['-u', 'http://localhost/a']).url, 'http://localhost/a');
  assert.equal(parseArgs(['--file=123']).file, '123');
  assert.equal(parseArgs(['-h']).help, true);
});

test('loadTodos reads the default file', async () => {
  const loaded = await loadTodos(parseArgs([]));
  assert.equal(loaded.length, 6);
});

test('loadTodos loads todos from a URL', async (t) => {
  const base = await startServer(t);
  assert.deepEqual(await loadTodos({ url: `${base}/todos.json` }), todos);
});

test('loadTodos rejects an HTTP error', async (t) => {
  const base = await startServer(t);
  await assert.rejects(loadTodos({ url: `${base}/missing.json` }), (error) => {
    assert.equal(error.response.status, 404);
    return true;
  });
});

test('loadTodos rejects JSON that is not an array', async (t) => {
  const base = await startServer(t);
  await assert.rejects(loadTodos({ url: `${base}/object.json` }), /Expected a JSON array/);
});

test('main prints text or JSON for a URL', async (t) => {
  const url = `${await startServer(t)}/todos.json`;
  assert.equal(await main(['--url', url]), '1 of 1 todos done\n\nweb (1/1)\n  [x] Remote todo');
  assert.equal(JSON.parse(await main(['--url', url, '--json'])).total, 1);
});
