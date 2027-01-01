const fs = require('fs');
const path = require('path');
const schema = require('@jsonresume/schema');
const theme = require('../theme');
const baseResume = require('../resume.json');
const englishOverrides = require('../locales/en.json');

const rootDir = path.join(__dirname, '..');
const languageOutputs = {
  fr: 'index.html',
  en: 'en/index.html'
};
const localizedFields = {
  basics: ['label', 'summary'],
  work: ['position', 'summary', 'highlights'],
  volunteer: ['position', 'summary', 'highlights'],
  education: ['area', 'studyType'],
  awards: ['title', 'summary'],
  publications: ['name', 'summary'],
  skills: ['name', 'level'],
  languages: ['language', 'fluency'],
  interests: ['name', 'keywords'],
  references: ['reference']
};
const collectionNames = Object.keys(localizedFields).filter(name => name !== 'basics');

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

function hasOwn(value, field) {
  return Object.prototype.hasOwnProperty.call(value, field);
}

function assertAllowedFields(value, allowedFields, description) {
  const unknownFields = Object.keys(value).filter(field => !allowedFields.includes(field));

  if (unknownFields.length > 0) {
    throw new Error(`Unknown fields in ${description}: ${unknownFields.join(', ')}`);
  }
}

function assertUniqueIds(items, collection) {
  const ids = items.map(item => item.id);

  if (ids.some(id => !id)) {
    throw new Error(`Missing ID in ${collection}`);
  }

  if (new Set(ids).size !== ids.length) {
    throw new Error(`Duplicate ID in ${collection}`);
  }
}

function createLocalizedResume(base, overrides) {
  const resume = clone(base);

  collectionNames.forEach(collection => {
    assertUniqueIds(resume[collection] || [], collection);
  });

  if (!overrides) {
    return resume;
  }

  assertAllowedFields(overrides, ['basics', ...collectionNames], 'locale overrides');
  assertAllowedFields(overrides.basics || {}, localizedFields.basics, 'basics overrides');

  localizedFields.basics.forEach(field => {
    if (!overrides.basics || !hasOwn(overrides.basics, field)) {
      throw new Error(`Missing basics translation for ${field}`);
    }

    resume.basics[field] = clone(overrides.basics[field]);
  });

  collectionNames.forEach(collection => {
    const items = resume[collection] || [];
    const translations = overrides[collection] || [];
    assertUniqueIds(translations, collection);

    const itemIds = new Set(items.map(item => item.id));
    const translationsById = new Map(translations.map(item => [item.id, item]));
    const unknownIds = translations.filter(item => !itemIds.has(item.id)).map(item => item.id);

    if (unknownIds.length > 0) {
      throw new Error(`Unknown IDs in ${collection}: ${unknownIds.join(', ')}`);
    }

    resume[collection] = items.map(item => {
      const translation = translationsById.get(item.id);

      if (!translation) {
        throw new Error(`Missing ${collection} translation for ${item.id}`);
      }

      assertAllowedFields(translation, ['id', ...localizedFields[collection]], `${collection}(${item.id})`);

      const merged = clone(item);
      localizedFields[collection].forEach(field => {
        if (hasOwn(item, field) && !hasOwn(translation, field)) {
          throw new Error(`Missing ${collection} translation for ${item.id}.${field}`);
        }

        if (hasOwn(translation, field)) {
          merged[field] = clone(translation[field]);
        }
      });

      return merged;
    });
  });

  return resume;
}

function validateResume(resume) {
  return new Promise((resolve, reject) => {
    schema.validate(resume, (errors, valid) => {
      if (valid) {
        resolve();
        return;
      }

      const details = (errors || []).map(error => error.stack).join('\n');
      reject(new Error(`Résumé schema validation failed:\n${details}`));
    });
  });
}

async function build({ outputDir = rootDir } = {}) {
  const outputs = [];

  for (const [localeCode, relativeOutput] of Object.entries(languageOutputs)) {
    const overrides = localeCode === 'en' ? englishOverrides : undefined;
    const resume = createLocalizedResume(baseResume, overrides);
    await validateResume(resume);

    const html = theme.render(resume, localeCode);
    const destination = path.join(outputDir, relativeOutput);
    await fs.promises.mkdir(path.dirname(destination), { recursive: true });
    await fs.promises.writeFile(destination, html);
    outputs.push(destination);
  }

  return outputs;
}

if (require.main === module) {
  build()
    .then(outputs => {
      outputs.forEach(output => console.log(`Built ${path.relative(rootDir, output)}`));
    })
    .catch(error => {
      console.error(error);
      process.exitCode = 1;
    });
}

module.exports = {
  build,
  createLocalizedResume,
  validateResume,
  localizedFields,
  languageOutputs
};
