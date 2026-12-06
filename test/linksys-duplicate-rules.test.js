const assert = require('node:assert/strict');
const test = require('node:test');
const parseImages = require('../test-support/device-parser');

test('Linksys E4200 and WRT1200AC resolve without duplicate rules', () => {
  const files = [
    'gluon-ffmuc-v2026.11.3-parker15-linksys-e4200-v2-viper-sysupgrade.bin',
    'gluon-ffmuc-v2026.11.3-parker15-linksys-wrt1200ac-sysupgrade.bin',
  ];
  const { images, diagnostics } = parseImages(files);
  assert.deepEqual(diagnostics, []);
  for (const [model, filename, revision] of [
    ['E4200', files[0], 'v2'],
    ['WRT1200AC', files[1], 'alle'],
  ]) {
    const matches = images.Linksys?.[model] || [];
    assert.equal(matches.length, 1, model);
    assert.equal(matches[0].location, `/sysupgrade/${filename}`);
    assert.equal(matches[0].revision, revision);
    assert.equal(matches[0].category, 'broken');
  }
});
