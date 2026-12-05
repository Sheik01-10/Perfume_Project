import React, { memo, useMemo } from 'react';

/**
 * Lightweight pure-SVG price history & 3-month AI forecast chart.
 * Zero heavy charting library overhead; crisp on 60Hz & 120Hz displays.
 */
export const PriceTrendChart = memo(({ series = [], compact = false }) => {
  const chart = useMemo(() => {
    if (!series.length) return null;
    const width = 420;
    const height = compact ? 120 : 155;
    const padX = 24;
    const padY = 20;

    const prices = series.map((d) => d.price);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const span = Math.max(200, maxP - minP);
    const yMin = minP - span * 0.18;
    const yMax = maxP + span * 0.18;

    const toX = (idx) =>
      padX + (idx / Math.max(1, series.length - 1)) * (width - padX * 2);
    const toY = (price) =>
      height - padY - ((price - yMin) / (yMax - yMin)) * (height - padY * 2);

    const points = series.map((pt, idx) => ({
      ...pt,
      x: toX(idx),
      y: toY(pt.price),
    }));

    const nowIdx = points.findIndex((p) => p.label === 'Now');
    const splitIdx = nowIdx > 0 ? nowIdx : Math.max(0, points.length - 4);

    const histPoints = points.slice(0, splitIdx + 1);
    const forecastPoints = points.slice(splitIdx);

    const buildPath = (pts) =>
      pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(' ');

    const histPath = buildPath(histPoints);
    const forecastPath = buildPath(forecastPoints);
    const areaPath =
      histPoints.length > 1
        ? `${histPath} L ${histPoints[histPoints.length - 1].x.toFixed(1)} ${height - padY} L ${histPoints[0].x.toFixed(1)} ${height - padY} Z`
        : '';

    return {
      width,
      height,
      padY,
      points,
      nowPoint: points[splitIdx],
      histPath,
      forecastPath,
      areaPath,
    };
  }, [series, compact]);

  if (!chart) return null;

  return (
    <div className="w-full">
      <svg
        viewBox={`0 0 ${chart.width} ${chart.height}`}
        className="w-full h-auto overflow-visible"
        role="img"
        aria-label="6-month price history and 3-month AI forecast chart"
      >
        <defs>
          <linearGradient id="fhPriceArea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#C4A46A" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#C4A46A" stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Subtle baseline grid */}
        <line
          x1="20"
          y1={chart.height - chart.padY}
          x2={chart.width - 20}
          y2={chart.height - chart.padY}
          stroke="#EAE6DF"
          strokeWidth="1"
        />

        {chart.areaPath && <path d={chart.areaPath} fill="url(#fhPriceArea)" />}

        {/* Historical line */}
        {chart.histPath && (
          <path
            d={chart.histPath}
            fill="none"
            stroke="#C4A46A"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Forecast dashed line */}
        {chart.forecastPath && (
          <path
            d={chart.forecastPath}
            fill="none"
            stroke="#171717"
            strokeWidth="2.2"
            strokeDasharray="5 4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        )}

        {/* Data points & labels */}
        {chart.points.map((pt, idx) => {
          const isNow = pt.label === 'Now';
          return (
            <g key={`${pt.label}-${idx}`}>
              <circle
                cx={pt.x}
                cy={pt.y}
                r={isNow ? 4.5 : 2.8}
                fill={isNow ? '#171717' : pt.isForecast ? '#FAF8F4' : '#C4A46A'}
                stroke={isNow ? '#C4A46A' : pt.isForecast ? '#171717' : '#FFFFFF'}
                strokeWidth={isNow ? 2 : 1.5}
              />
              <text
                x={pt.x}
                y={chart.height - 4}
                textAnchor="middle"
                fontSize="9"
                fontWeight={isNow ? '700' : '500'}
                fill={isNow ? '#171717' : '#737373'}
              >
                {pt.label}
              </text>
            </g>
          );
        })}
      </svg>

      <div className="flex items-center justify-between text-[10px] text-charcoal/60 mt-1 px-1">
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 bg-gold inline-block rounded-full" />
          <span>6M Historical</span>
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="w-3 h-0.5 border-t-2 border-dashed border-charcoal inline-block" />
          <span>3M AI Forecast</span>
        </span>
      </div>
    </div>
  );
});

PriceTrendChart.displayName = 'PriceTrendChart';
