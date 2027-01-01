const baseUrl = 'https://mikaoelitiana.github.io';

module.exports = {
  fr: {
    code: 'fr',
    label: 'Français',
    path: '/',
    url: `${baseUrl}/`,
    dateFormat: 'MMM YYYY',
    publicationDateFormat: 'D MMMM YYYY',
    labels: {
      metaDescription: 'CV de Mika ANDRIANARIJAONA, développeur full-stack senior.',
      languageNavigation: 'Choix de la langue',
      about: 'À propos de moi',
      experience: 'Expérience',
      present: 'Présent',
      skills: 'Compétences',
      education: 'Formation',
      currentlyPursuing: 'En cours',
      awards: 'Distinctions',
      awardedOn: 'Obtenu le',
      volunteer: 'Volontariat',
      publications: 'Publications',
      publishedOn: 'Publié le',
      interests: "Centres d'intérêt",
      references: 'Références',
      languages: 'Langues',
      yearsMonths: (years, months) => `${years} ${years > 1 ? 'ans' : 'an'} ${months} mois`,
      months: months => `${months} mois`,
      years: years => `${years} ${years > 1 ? 'ans' : 'an'}`,
      days: days => `${days} ${days > 1 ? 'jours' : 'jour'}`,
      recentlyJoined: 'Rejoint récemment'
    },
    levels: {
      'débutant': { label: 'Débutant', className: 'beginner' },
      'intermédiaire': { label: 'Intermédiaire', className: 'intermediate' },
      'avancé': { label: 'Avancé', className: 'advanced' },
      'master': { label: 'Master', className: 'master' }
    }
  },
  en: {
    code: 'en',
    label: 'English',
    path: '/en/',
    url: `${baseUrl}/en/`,
    dateFormat: 'MMM YYYY',
    publicationDateFormat: 'D MMMM YYYY',
    labels: {
      metaDescription: 'Résumé of Mika ANDRIANARIJAONA, Senior Full-Stack Developer.',
      languageNavigation: 'Language selection',
      about: 'About me',
      experience: 'Experience',
      present: 'Present',
      skills: 'Skills',
      education: 'Education',
      currentlyPursuing: 'Currently pursuing',
      awards: 'Awards',
      awardedOn: 'Awarded on',
      volunteer: 'Volunteer Work',
      publications: 'Publications',
      publishedOn: 'Published on',
      interests: 'Interests',
      references: 'References',
      languages: 'Languages',
      yearsMonths: (years, months) => `${years} ${years === 1 ? 'year' : 'years'} ${months} ${months === 1 ? 'month' : 'months'}`,
      months: months => `${months} ${months === 1 ? 'month' : 'months'}`,
      years: years => `${years} ${years === 1 ? 'year' : 'years'}`,
      days: days => `${days} ${days === 1 ? 'day' : 'days'}`,
      recentlyJoined: 'Recently joined'
    },
    levels: {
      beginner: { label: 'Beginner', className: 'beginner' },
      intermediate: { label: 'Intermediate', className: 'intermediate' },
      advanced: { label: 'Advanced', className: 'advanced' },
      master: { label: 'Master', className: 'master' }
    }
  }
};
