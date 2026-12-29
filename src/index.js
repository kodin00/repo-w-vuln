#!/usr/bin/env node
'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const axios = require('axios');
const minimist = require('minimist');
const { summarize, format } = require('./summary');

const DEFAULT_FILE = path.join(__dirname, '..', 'data', 'todos.json');
const USAGE = 'Usage: npm start -- [--file <path> | --url <url>] [--json] [--help]';

function parseArgs(argv) {
  const args = minimist(argv, {
    string: ['file', 'url'],
    boolean: ['json', 'help'],
    alias: { f: 'file', u: 'url', h: 'help' },
    default: { file: DEFAULT_FILE },
  });
  return { file: args.file, url: args.url, json: args.json, help: args.help };
}

async function loadTodos({ file, url }) {
  const todos = url
    ? (await axios.get(url, { timeout: 5000 })).data
    : JSON.parse(await fs.readFile(file, 'utf8'));
  if (!Array.isArray(todos)) throw new Error('Expected a JSON array of todos');
  return todos;
}

async function main(argv) {
  const options = parseArgs(argv);
  if (options.help) return USAGE;
  const summary = summarize(await loadTodos(options));
  return options.json ? JSON.stringify(summary, null, 2) : format(summary);
}

if (require.main === module) {
  main(process.argv.slice(2)).then(console.log, (error) => {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  });
}

module.exports = { parseArgs, loadTodos, main, DEFAULT_FILE };
