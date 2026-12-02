const fs = require('fs');
const path = require('path');

const buildDirectory = path.resolve(__dirname, '..', 'build');
const indexPath = path.join(buildDirectory, 'index.html');
const indexHtml = fs.readFileSync(indexPath, 'utf8');

const sectionPages = [
  {
    path: 'about',
    title: 'About | David Chicas',
    description: 'About David Chicas, a software developer in Newfoundland, Canada, including his work, interests, and technical skills.',
  },
  {
    path: 'projects',
    title: 'Projects | David Chicas',
    description: 'Selected software projects by David Chicas, including web applications, tools, and experiments.',
  },
  {
    path: 'contact',
    title: 'Contact | David Chicas',
    description: 'Get in touch with David Chicas about software development, projects, and collaboration.',
  },
];

const replaceRequired = (html, pattern, replacement) => {
  if (!pattern.test(html)) {
    throw new Error(`Unable to generate route metadata; expected ${pattern} in index.html.`);
  }

  return html.replace(pattern, replacement);
};

const createRouteHtml = ({ path: routePath, title, description }) => {
  const canonicalUrl = `https://davidchicas.dev/${routePath}/`;
  let html = indexHtml;
  html = replaceRequired(html, /<title>.*?<\/title>/, `<title>${title}</title>`);
  html = replaceRequired(
    html,
    /<meta name="description" content="[^"]*">/,
    `<meta name="description" content="${description}">`,
  );
  html = replaceRequired(
    html,
    /<link rel="canonical" href="[^"]*">/,
    `<link rel="canonical" href="${canonicalUrl}">`,
  );
  html = replaceRequired(
    html,
    /<meta property="og:url" content="[^"]*">/,
    `<meta property="og:url" content="${canonicalUrl}">`,
  );
  html = replaceRequired(
    html,
    /<meta property="og:title" content="[^"]*">/,
    `<meta property="og:title" content="${title}">`,
  );
  html = replaceRequired(
    html,
    /<meta property="og:description" content="[^"]*">/,
    `<meta property="og:description" content="${description}">`,
  );
  html = replaceRequired(
    html,
    /<meta name="twitter:title" content="[^"]*">/,
    `<meta name="twitter:title" content="${title}">`,
  );
  html = replaceRequired(
    html,
    /<meta name="twitter:description" content="[^"]*">/,
    `<meta name="twitter:description" content="${description}">`,
  );

  return html;
};

fs.copyFileSync(indexPath, path.join(buildDirectory, '404.html'));

for (const page of sectionPages) {
  const pageDirectory = path.join(buildDirectory, page.path);
  fs.mkdirSync(pageDirectory, { recursive: true });
  fs.writeFileSync(path.join(pageDirectory, 'index.html'), createRouteHtml(page));
}
