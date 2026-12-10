/**
 * Skills als horizontales Balkendiagramm mit D3.js.
 * Das Diagramm passt sich per ResizeObserver der Breite des Containers an.
 */
import * as d3 from 'https://cdn.jsdelivr.net/npm/d3@7/+esm';

const MAX_LEVEL = 5;
const BAR_HEIGHT = 18;
const ROW_GAP = 22;
const MARGIN = { top: 8, right: 16, bottom: 28, left: 0 };

function labelWidth(width) {
  return width < 480 ? 120 : 180;
}

function draw(container, skills) {
  const width = container.clientWidth;
  if (width === 0) return;

  const left = labelWidth(width);
  const height = MARGIN.top + skills.length * (BAR_HEIGHT + ROW_GAP) + MARGIN.bottom;

  const x = d3.scaleLinear()
    .domain([0, MAX_LEVEL])
    .range([left, width - MARGIN.right]);

  const y = d3.scaleBand()
    .domain(skills.map((d) => d.name))
    .range([MARGIN.top, height - MARGIN.bottom])
    .paddingInner(ROW_GAP / (BAR_HEIGHT + ROW_GAP));

  const svg = d3.select(container)
    .selectAll('svg')
    .data([null])
    .join('svg')
    .attr('class', 'skills-chart__svg')
    .attr('viewBox', `0 0 ${width} ${height}`)
    .attr('width', width)
    .attr('height', height)
    .attr('role', 'img')
    .attr('aria-labelledby', 'skills-chart-desc');

  svg.selectAll('.skills-chart__grid')
    .data([null])
    .join('g')
    .attr('class', 'skills-chart__grid')
    .attr('transform', `translate(0, ${height - MARGIN.bottom})`)
    .call(d3.axisBottom(x).ticks(MAX_LEVEL).tickSize(-(height - MARGIN.top - MARGIN.bottom)).tickFormat(d3.format('d')))
    .call((g) => g.select('.domain').remove());

  const rows = svg.selectAll('.skills-chart__row')
    .data(skills, (d) => d.name)
    .join((enter) => {
      const g = enter.append('g').attr('class', 'skills-chart__row');
      g.append('text').attr('class', 'skills-chart__label');
      g.append('rect').attr('class', 'skills-chart__track');
      g.append('rect').attr('class', 'skills-chart__bar').attr('width', 0);
      return g;
    });

  rows.attr('transform', (d) => `translate(0, ${y(d.name)})`);

  rows.select('.skills-chart__label')
    .attr('x', 0)
    .attr('y', BAR_HEIGHT / 2)
    .attr('dy', '0.35em')
    .text((d) => d.name);

  rows.select('.skills-chart__track')
    .attr('x', x(0))
    .attr('width', x(MAX_LEVEL) - x(0))
    .attr('height', BAR_HEIGHT)
    .attr('rx', BAR_HEIGHT / 2);

  rows.select('.skills-chart__bar')
    .attr('x', x(0))
    .attr('height', BAR_HEIGHT)
    .attr('rx', BAR_HEIGHT / 2)
    .classed('skills-chart__bar--business', (d) => d.group === 'Business')
    .transition()
    .duration(700)
    .ease(d3.easeCubicOut)
    .attr('width', (d) => x(d.level) - x(0));
}

function renderTextFallback(list, skills) {
  list.replaceChildren(...skills.map((s) => {
    const item = document.createElement('li');
    item.textContent = `${s.name}: ${s.level} von ${MAX_LEVEL}`;
    return item;
  }));
}

export async function initSkillsChart() {
  const container = document.querySelector('[data-skills-chart]');
  const fallback = document.querySelector('[data-skills-list]');
  if (!container) return;

  try {
    const response = await fetch('data/skills.json');
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const skills = await response.json();

    if (fallback) renderTextFallback(fallback, skills);
    draw(container, skills);

    let frame;
    new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => draw(container, skills));
    }).observe(container);
  } catch (error) {
    container.textContent = 'Skills konnten nicht geladen werden.';
    console.error('Skills:', error);
  }
}
