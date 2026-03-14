import { useRef, useEffect } from 'react'
import * as d3 from 'd3'
import type { YearMetrics } from '../../simulation/types'

interface Props {
  yearMetrics: YearMetrics[]
  width?: number
  height?: number
}

const MARGIN = { top: 24, right: 24, bottom: 48, left: 56 }

export function ConcentrationChart({ yearMetrics, width = 480, height = 340 }: Props) {
  const svgRef = useRef<SVGSVGElement>(null)

  useEffect(() => {
    if (!yearMetrics.length) return

    const svg = d3.select(svgRef.current)
    svg.selectAll('*').remove()

    const x = d3.scaleLinear()
      .domain([0, d3.max(yearMetrics, d => d.year)!])
      .range([MARGIN.left, width - MARGIN.right])

    const y = d3.scaleLinear()
      .domain([0, 1])
      .range([height - MARGIN.bottom, MARGIN.top])

    // Stacked areas: top 1%, top 10%
    const areaGen = (accessor: (d: YearMetrics) => number) =>
      d3.area<YearMetrics>()
        .x(d => x(d.year))
        .y0(y(0))
        .y1(d => y(accessor(d)))
        .curve(d3.curveMonotoneX)

    // Top 10% area (lighter, behind)
    svg.append('path')
      .datum(yearMetrics)
      .attr('d', areaGen(d => d.top10Share))
      .attr('fill', '#4A7FB5')
      .attr('opacity', 0.15)

    // Top 1% area (darker, in front)
    svg.append('path')
      .datum(yearMetrics)
      .attr('d', areaGen(d => d.top1Share))
      .attr('fill', '#4A7FB5')
      .attr('opacity', 0.3)

    // Top 10% line
    svg.append('path')
      .datum(yearMetrics)
      .attr('d', d3.line<YearMetrics>()
        .x(d => x(d.year))
        .y(d => y(d.top10Share))
        .curve(d3.curveMonotoneX))
      .attr('fill', 'none')
      .attr('stroke', '#4A7FB5')
      .attr('stroke-width', 1.5)
      .attr('stroke-dasharray', '5,3')

    // Top 1% line
    svg.append('path')
      .datum(yearMetrics)
      .attr('d', d3.line<YearMetrics>()
        .x(d => x(d.year))
        .y(d => y(d.top1Share))
        .curve(d3.curveMonotoneX))
      .attr('fill', 'none')
      .attr('stroke', '#4A7FB5')
      .attr('stroke-width', 2)

    // End labels
    const last = yearMetrics[yearMetrics.length - 1]
    svg.append('text')
      .attr('x', width - MARGIN.right)
      .attr('y', y(last.top1Share) - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#4A7FB5')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .text(`Top 1%: ${(last.top1Share * 100).toFixed(1)}%`)

    svg.append('text')
      .attr('x', width - MARGIN.right)
      .attr('y', y(last.top10Share) - 6)
      .attr('text-anchor', 'end')
      .attr('fill', '#4A7FB5')
      .attr('font-size', '11px')
      .attr('opacity', 0.7)
      .text(`Top 10%: ${(last.top10Share * 100).toFixed(1)}%`)

    // Fair share reference line (1% owns 1%)
    svg.append('line')
      .attr('x1', MARGIN.left)
      .attr('x2', width - MARGIN.right)
      .attr('y1', y(0.01))
      .attr('y2', y(0.01))
      .attr('stroke', '#ccc')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '2,4')

    svg.append('text')
      .attr('x', MARGIN.left + 4)
      .attr('y', y(0.01) - 4)
      .attr('fill', '#bbb')
      .attr('font-size', '10px')
      .text('Fair share (1%)')

    // Axes
    svg.append('g')
      .attr('transform', `translate(0,${height - MARGIN.bottom})`)
      .call(d3.axisBottom(x).ticks(8).tickSize(4).tickFormat(d => `Y${d}`))
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    svg.append('g')
      .attr('transform', `translate(${MARGIN.left},0)`)
      .call(d3.axisLeft(y).ticks(5).tickFormat(d3.format('.0%')).tickSize(4))
      .call(g => g.select('.domain').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick line').attr('stroke', '#ccc'))
      .call(g => g.selectAll('.tick text').attr('fill', '#999').attr('font-size', '11px'))

    svg.append('text')
      .attr('x', MARGIN.left + (width - MARGIN.left - MARGIN.right) / 2)
      .attr('y', height - 6)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Year')

    svg.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('x', -(MARGIN.top + (height - MARGIN.top - MARGIN.bottom) / 2))
      .attr('y', 14)
      .attr('text-anchor', 'middle')
      .attr('fill', '#999')
      .attr('font-size', '12px')
      .text('Share of Total Wealth')

  }, [yearMetrics, width, height])

  return (
    <div className="chart">
      <svg ref={svgRef} width={width} height={height} />
    </div>
  )
}
