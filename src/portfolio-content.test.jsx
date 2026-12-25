import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import Projects from './components/Projects';
import { renderToStaticMarkup } from 'react-dom/server';
import Experience from './components/Experience';
import PaperView from './components/PaperView';
import ProjectCard from './components/ProjectCard';
import projectsData from './data/projects.json';
import { useParams } from 'react-router-dom';

jest.mock('react-router-dom', () => ({
  useNavigate: () => jest.fn(),
  useParams: jest.fn()
}), { virtual: true });

jest.mock('framer-motion', () => {
  const React = require('react');
  const motionProps = new Set([
    'animate', 'exit', 'initial', 'layout', 'transition', 'viewport', 'whileHover', 'whileInView'
  ]);

  return {
    AnimatePresence: ({ children }) => children,
    motion: new Proxy({}, {
      get: (_, tag) => ({ children, ...props }) => {
        const domProps = Object.fromEntries(
          Object.entries(props).filter(([name]) => !motionProps.has(name))
        );
        return React.createElement(tag, domProps, children);
      }
    })
  };
});

const render = (element) => {
  document.body.innerHTML = renderToStaticMarkup(element);
  return document.body;
};

const tsunamiManuscriptTitle = 'Probabilistic Hierarchical Modeling of Tsunami Arrival-Time Differences';
const tsunamiDashboardTitle = 'PacificVis 2027: Tsunami Timing';
const tsunamiRepository = 'https://github.com/sardorsob/PacificVis-Tsunami-Warning';

afterEach(() => {
  document.body.innerHTML = '';
});

test('includes the completed Pacific Dataviz Challenge: Water & Energy project', () => {
  const project = projectsData.projects.find(
    ({ title }) => title === 'Pacific Dataviz Challenge: Water & Energy'
  );

  expect(project).toEqual(expect.objectContaining({
    year: '2026',
    link: 'https://pacific-climate-gap-atlas-app.vercel.app/?view=overview',
    github: 'https://github.com/sardorsob/Pacific-Resource-Map'
  }));
  expect(project).not.toHaveProperty('screenshot');
});

test('orders active projects and gives each one its GitHub repository', () => {
  const visibleProjects = projectsData.projects.filter(({ hidden }) => !hidden);
  const visibleTitles = visibleProjects.map(({ title }) => title);

  expect(visibleTitles).toEqual([
    'Reading the Corn Belt',
    'Wildfire Property Intelligence',
    'Probabilistic Hurricane Track Forecasting',
    tsunamiManuscriptTitle,
    'Pacific Dataviz Challenge: Water & Energy',
    tsunamiDashboardTitle,
    'Uncertain Transit Access',
    'Fluvial Seismology',
    'PyEnvSeis',
    'SeisSlate'
  ]);
  expect(Object.fromEntries(
    visibleProjects.map(({ title, github }) => [title, github])
  )).toEqual({
    'Reading the Corn Belt': 'https://github.com/sardorsob/Nafsi-Corn-Belt-Modeling',
    'Wildfire Property Intelligence': 'https://github.com/sardorsob/Wildfire-Property-Intelligence',
    'Probabilistic Hurricane Track Forecasting': 'https://github.com/sardorsob/Probabilistic-Storm-Tracks',
    [tsunamiManuscriptTitle]: tsunamiRepository,
    'Pacific Dataviz Challenge: Water & Energy': 'https://github.com/sardorsob/Pacific-Resource-Map',
    [tsunamiDashboardTitle]: tsunamiRepository,
    'Uncertain Transit Access': 'https://github.com/sardorsob/Uncertain-Transit-Access',
    'Fluvial Seismology': 'https://github.com/sardorsob/Mora-Fluvial-Analysis',
    'PyEnvSeis': 'https://github.com/sardorsob/PyEnvSeis',
    'SeisSlate': 'https://github.com/sardorsob/SeisSlate'
  });
  expect(projectsData.projects.every(
    (project) => !('screenshot' in project) && !('image' in project)
  )).toBe(true);
});

test('renders the project GitHub link with its icon', () => {
  const project = {
    title: 'Pacific Dataviz Challenge: Water & Energy',
    description: 'A concise project description.',
    tags: ['Climate Data'],
    link: 'https://pacific-climate-gap-atlas-app.vercel.app/?view=overview',
    github: 'https://github.com/sardorsob/Pacific-Resource-Map'
  };

  const page = render(<ProjectCard project={project} />);
  const githubLink = page.querySelector(`a[href="${project.github}"]`);

  expect(page.querySelector('img')).toBeNull();
  expect(page.querySelector(`a[href="${project.link}"]`)).not.toBeNull();
  expect(githubLink).not.toBeNull();
  expect(githubLink?.querySelector('svg')).not.toBeNull();
  expect(githubLink?.textContent).toContain('GitHub');
});

test('keeps project summaries compact with full details and real paper links available', () => {
  const project = {
    title: 'A modeling project',
    summary: 'A brief overview.',
    description: 'The complete methodology and results.',
    tags: ['Python', 'Bayesian', 'Spatial', 'Remote Sensing'],
    slug: 'modeling-project',
    pdf: '/modeling-project.pdf',
    github: 'https://github.com/example/modeling'
  };
  const page = render(<ProjectCard project={project} />);

  expect(page.querySelector('.project-summary')?.textContent).toBe(project.summary);
  expect(page.querySelectorAll('.project-preview-tags .tech-tag')).toHaveLength(3);
  expect(page.querySelector('details')?.hasAttribute('open')).toBe(false);
  expect(page.querySelector('details p')?.textContent).toBe(project.description);
  expect(page.querySelector('details')?.textContent).toContain('Remote Sensing');
  expect(page.querySelector('a[href="/papers/modeling-project"]')).not.toBeNull();
});

test('pairs research tools with their examples or guide, GitHub links and expandable details', () => {
  const page = render(<Projects />);
  const research = page.querySelector('[aria-labelledby="projects-research"]');
  const cards = [...research.querySelectorAll('.projects-grid .project-card--repository')];
  expect(cards).toHaveLength(3);
  expect([...research.querySelectorAll('a')].map(link => link.href)).toEqual([
    'https://github.com/sardorsob/Mora-Fluvial-Analysis',
    'https://sardorsob.github.io/PyEnvSeis/',
    'https://github.com/sardorsob/PyEnvSeis',
    'https://sardorsob.github.io/SeisSlate/',
    'https://github.com/sardorsob/SeisSlate'
  ]);
  expect(cards[1].querySelector('a').textContent.trim()).toBe('Interactive examples');
  expect(cards[2].querySelector('a').textContent.trim()).toBe('User guide');
  expect(research.querySelector('.project-preview-tags')).toBeNull();

  for (const card of cards) {
    const title = card.querySelector('h4').textContent;
    const project = projectsData.projects.find(project => project.title === title);
    const details = card.querySelector('details');
    const toggle = details?.querySelector('summary');

    expect(card.querySelector('.project-summary')?.textContent).toBe(project.summary);
    expect(details?.querySelector('p')?.textContent).toBe(project.description);
    expect(toggle?.textContent).toBe('More details');
    expect(details.open).toBe(false);
    toggle.click();
    expect(details.open).toBe(true);
    toggle.click();
    expect(details.open).toBe(false);
  }
});

test('lists the Mount Rainier geohazard data science role', () => {
  const page = render(<Experience />);
  const heading = [...page.querySelectorAll('h3')].find(
    (element) => element.textContent === 'Geohazard Data Science Intern'
  );
  const entry = heading?.closest('.experience-item');

  expect(entry?.querySelector('.company')?.textContent).toBe(
    'U.S. Department of the Interior — National Park Service'
  );
  expect(entry?.querySelector('.location')?.textContent).toBe(
    'Mount Rainier National Park, Longmire, WA'
  );
  expect(entry?.querySelector('.period')?.textContent).toBe('Sep 2026 - Present');
  expect(entry?.querySelectorAll('.experience-bullets li')).toHaveLength(3);
  expect(entry?.textContent).toContain('1D CNN');
  expect(entry?.textContent).toContain('provisional arrival marks');
});

test('shows and hides the remaining bullets independently for each role', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  const buttons = () => container.querySelectorAll('.expand-button');
  const details = index => document.getElementById(buttons()[index].getAttribute('aria-controls'));
  try {
    act(() => root.render(<Experience />));
    expect(details(0).hidden).toBe(true);
    expect(buttons()[0].getAttribute('aria-expanded')).toBe('false');
    act(() => buttons()[0].click());
    expect(details(0).hidden).toBe(false);
    expect(buttons()[0].getAttribute('aria-expanded')).toBe('true');
    expect(buttons()[0].textContent).toBe('Show Less');
    expect(details(1).hidden).toBe(true);
    act(() => buttons()[1].click());
    act(() => buttons()[0].click());
    expect(details(0).hidden).toBe(true);
    expect(buttons()[0].textContent).toBe('Show More');
    expect(details(1).hidden).toBe(false);
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});

test('groups visible project cards under their portfolio sections', () => {
  const page = render(<Projects />);
  const groups = [...page.querySelectorAll('.project-group')];

  expect(groups.map(group => group.querySelector('h3')?.textContent)).toEqual([
    'Probabilistic Modeling', 'Maps & Visual Stories', 'Research'
  ]);
  expect(groups.map(group => [...group.querySelectorAll('.project-card h4')]
    .map(heading => heading.textContent))).toEqual([
    ['Reading the Corn Belt', 'Wildfire Property Intelligence',
      'Probabilistic Hurricane Track Forecasting', tsunamiManuscriptTitle],
    ['Pacific Dataviz Challenge: Water & Energy', tsunamiDashboardTitle, 'Uncertain Transit Access'],
    ['Fluvial Seismology', 'PyEnvSeis', 'SeisSlate']
  ]);
  expect(page.textContent).not.toContain('Chronic Kidney Disease Prediction');
  expect(page.textContent).not.toContain('Neural Regime Shift');
});

test('gives the tsunami manuscript and dashboard separate statuses, copy, and links', () => {
  const page = render(<Projects />);
  const headings = [...page.querySelectorAll('.project-card h4')];
  const manuscript = headings.find(heading => heading.textContent === tsunamiManuscriptTitle)
    ?.closest('.project-card');
  const dashboard = headings.find(heading => heading.textContent === tsunamiDashboardTitle)
    ?.closest('.project-card');
  const links = card => [...card.querySelectorAll('a')].map(link => link.getAttribute('href'));

  expect(manuscript?.querySelector('.project-card-meta')?.textContent).toBe('Manuscript');
  expect(dashboard?.querySelector('.project-card-meta')?.textContent).toBe('Interactive atlas');
  expect(links(manuscript)).toEqual(['/papers/tsunami-timing', tsunamiRepository]);
  expect(links(dashboard)).toEqual(['https://tsunami-propagation-explorer.vercel.app/?view=events', tsunamiRepository]);
  expect(dashboard.querySelector('a').textContent.trim()).toBe('Explore atlas');

  for (const selector of ['.project-summary', 'details p']) {
    const manuscriptCopy = manuscript.querySelector(selector)?.textContent;
    const dashboardCopy = dashboard.querySelector(selector)?.textContent;
    expect(manuscriptCopy).toBeTruthy();
    expect(dashboardCopy).toBeTruthy();
    expect(manuscriptCopy).not.toBe(dashboardCopy);
  }
});

test('keeps hidden projects out of the paper reader', () => {
  useParams.mockReturnValueOnce({ slug: 'bayesian-eeg-change-point' });
  const page = render(<PaperView />);
  expect(page.querySelector('iframe')).toBeNull();
  expect(page.querySelector('.paper-not-found')).not.toBeNull();
});

test('opens the tsunami manuscript in the paper reader with a direct PDF link', () => {
  useParams.mockReturnValueOnce({ slug: 'tsunami-timing' });
  const page = render(<PaperView />);
  const paperPath = '/projects/Tsunami_Arrival_Time_Differences.pdf';

  expect(page.querySelector('.paper-view h2')?.textContent).toBe(tsunamiManuscriptTitle);
  expect(page.querySelector('.paper-meta p')?.textContent).toBe('Manuscript');
  expect(page.querySelector('iframe')?.getAttribute('src')).toBe(paperPath);
  expect(page.querySelector(`a[href="${paperPath}"]`)?.textContent).toBe('Open PDF');
});

test('filters cards across sections and hides sections without matches', () => {
  global.IS_REACT_ACT_ENVIRONMENT = true;
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  try {
    act(() => root.render(<Projects />));
    const selectFilter = label => {
      const button = [...container.querySelectorAll('button')]
        .find(button => button.textContent === label);
      act(() => button.click());
    };
    const cardTitles = () => [...container.querySelectorAll('.project-card h4')]
      .map(heading => heading.textContent);

    selectFilter('Bayesian');
    expect([...container.querySelectorAll('.project-group > h3')]
      .map(heading => heading.textContent)).toEqual([
      'Probabilistic Modeling', 'Maps & Visual Stories'
    ]);
    expect(cardTitles()).toContain('Uncertain Transit Access');
    expect(cardTitles()).toContain('Reading the Corn Belt');
    expect(cardTitles()).toContain(tsunamiManuscriptTitle);
    expect(cardTitles()).not.toContain(tsunamiDashboardTitle);
    expect(cardTitles()).not.toContain('Pacific Dataviz Challenge: Water & Energy');
    expect(cardTitles()).not.toContain('Fluvial Seismology');

    selectFilter('Visualization');
    expect(cardTitles()).toContain(tsunamiDashboardTitle);
    expect(cardTitles()).not.toContain(tsunamiManuscriptTitle);

    selectFilter('All');
    expect(cardTitles()).toHaveLength(10);
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
