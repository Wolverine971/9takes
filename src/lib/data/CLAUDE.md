<!-- src/lib/data/CLAUDE.md -->

# Data files

- `scenarioQuestions.json` is ordered; a released scenario's `key` is permanent; `"hold": true` skips one.
  The daily cron releases the next one a week after the last, so nothing needs scheduling. A scenario is one
  specific moment that stops right before the response, with no obvious villain, readable in a text preview.
- `questionTaxonomy.json`: each topic's one-line scope is read literally by the classifier (Jev). Rows in
  `question_categories` without `topic_key` are the retired legacy tree.
