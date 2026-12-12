import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import n from '../lib.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.join(here, '..');
const libSource = readFileSync(path.join(root, 'lib.js'), 'utf8');
const pageSource = readFileSync(path.join(root, 'index.html'), 'utf8');

const near = (got, want, tol) => Math.abs(got - want) <= tol;

test('half the area sits to the left of the mean', () => {
  assert.ok(near(n.cdf(0), 0.5, 1e-6));
});

test('one standard deviation cuts off 84.13 percent', () => {
  assert.ok(near(n.cdf(1), 0.841345, 1e-5));
  assert.ok(near(n.cdf(-1), 0.158655, 1e-5));
  assert.ok(near(n.cdf(1.96), 0.975002, 1e-5));
});

test('the area between minus one and one is 68.27 percent', () => {
  assert.ok(near(n.between(-1, 1), 0.682689, 1e-5));
  assert.ok(near(n.between(-1.96, 1.96), 0.950004, 1e-5));
});

test('a reading of 75 in a 70 mean with spread 5 has z equal to one', () => {
  assert.ok(near(n.zScore(75, 70, 5), 1, 1e-12));
  assert.ok(near(n.zScore(60, 70, 5), -2, 1e-12));
});

test('ninety five percent of the area is cut off at 1.96', () => {
  assert.ok(near(n.inverse(0.975), 1.959964, 1e-4));
  assert.ok(near(n.inverse(0.5), 0, 1e-6));
  assert.ok(near(n.inverse(0.841345), 1, 1e-4));
});

test('the inverse and the curve undo each other', () => {
  [0.05, 0.25, 0.5, 0.8, 0.99].forEach((p) => {
    assert.ok(near(n.cdf(n.inverse(p)), p, 1e-6), String(p));
  });
});

test('an area gives back the reading that cuts it off', () => {
  const r = n.valueForArea(0.9, 70, 5);
  assert.ok(near(r.z, 1.281552, 1e-4));
  assert.ok(near(r.x, 76.40776, 1e-4));
});

test('the common table carries the areas the syllabus quotes', () => {
  const rows = n.commonTable();
  assert.equal(rows.length, n.common.length);
  const at196 = rows.filter((r) => r.z === 1.96)[0];
  assert.ok(near(at196.left, 0.975, 1e-5));
  assert.ok(near(at196.within, 0.95, 1e-5));
  const at3 = rows.filter((r) => r.z === 3)[0];
  assert.ok(near(at3.within, 0.9973, 1e-4));
});

test('every refusal carries its Arabic message', () => {
  assert.throws(() => n.zScore(70, 70, 0), /الانحراف المعياري لازم يكون أكبر من صفر/);
  assert.throws(() => n.inverse(0), /المساحة لازم تكون بين صفر وواحد/);
  assert.throws(() => n.inverse(1), /المساحة لازم تكون بين صفر وواحد/);
  assert.throws(() => n.between(2, 1), /الحد التاني لازم يكون أكبر من الأول/);
  assert.throws(() => n.valueForArea(0.5, 70, -1), /الانحراف المعياري لازم يكون أكبر من صفر/);
  assert.throws(() => n.cdf('x'), /القيمة لازم تكون رقم/);
});

test('the library works in a bare context with no module object', () => {
  const sandbox = {};
  vm.createContext(sandbox);
  vm.runInContext(libSource, sandbox);
  assert.ok(sandbox.Normal);
  assert.ok(near(sandbox.Normal.cdf(2), 0.97725, 1e-5));
});

test('the page loads the same library the tests run', () => {
  const tags = pageSource.match(/<script src="lib\.js[^"]*"><\/script>/g) || [];
  assert.equal(tags.length, 1);
  assert.ok(pageSource.includes('Normal.cdf'));
  assert.ok(pageSource.includes('Normal.between'));
  assert.ok(pageSource.includes('Normal.zScore'));
  assert.ok(pageSource.includes('Normal.valueForArea'));
  assert.ok(pageSource.includes('Normal.commonTable'));
  assert.ok(!/0\.3275911/.test(pageSource), 'the page must not carry its own copy of the error function');
  assert.ok(/[\u0600-\u06FF]/.test(libSource), 'the messages the page shows are Arabic');
});
