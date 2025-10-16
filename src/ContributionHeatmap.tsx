import React from 'react';
import CalendarHeatmap, { ReactCalendarHeatmapValue } from 'react-calendar-heatmap';
import 'react-calendar-heatmap/dist/styles.css';
import { Tooltip } from 'react-tooltip';
import { CommitData } from './App';

interface HeatmapProps {
  commits: CommitData[];
}

interface HeatmapValue {
  date: string;
  count: number;
}

export const ContributionHeatmap: React.FC<HeatmapProps> = ({ commits }) => {
  const today = new Date();
  const oneYearAgo = new Date(new Date().setFullYear(today.getFullYear() - 1));

  const commitData = commits.reduce((acc: { [key: string]: number }, commit) => {
    const date = commit.date.split('T')[0];
    acc[date] = (acc[date] || 0) + 1;
    return acc;
  }, {});

  const heatmapValues: HeatmapValue[] = Object.keys(commitData).map(date => ({
    date: date,
    count: commitData[date],
  }));

  return (
    <div className="heatmap-container">
      <CalendarHeatmap
        startDate={oneYearAgo}
        endDate={today}
        values={heatmapValues}
        classForValue={(value) => {
          if (!value) return 'color-empty';
          return `color-github-${Math.min(value.count, 4)}`;
        }}
        // --- LA SOLUCIÓN DEFINITIVA ---
        // Usamos 'as any' para decirle a TypeScript que confíe en nosotros,
        // ya que las definiciones de tipos de la librería están desactualizadas.
        tooltipDataAttrs={((value: ReactCalendarHeatmapValue<string> | undefined) => {
          if (!value || !value.date) {
            return {};
          }
          return {
            'data-tooltip-id': 'heatmap-tooltip',
            'data-tooltip-content': `${value.count} contribuciones en ${value.date}`,
          };
        }) as any}
      />
      <Tooltip id="heatmap-tooltip" />
    </div>
  );
};