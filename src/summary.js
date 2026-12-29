'use strict';

const _ = require('lodash');

// Groups todos by project. Open todos come first, then lower priority numbers.
function summarize(todos) {
  const groups = _.groupBy(todos, (todo) => todo.project || 'none');
  const projects = _.map(groups, (items, project) => ({
    project,
    total: items.length,
    done: _.filter(items, 'done').length,
    todos: _.orderBy(items, [(todo) => Boolean(todo.done), 'priority', 'title']),
  }));
  return {
    total: todos.length,
    done: _.sumBy(projects, 'done'),
    projects: _.sortBy(projects, 'project'),
  };
}

function format(summary) {
  const lines = [`${summary.done} of ${summary.total} todos done`];
  for (const group of summary.projects) {
    lines.push('', `${group.project} (${group.done}/${group.total})`);
    for (const todo of group.todos) {
      lines.push(`  [${todo.done ? 'x' : ' '}] ${todo.title}`);
    }
  }
  return lines.join('\n');
}

module.exports = { summarize, format };
