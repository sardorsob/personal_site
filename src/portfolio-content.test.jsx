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
    'Pacific Dataviz Challenge: Water & Energy',
    'PacificVis 2027: Tsunami Timing',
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
    'Pacific Dataviz Challenge: Water & Energy': 'https://github.com/sardorsob/Pacific-Resource-Map',
    'PacificVis 2027: Tsunami Timing': 'https://github.com/sardorsob/PacificVis-Tsunami-Warning',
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

test('presents the three research projects as compact cards with GitHub links', () => {
  const page = render(<Projects />);
  const research = page.querySelector('[aria-labelledby="projects-research"]');
  expect(research.querySelectorAll('.projects-grid .project-card--repository')).toHaveLength(3);
  expect([...research.querySelectorAll('a')].map(link => link.href)).toEqual([
    'https://github.com/sardorsob/Mora-Fluvial-Analysis',
    'https://github.com/sardorsob/PyEnvSeis',
    'https://github.com/sardorsob/SeisSlate'
  ]);
  expect(research.querySelector('details')).toBeNull();
  expect(research.querySelector('.project-summary')?.textContent).toContain('Mount Rainier');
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
      'Probabilistic Hurricane Track Forecasting', 'PacificVis 2027: Tsunami Timing'],
    ['Pacific Dataviz Challenge: Water & Energy', 'PacificVis 2027: Tsunami Timing', 'Uncertain Transit Access'],
    ['Fluvial Seismology', 'PyEnvSeis', 'SeisSlate']
  ]);
  expect(page.textContent).not.toContain('Chronic Kidney Disease Prediction');
  expect(page.textContent).not.toContain('Neural Regime Shift');
});

test('shares one tsunami manuscript record across both project groups', () => {
  const title = 'PacificVis 2027: Tsunami Timing';
  expect(projectsData.projects.filter(project => project.title === title)).toHaveLength(1);
  const page = render(<Projects />);

  for (const section of ['modeling', 'maps']) {
    const group = page.querySelector(`[aria-labelledby="projects-${section}"]`);
    const heading = [...group.querySelectorAll('h4')].find(element => element.textContent === title);
    const card = heading?.closest('.project-card');
    expect(card?.querySelector('.project-card-meta')?.textContent).toBe('Manuscript');
    expect([...card.querySelectorAll('a')].map(link => link.getAttribute('href'))).toEqual([
      '/papers/tsunami-timing',
      'https://github.com/sardorsob/PacificVis-Tsunami-Warning'
    ]);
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

  expect(page.querySelector('.paper-view h2')?.textContent).toBe('PacificVis 2027: Tsunami Timing');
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
    const filter = [...container.querySelectorAll('button')]
      .find(button => button.textContent === 'Bayesian');
    act(() => filter.click());
    expect([...container.querySelectorAll('.project-group > h3')]
      .map(heading => heading.textContent)).toEqual([
      'Probabilistic Modeling', 'Maps & Visual Stories'
    ]);
    expect(container.textContent).toContain('Uncertain Transit Access');
    expect(container.textContent).toContain('Reading the Corn Belt');
    expect([...container.querySelectorAll('.project-card h4')].filter(
      heading => heading.textContent === 'PacificVis 2027: Tsunami Timing'
    )).toHaveLength(2);
    expect(container.textContent).not.toContain('Pacific Dataviz Challenge: Water & Energy');
    expect(container.textContent).not.toContain('Fluvial Seismology');
    const all = [...container.querySelectorAll('button')]
      .find(button => button.textContent === 'All');
    act(() => all.click());
    expect(container.querySelectorAll('.project-card')).toHaveLength(10);
  } finally {
    act(() => root.unmount());
    delete global.IS_REACT_ACT_ENVIRONMENT;
  }
});
