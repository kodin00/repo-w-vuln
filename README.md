Classification: PUBLIC

# repo-w-vuln

A small Node.js command line app that prints a summary of a todo list, grouped by project.

**The dependencies are old on purpose.** This repository is a test target for tools that find
packages with known advisories and upgrade them. Do not use it in production, and do not copy its
dependency versions.

## Run

Needs Node.js 22 or newer.

```sh
npm ci
npm start                                               # data/todos.json
npm start -- --file path/to/todos.json                  # another local file
npm start -- --url http://localhost:8080/todos.json     # a JSON URL
npm start -- --json                                     # JSON output
```

A todo looks like this; only `title` is required:

```json
{ "title": "Buy bread", "project": "home", "priority": 3, "done": false }
```

## Test

```sh
npm test
```

The tests need no internet access. They must also pass after the dependencies are upgraded.
