// src/components/stats/InteractiveCharts/index.jsx

import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import BaseChart from '../../charts/BaseChart';
import { useStats } from '../../../contexts/StatsContext';
import { useIsMobile } from '../../../hooks/useIsMobile';
import { formatCurrency } from '../../../utils/currency';
import { getRechartsConfig, CHART_CONFIGS as staticChartConfigs, PIE_CHART_COLORS } from '../../../config/chartConfig';
import Card from '../../ui/Card';
import Flex from '../../ui/Flex';
import { useFormatHours } from '../../../hooks/useFormatHours';

const InteractiveCharts = () => {
  const { t } = useTranslation();
  const fmtHours = useFormatHours();
  const { currentData, weeklyEvolutionData, thematicColors } = useStats();
  const [currentChartIndex, setCurrentChartIndex] = useState(0);
  const isMobile = useIsMobile();

  const chartConfigs = getRechartsConfig(thematicColors);

  // Data for Pie Chart (Top 5 works)
  const workData = (currentData?.earningsByWork || [])
    .slice(0, 5)
    .map((work, index) => ({
      name: work.name.length > 12 ? `${work.name.substring(0, 12)}...` : work.name,
      value: work.earnings,
      color: work.color || PIE_CHART_COLORS[index % PIE_CHART_COLORS.length],
      fullName: work.name,
    }));

  // Map English day names to translation keys
  const dayKeyMap = {
    'Monday': 'Mon',
    'Tuesday': 'Tue',
    'Wednesday': 'Wed',
    'Thursday': 'Thu',
    'Friday': 'Fri',
    'Saturday': 'Sat',
    'Sunday': 'Sun',
    'Mon': 'Mon',
    'Tue': 'Tue',
    'Wed': 'Wed',
    'Thu': 'Thu',
    'Fri': 'Fri',
    'Sat': 'Sat',
    'Sun': 'Sun',
  };

  // Data for daily hours
  const dailyData = currentData?.earningsByDay
    ? Object.entries(currentData.earningsByDay).map(([day, data]) => ({
        day: t(`common.days.${dayKeyMap[day] || day.substring(0, 3)}`),
        hours: data.hours || 0,
        earnings: data.earnings || 0,
      }))
    : [];

  const nextChart = () => setCurrentChartIndex((prev) => (prev + 1) % staticChartConfigs.length);
  const prevChart = () => setCurrentChartIndex((prev) => (prev - 1 + staticChartConfigs.length) % staticChartConfigs.length);

  const currentChartConfig = staticChartConfigs[currentChartIndex];

  const renderChart = () => {
    switch (currentChartIndex) {
      case 0: // Weekly Evolution - LineChart
        return (
          <BaseChart
            data={weeklyEvolutionData}
            chartType="line"
            dataKeys={[{ key: 'earnings', name: t('stats.charts.earnings'), stroke: chartConfigs.line.stroke }]}
            nameKey="week"
            valueFormatter={(value) => formatCurrency(value)}
            tooltipFormatter={(value) => [formatCurrency(value), t('stats.charts.earnings')]}
            config={{ line: chartConfigs.line, grid: chartConfigs.grid, axis: chartConfigs.axis, tooltip: chartConfigs.tooltip }}
          />
        );

      case 1: // By Works - PieChart
        return (
          <BaseChart
            data={workData}
            chartType="pie"
            dataKeys="value" // For pie, dataKeys is a string for the valueKey
            nameKey="name"
            tooltipFormatter={(value, name, props) => [formatCurrency(value), props.payload.fullName]}
            config={{ pie: chartConfigs.pie, tooltip: chartConfigs.tooltip, legend: chartConfigs.legend }}
            showLegend={!isMobile}
          />
        );

      case 2: // Daily Hours - AreaChart
        return (
          <BaseChart
            data={dailyData}
            chartType="area"
            dataKeys={[{ key: 'hours', name: t('stats.charts.hours'), stroke: chartConfigs.area.stroke, fill: chartConfigs.area.fill }]}
            nameKey="day"
            valueFormatter={(value) => `${value}h`}
            tooltipFormatter={(value) => [`${fmtHours(value)}h`, t('stats.charts.hours')]}
            config={{ area: chartConfigs.area, grid: chartConfigs.grid, axis: chartConfigs.axis, tooltip: chartConfigs.tooltip }}
          />
        );

      default: return null;
    }
  };

  const isEmptyOverall = !currentData || currentData.totalEarned === 0;
  const CurrentIcon = currentChartConfig.icon;

  return (
    <Card variant="transparent" className="h-full flex flex-col">
      <Flex variant="between" className="mb-4 flex-shrink-0">
        <Flex>
          <CurrentIcon size={18} style={{ color: thematicColors?.base }} className="mr-2" />
          <div>
            <h4 className="font-medium">{t(`stats.charts.${currentChartConfig.id}.title`)}</h4>
            <p className="text-xs text-gray-500">{t(`stats.charts.${currentChartConfig.id}.subtitle`)}</p>
          </div>
        </Flex>
        <Flex className="space-x-2">
          <button onClick={prevChart} aria-label={t('a11y.previousChart')} className="p-2 rounded transition-colors hover:bg-gray-100" style={{ color: thematicColors?.base }}>
            <ChevronLeft size={16} />
          </button>
          <div className="flex space-x-1">
            {staticChartConfigs.map((_, index) => (
              <div key={index} className={`w-2 h-2 rounded-full transition-colors ${index === currentChartIndex ? 'opacity-100' : 'opacity-30'}`} style={{ backgroundColor: thematicColors?.base }}/>
            ))}
          </div>
          <button onClick={nextChart} aria-label={t('a11y.nextChart')} className="p-2 rounded transition-colors hover:bg-gray-100" style={{ color: thematicColors?.base }}>
            <ChevronRight size={16} />
          </button>
        </Flex>
      </Flex>
      <div className="flex-1 bg-gray-50 rounded-lg p-2 min-h-0">
        {isEmptyOverall ? (
          <Flex variant="center" className="h-full text-gray-400">
            <div className="text-center">
              <CurrentIcon size={32} className="mx-auto mb-2 opacity-50" />
              <p className="text-sm">{t('stats.charts.noData')}</p>
            </div>
          </Flex>
        ) : renderChart()}
      </div>
    </Card>
  );
};

export default InteractiveCharts;
