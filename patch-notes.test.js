const test = require('node:test');
const assert = require('node:assert/strict');
const { latestPatch, parseChanges } = require('./script.js');

const stable = {
  project_id: 'NbWImbZv', version_type: 'release', status: 'listed',
  version_number: '1.4.2', date_published: '2026-09-22T18:06:02Z',
  game_versions: ['1.20.1'], loaders: ['fabric'], changelog: '## Changes:\n- Updated mods'
};

test('uses the newest listed stable release regardless of API ordering', () => {
  const newer = { ...stable, date_published: '2026-10-01', version_number: 'v1.5.0', game_versions: ['1.21'] };
  const future = { ...stable, date_published: '2026-11-01' };
  const result = latestPatch([stable, { ...future, version_type: 'alpha' }, newer,
    { ...future, status: 'unlisted' }, { ...future, version_type: 'beta' }]);
  assert.equal(result.version, 'v1.5.0');
  assert.equal(result.publishedDate, '2026-10-01');
  assert.equal(result.compatibility, 'Minecraft 1.21 · Fabric');
});

test('keeps categorized bullets and drops announcements, instructions and footers', () => {
  const groups = parseChanges([
    '### FOLLOW for news!', '- Join the community', 'For best experience turn Bonus Chest ON',
    '## Changes:', '### Mods Removed:', '\t- Example mod', '### Other:',
    '  - Updated **Distant Horizons**', '+ Fixed keybindings', '- Join our Discord!',
    '### Support', '- Send feedback', 'https://discord.gg/example'
  ].join('\r\n'));
  assert.deepEqual(groups, [
    { title: 'Mods Removed', items: ['Example mod'] },
    { title: 'Other', items: ['Updated Distant Horizons', 'Fixed keybindings'] }
  ]);
});

test('returns no replacement for an empty or unrecognized latest release', () => {
  assert.equal(latestPatch([]), null);
  for (const changelog of [null, '', '### News\n- Subscribe', '## Changes\n- <img src=x>']) {
    assert.equal(latestPatch([stable, { ...stable, date_published: '2026-10-01', changelog }]), null);
  }
});
