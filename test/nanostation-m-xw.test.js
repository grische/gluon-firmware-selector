const assert = require('node:assert/strict');
const test = require('node:test');
const parseImages = require('../test-support/device-parser');

test('NanoStation M XW firmware is selectable', () => {
  const filename = 'gluon-ffmuc-v2026.11.3-parker15-ubiquiti-nanostation-m-xw-sysupgrade.bin';
  const { images, diagnostics } = parseImages([filename]);
  assert.deepEqual(diagnostics, []);
  const matches = images.Ubiquiti?.NanoStation || [];
  assert.equal(matches.length, 1);
  assert.equal(matches[0].location, `/sysupgrade/${filename}`);
  assert.equal(matches[0].revision, 'M XW');
  assert.equal(matches[0].category, 'recommended');
});
