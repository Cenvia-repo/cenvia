import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TrendingUp, BarChart3 } from "lucide-react";

interface LineChartProps {
  data: Array<{ name: string; value: number }>;
  title?: string;
  className?: string;
}

export function LineChart({ data, title, className = "" }: LineChartProps) {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue;

  return (
    <div className={`w-full h-64 ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
      )}
      <div className="relative w-full h-full">
        <svg
          viewBox="0 0 400 200"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Grid lines */}
          <defs>
            <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
              <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#f1f5f9" strokeWidth="1"/>
            </pattern>
          </defs>
          <rect width="100%" height="100%" fill="url(#grid)" />
          
          {/* Chart line */}
          <polyline
            fill="none"
            stroke="#2563eb"
            strokeWidth="2"
            points={data.map((point, index) => {
              const x = (index / (data.length - 1)) * 380 + 10;
              const y = 180 - ((point.value - minValue) / range) * 160;
              return `${x},${y}`;
            }).join(' ')}
          />
          
          {/* Data points */}
          {data.map((point, index) => {
            const x = (index / (data.length - 1)) * 380 + 10;
            const y = 180 - ((point.value - minValue) / range) * 160;
            return (
              <circle
                key={index}
                cx={x}
                cy={y}
                r="4"
                fill="#2563eb"
                className="hover:r-6 transition-all"
              />
            );
          })}
          
          {/* Labels */}
          {data.map((point, index) => {
            const x = (index / (data.length - 1)) * 380 + 10;
            return (
              <text
                key={index}
                x={x}
                y="195"
                textAnchor="middle"
                className="text-xs fill-slate-500"
              >
                {point.name}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

interface DonutChartProps {
  data: Array<{ name: string; value: number; color: string }>;
  title?: string;
  className?: string;
}

export function DonutChart({ data, title, className = "" }: DonutChartProps) {
  const total = data.reduce((sum, item) => sum + item.value, 0);
  let cumulativeValue = 0;
  
  const centerX = 100;
  const centerY = 100;
  const radius = 80;
  const strokeWidth = 20;

  return (
    <div className={`w-full h-64 ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
      )}
      <div className="flex items-center justify-center h-full">
        <div className="relative">
          <svg width="200" height="200" viewBox="0 0 200 200">
            {data.map((item, index) => {
              const percentage = (item.value / total) * 100;
              const strokeDasharray = `${percentage * 5.03} 503`;
              const strokeDashoffset = -cumulativeValue * 5.03;
              cumulativeValue += percentage;
              
              return (
                <circle
                  key={index}
                  cx={centerX}
                  cy={centerY}
                  r={radius}
                  fill="transparent"
                  stroke={item.color}
                  strokeWidth={strokeWidth}
                  strokeDasharray={strokeDasharray}
                  strokeDashoffset={strokeDashoffset}
                  className="transition-all duration-300 hover:opacity-80"
                  transform={`rotate(-90 ${centerX} ${centerY})`}
                />
              );
            })}
            
            {/* Center text */}
            <text
              x={centerX}
              y={centerY - 5}
              textAnchor="middle"
              className="text-2xl font-bold fill-slate-800"
            >
              {total}
            </text>
            <text
              x={centerX}
              y={centerY + 15}
              textAnchor="middle"
              className="text-sm fill-slate-500"
            >
              Total
            </text>
          </svg>
          
          {/* Legend */}
          <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-4">
            <div className="flex flex-wrap gap-2 justify-center">
              {data.map((item, index) => (
                <div key={index} className="flex items-center gap-1">
                  <div
                    className="w-3 h-3 rounded-full"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-xs text-slate-600">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface BarChartProps {
  data: Array<{ name: string; value: number }>;
  title?: string;
  className?: string;
}

export function BarChart({ data, title, className = "" }: BarChartProps) {
  const maxValue = Math.max(...data.map(d => d.value));

  return (
    <div className={`w-full h-64 ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
      )}
      <div className="flex items-end justify-between h-full gap-2 px-4">
        {data.map((item, index) => {
          const height = (item.value / maxValue) * 180;
          return (
            <div key={index} className="flex flex-col items-center flex-1">
              <div
                className="bg-blue-500 hover:bg-blue-600 transition-colors duration-200 w-full min-w-8 rounded-t"
                style={{ height: `${height}px` }}
                title={`${item.name}: ${item.value}`}
              />
              <span className="text-xs text-slate-600 mt-2 text-center">
                {item.name}
              </span>
              <span className="text-xs text-slate-500 font-medium">
                {item.value}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface AreaChartProps {
  data: Array<{ name: string; value: number }>;
  title?: string;
  className?: string;
}

export function AreaChart({ data, title, className = "" }: AreaChartProps) {
  const maxValue = Math.max(...data.map(d => d.value));
  const minValue = Math.min(...data.map(d => d.value));
  const range = maxValue - minValue;

  return (
    <div className={`w-full h-64 ${className}`}>
      {title && (
        <h3 className="text-lg font-semibold text-slate-800 mb-4">{title}</h3>
      )}
      <div className="relative w-full h-full">
        <svg
          viewBox="0 0 400 200"
          className="w-full h-full"
          preserveAspectRatio="xMidYMid meet"
        >
          {/* Grid lines */}
          <defs>
            <linearGradient id="areaGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.3"/>
              <stop offset="100%" stopColor="#3b82f6" stopOpacity="0.05"/>
            </linearGradient>
          </defs>
          
          {/* Area */}
          <path
            d={`M 10,180 ${data.map((point, index) => {
              const x = (index / (data.length - 1)) * 380 + 10;
              const y = 180 - ((point.value - minValue) / range) * 160;
              return `L ${x},${y}`;
            }).join(' ')} L 390,180 Z`}
            fill="url(#areaGradient)"
          />
          
          {/* Line */}
          <polyline
            fill="none"
            stroke="#3b82f6"
            strokeWidth="2"
            points={data.map((point, index) => {
              const x = (index / (data.length - 1)) * 380 + 10;
              const y = 180 - ((point.value - minValue) / range) * 160;
              return `${x},${y}`;
            }).join(' ')}
          />
          
          {/* Labels */}
          {data.map((point, index) => {
            const x = (index / (data.length - 1)) * 380 + 10;
            return (
              <text
                key={index}
                x={x}
                y="195"
                textAnchor="middle"
                className="text-xs fill-slate-500"
              >
                {point.name}
              </text>
            );
          })}
        </svg>
      </div>
    </div>
  );
}

// Chart container component
interface ChartContainerProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  className?: string;
}

export function ChartContainer({ children, title, description, className = "" }: ChartContainerProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5" />
          {title}
        </CardTitle>
        {description && (
          <p className="text-sm text-slate-600">{description}</p>
        )}
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}

// Export all chart components
export { LineChart as Line, DonutChart as Donut, BarChart as Bar, AreaChart as Area };
