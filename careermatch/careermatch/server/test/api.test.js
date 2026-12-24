const test = require('node:test');
const assert = require('node:assert');
const mongoose = require('mongoose');
const User = require('../models/User');
const App = require('../models/Application');
const Resume = require('../models/Resume');

// Database calls are replaced with in-memory fakes, so MongoDB is not needed
const users = [], apps = [];
const match = (d, q) => Object.entries(q).every(([k, v]) => String(d[k]) === String(v));
User.findOne = async (q) => users.find((u) => match(u, q));
User.create = async (d) => { const u = { _id: new mongoose.Types.ObjectId(), ...d }; users.push(u); return u; };
App.create = async (d) => { const a = new App(d); await a.validate(); a.save = async () => a; apps.push(a); return a; };
App.findOne = async (q) => apps.find((a) => match(a, q));
App.findOneAndUpdate = async (q, u) => { const a = apps.find((x) => match(x, q)); if (a) a.set(u); return a; };
let file;
Resume.findOneAndUpdate = async (q, d) => { file = d; };
Resume.findOne = async () => file;

process.env.MONGO_URI = 'fake';
process.env.JWT_SECRET = 'test';
process.env.PORT = '5099';
process.env.GEMINI_API_KEY = '';
process.env.BREVO_API_KEY = '';
mongoose.connect = async () => {};
require('../index');

const call = (path, method, body, token) => fetch('http://localhost:5099/api' + path, {
  method,
  headers: {
    ...(!(body instanceof FormData) && { 'Content-Type': 'application/json' }),
    ...(token && { Authorization: `Bearer ${token}` }),
  },
  body: body instanceof FormData ? body : body && JSON.stringify(body),
});

test('register, login, add, update and resume upload', async (t) => {
  t.after(() => setImmediate(() => process.exit()));
  const account = { name: 'A', email: 'a@x.com', password: 'password1' };
  const { token } = await (await call('/auth/register', 'POST', account)).json();
  assert.equal((await call('/auth/login', 'POST', { ...account, password: 'wrong' })).status, 401);
  assert.equal((await call('/applications', 'GET')).status, 401);

  const added = await (await call('/applications', 'POST', { company: 'Acme', role: 'Dev' }, token)).json();
  const url = `/applications/${added._id}`;
  const updated = await (await call(url, 'PUT', { status: 'Interview' }, token)).json();
  assert.equal(updated.reachedInterview, true);

  const form = (content) => { const f = new FormData(); f.append('resume', new Blob([content]), 'cv.pdf'); return f; };
  assert.equal((await call(`${url}/resume`, 'POST', form('not a pdf'), token)).status, 400);
  assert.equal((await call(`${url}/resume`, 'POST', form('%PDF-1.4 test'), token)).status, 200);
  assert.equal((await call(`${url}/match`, 'POST', { jobDescription: 'React developer '.repeat(5) }, token)).status, 503);
});
