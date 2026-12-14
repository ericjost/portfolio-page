/**
 * 7-Tage-Golf-Score eines Platzes als Säulendiagramm mit D3.js.
 * Farben wie in Liste und Karte: gut (≥7), mittel (4–6), schlecht (<4).
 */
import * as d3 from 'https://cdn.jsdelivr.net/npm/d3@7/+esm';

const HEIGHT = 220;
const MARGIN = { top: 24, right: 8, bottom: 40, left: 28 };
const weekday = new Intl.DateTimeFormat('de-CH', { weekday: 'short' });
const fullDate = new Intl.DateTimeFormat('de-CH', { weekday: 'long', day: 'numeric', month: 'long' });

function level(score) {
  if (score >= 7) return 'good';
  if (score >= 4) return 'ok';
  return 'bad';
}

export function createForecastChart(container) {
  let current = null;

  function draw() {
    if (!current) return;
    const width = container.clientWidth;
    if (width === 0) return;
    const days = current.days;

    const x = d3.scaleBand()
      .domain(days.map((d) => d.date))
      .range([MARGIN.left, width - MARGIN.right])
      .padding(0.25);

    const y = d3.scaleLinear().domain([0, 10]).range([HEIGHT - MARGIN.bottom, MARGIN.top]);

    const svg = d3.select(container)
      .selectAll('svg')
      .data([null])
      .join('svg')
      .attr('class', 'forecast-chart__svg')
      .attr('viewBox', `0 0 ${width} ${HEIGHT}`)
      .attr('width', width)
      .attr('height', HEIGHT)
      .attr('role', 'img')
      .attr('aria-label', `Golf-Score für ${current.name} in den nächsten ${days.length} Tagen: ${days
        .map((d) => `${weekday.format(new Date(d.date))} ${d.score}`)
        .join(', ')}`);

    svg.selectAll('.forecast-chart__y')
      .data([null])
      .join('g')
      .attr('class', 'forecast-chart__y')
      .attr('transform', `translate(${MARGIN.left}, 0)`)
      .call(d3.axisLeft(y).ticks(5).tickSize(-(width - MARGIN.left - MARGIN.right)))
      .call((g) => g.select('.domain').remove());

    svg.selectAll('.forecast-chart__x')
      .data([null])
      .join('g')
      .attr('class', 'forecast-chart__x')
      .attr('transform', `translate(0, ${HEIGHT - MARGIN.bottom})`)
      .call(d3.axisBottom(x).tickFormat((d) => weekday.format(new Date(d))).tickSize(0).tickPadding(10))
      .call((g) => g.select('.domain').remove());

    const bars = svg.selectAll('.forecast-chart__day')
      .data(days, (d) => d.date)
      .join((enter) => {
        const g = enter.append('g').attr('class', 'forecast-chart__day');
        g.append('rect').attr('y', y(0)).attr('height', 0);
        g.append('text').attr('class', 'forecast-chart__value');
        g.append('title');
        return g;
      });

    bars.select('rect')
      .attr('x', (d) => x(d.date))
      .attr('width', x.bandwidth())
      .attr('rx', 4)
      .attr('class', (d) => `forecast-chart__bar forecast-chart__bar--${level(d.score)}`)
      .transition()
      .duration(500)
      .attr('y', (d) => y(d.score))
      .attr('height', (d) => y(0) - y(d.score));

    bars.select('.forecast-chart__value')
      .attr('x', (d) => x(d.date) + x.bandwidth() / 2)
      .attr('text-anchor', 'middle')
      .transition()
      .duration(500)
      .attr('y', (d) => y(d.score) - 6)
      .text((d) => d.score);

    bars.select('title').text((d) =>
      `${fullDate.format(new Date(d.date))}: Score ${d.score}/10, ${Math.round(d.tempMax)} °C, ${d.precipitation.toFixed(1)} mm Regen, Wind ${Math.round(d.windMax)} km/h`);
  }

  let frame;
  new ResizeObserver(() => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(draw);
  }).observe(container);

  return {
    update(course) {
      current = course;
      draw();
    },
  };
}
