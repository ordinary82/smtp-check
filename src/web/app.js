const express = require('express');
const path = require('path');
const store = require('../db/store');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.get('/', (req, res) => {
  const checks = store.list(50);
  checks.forEach((c) => {
    try {
      c.dkim_parsed = JSON.parse(c.dkim_result);
    } catch {
      c.dkim_parsed = [];
    }
  });
  res.render('list', { checks });
});

app.get('/check/:id', (req, res) => {
  const check = store.getById(req.params.id);
  if (!check) return res.status(404).send('Check not found');

  try {
    check.dkim_parsed = JSON.parse(check.dkim_result);
  } catch {
    check.dkim_parsed = [];
  }
  try {
    check.spam_rules_parsed = JSON.parse(check.spam_rules);
  } catch {
    check.spam_rules_parsed = [];
  }

  res.render('detail', { check });
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

module.exports = app;
