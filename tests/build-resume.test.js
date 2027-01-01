const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const os = require('os');
const path = require('path');
const baseResume = require('../resume.json');
const englishOverrides = require('../locales/en.json');
const theme = require('../theme');
const {
  build,
  createLocalizedResume,
  validateResume
} = require('../scripts/build-resume');

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

test('English overrides translate content without changing shared fields', () => {
  const localized = createLocalizedResume(baseResume, englishOverrides);

  assert.equal(localized.basics.label, 'Senior Full-Stack Developer');
  assert.equal(localized.work[0].position, 'Senior Software Engineer');
  assert.equal(localized.work[0].company, baseResume.work[0].company);
  assert.equal(localized.work[0].startDate, baseResume.work[0].startDate);
  assert.equal(localized.skills[0].level, 'Advanced');
  assert.equal(baseResume.work[0].position, 'Ingénieur logiciel senior');
});

test('locale merging rejects missing and unknown translation IDs', () => {
  const missing = clone(englishOverrides);
  missing.work = missing.work.filter(item => item.id !== 'isentroniq');
  assert.throws(
    () => createLocalizedResume(baseResume, missing),
    /Missing work translation for isentroniq/
  );

  const unknown = clone(englishOverrides);
  unknown.work[0].id = 'unknown';
  assert.throws(
    () => createLocalizedResume(baseResume, unknown),
    /Unknown IDs in work: unknown/
  );
});

test('locale merging rejects overrides of shared fields', () => {
  const overrides = clone(englishOverrides);
  overrides.work[0].startDate = '2020-01';

  assert.throws(
    () => createLocalizedResume(baseResume, overrides),
    /Unknown fields in work\(isentroniq\): startDate/
  );
});

test('theme renders localized metadata, labels, and language navigation', () => {
  const french = theme.render(createLocalizedResume(baseResume));
  const english = theme.render(createLocalizedResume(baseResume, englishOverrides), 'en');

  assert.match(french, /<html lang="fr">/);
  assert.match(french, /<span class="title">Compétences<\/span>/);
  assert.match(french, /href="\/en\/" hreflang="en"/);
  assert.match(french, /hreflang="en" href="https:\/\/mikaoelitiana.github.io\/en\/"/);

  assert.match(english, /<html lang="en">/);
  assert.match(english, /<span class="title">Skills<\/span>/);
  assert.match(english, />Senior Software Engineer</);
  assert.match(english, /href="\/" hreflang="fr"/);
  assert.match(english, /rel="canonical" href="https:\/\/mikaoelitiana.github.io\/en\/"/);
  assert.doesNotMatch(english, /<span class="title">Compétences<\/span>/);
  assert.equal(baseResume.work[0].position, 'Ingénieur logiciel senior');
});

test('both localized résumés satisfy the JSON Resume schema', async () => {
  await validateResume(createLocalizedResume(baseResume));
  await validateResume(createLocalizedResume(baseResume, englishOverrides));
});

test('build writes French and English pages', async t => {
  const outputDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'resume-build-'));
  t.after(() => fs.promises.rm(outputDir, { recursive: true, force: true }));

  const outputs = await build({ outputDir });
  assert.equal(outputs.length, 2);

  const french = await fs.promises.readFile(path.join(outputDir, 'index.html'), 'utf8');
  const english = await fs.promises.readFile(path.join(outputDir, 'en/index.html'), 'utf8');

  assert.match(french, /<html lang="fr">/);
  assert.match(english, /<html lang="en">/);
  assert.match(english, /Software design and development\./);
  assert.ok(french.length > 1000);
  assert.ok(english.length > 1000);
});
