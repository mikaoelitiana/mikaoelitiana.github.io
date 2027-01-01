const fs = require('fs');
const path = require('path');
const Handlebars = require('handlebars');
const gravatar = require('gravatar');
const _ = require('underscore');
const moment = require('moment');
const locales = require('./locales');

const css = fs.readFileSync(path.join(__dirname, 'assets/css/theme.css'), 'utf8');
const template = fs.readFileSync(path.join(__dirname, 'resume.template'), 'utf8');

function hasEmail(resume) {
  return Boolean(resume.basics && resume.basics.email);
}

function getNetwork(profiles, networkName) {
  return _.find(profiles, profile => profile.network.toLowerCase() === networkName);
}

function getUrlFromUsername(site, username) {
  const urlMap = {
    github: 'github.com',
    gitlab: 'gitlab.com',
    twitter: 'twitter.com',
    soundcloud: 'soundcloud.com',
    pinterest: 'pinterest.com',
    vimeo: 'vimeo.com',
    behance: 'behance.net',
    codepen: 'codepen.io',
    foursquare: 'foursquare.com',
    reddit: 'reddit.com',
    spotify: 'spotify.com',
    dribble: 'dribbble.com',
    dribbble: 'dribbble.com',
    facebook: 'facebook.com',
    angellist: 'angel.co',
    bitbucket: 'bitbucket.org'
  };

  site = site.toLowerCase();

  if (!username || !urlMap[site]) {
    return undefined;
  }

  switch (site) {
    case 'skype':
      return `skype:${username}?call`;
    case 'reddit':
    case 'spotify':
      return `//open.${urlMap[site]}/user/${username}`;
    default:
      return `//${urlMap[site]}/${username}`;
  }
}

function parseDate(value) {
  const [year, month = 1, day = 1] = value.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

function formatDate(value, locale, format = locale.dateFormat) {
  return moment.utc(parseDate(value)).locale(locale.code).format(format);
}

function humanizeDuration(startDate, endDate, didLeaveCompany, labels) {
  const duration = moment.duration(endDate.getTime() - startDate.getTime());
  const days = duration.days();
  const months = duration.months();
  const years = duration.years();

  if (months && years) {
    return labels.yearsMonths(years, months);
  }

  if (months) {
    return labels.months(months);
  }

  if (years) {
    return labels.years(years);
  }

  if (didLeaveCompany) {
    return labels.days(days);
  }

  return labels.recentlyJoined;
}

function localizeSkills(skills, locale) {
  const sortOrder = {
    master: 1,
    advanced: 2,
    intermediate: 3,
    beginner: 4
  };

  skills.forEach(skill => {
    if (!skill.level) {
      return;
    }

    const level = locale.levels[skill.level.trim().toLowerCase()];

    if (!level) {
      throw new Error(`Unknown skill level "${skill.level}" for locale "${locale.code}"`);
    }

    skill.level = level.label;
    skill.skill_class = level.className;
  });

  return _.sortBy(skills, skill => sortOrder[skill.skill_class] || 99);
}

function render(resume, localeCode = 'fr') {
  const locale = locales[localeCode];

  if (!locale) {
    throw new Error(`Unsupported locale: ${localeCode}`);
  }

  resume = JSON.parse(JSON.stringify(resume));

  const profiles = resume.basics.profiles || [];
  const socialSites = [
    'github', 'linkedin', 'stackoverflow', 'twitter', 'soundcloud',
    'pinterest', 'vimeo', 'behance', 'codepen', 'foursquare', 'reddit',
    'spotify', 'dribble', 'dribbble', 'facebook', 'angellist', 'bitbucket',
    'skype'
  ];

  if (!resume.basics.picture && hasEmail(resume)) {
    resume.basics.picture = gravatar.url(resume.basics.email.replace('(at)', '@'), {
      s: '100',
      r: 'pg',
      d: 'mm'
    });
  }

  if (resume.languages) {
    resume.basics.languages = _.pluck(resume.languages, 'language').join(', ');
  }

  resume.work.forEach(work => {
    const startDate = work.startDate ? parseDate(work.startDate) : null;
    const endDate = work.endDate ? parseDate(work.endDate) : null;

    if (startDate) {
      work.startDate = formatDate(work.startDate, locale);
      work.duration = humanizeDuration(startDate, endDate || new Date(), Boolean(endDate), locale.labels);
    }

    if (endDate) {
      work.endDate = formatDate(work.endDate, locale);
    }
  });

  resume.skills = localizeSkills(resume.skills, locale);

  resume.education.forEach(education => {
    ['startDate', 'endDate'].forEach(field => {
      if (education[field]) {
        education[field] = formatDate(education[field], locale);
      }
    });
  });

  resume.awards.forEach(award => {
    if (award.date) {
      award.date = formatDate(award.date, locale);
    }
  });

  resume.publications.forEach(publication => {
    if (publication.releaseDate) {
      publication.releaseDate = formatDate(publication.releaseDate, locale, locale.publicationDateFormat);
    }
  });

  resume.volunteer.forEach(volunteer => {
    ['startDate', 'endDate'].forEach(field => {
      if (volunteer[field]) {
        volunteer[field] = formatDate(volunteer[field], locale);
      }
    });
  });

  socialSites.forEach(site => {
    const socialAccount = getNetwork(profiles, site);

    if (socialAccount) {
      resume.basics[`${site}_url`] = getUrlFromUsername(site, socialAccount.username) || socialAccount.url;
    }
  });

  const handlebars = Handlebars.create();
  handlebars.registerHelper('toClassName', text => text.toLowerCase().replace(/ /g, '-'));

  const languageLinks = Object.values(locales).map(item => ({
    code: item.code,
    label: item.label,
    path: item.path,
    current: item.code === locale.code
  }));
  const alternateLinks = Object.values(locales).map(item => ({
    code: item.code,
    url: item.url
  }));
  alternateLinks.push({ code: 'x-default', url: locales.fr.url });

  return handlebars.compile(template)({
    css,
    resume,
    labels: locale.labels,
    localeCode: locale.code,
    canonicalUrl: locale.url,
    languageLinks,
    alternateLinks
  });
}

module.exports = { render };
