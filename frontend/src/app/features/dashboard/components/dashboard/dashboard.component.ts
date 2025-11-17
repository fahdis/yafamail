import { Component, OnInit, OnDestroy, AfterViewInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { DashboardService, DashboardStats } from '../../../../services/dashboard.service';

interface StatCard {
  label: string;
  value: string | number;
  icon: string;
  trend?: string;
}

interface IconMap {
  [key: string]: string;
}

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styles: []
})
export class DashboardComponent implements OnInit, OnDestroy, AfterViewInit {
  stats: StatCard[] = [];
  dashboardData: DashboardStats | null = null;
  loading = true;
  error = '';
  selectedChartType: 'leads' | 'earnings' = 'leads';
  private viewInitialized = false;
  private chartsInitialized = false;

  // Sample data for charts (in a real app, this would come from the service)
  chartData = {
    delivery: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      sent: [1200, 1350, 1180, 1420, 1380, 1520],
      delivered: [1150, 1280, 1120, 1350, 1320, 1450],
      bounced: [50, 70, 60, 70, 60, 70]
    },
    engagement: {
      labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
      opened: [850, 920, 780, 1050, 980, 1120],
      clicked: [120, 150, 110, 180, 160, 200],
      leads: [25, 32, 28, 45, 38, 52]
    },
    earnings: {
      daily: [450, 520, 380, 620, 580, 720, 650, 780, 690, 820, 750, 890, 810, 950, 880],
      monthly: [12500, 13800, 14200, 15600, 16200, 17800, 18500, 19200, 20100, 21500, 22800, 23500]
    },
    topEarners: {
      labels: ['John D.', 'Sarah M.', 'Mike R.', 'Lisa K.', 'Tom W.'],
      earnings: [2850, 2420, 1980, 1650, 1420]
    }
  };

  private chartInstances: any[] = [];
  private readonly iconMap: IconMap = {
    server: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"/>
    </svg>`,
    globe: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"/>
    </svg>`,
    network: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9v-9m0-9v9"/>
    </svg>`,
    chart: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
    </svg>`,
    flask: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"/>
    </svg>`,
    send: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
    </svg>`,
    mail: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"/>
    </svg>`,
    'check-circle': `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>`,
    'x-circle': `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>`,
    cursor: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122"/>
    </svg>`,
    target: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
    </svg>`,
    dollar: `<svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1"/>
    </svg>`
  };

  constructor(private dashboardService: DashboardService, private sanitizer: DomSanitizer) {}

  ngOnInit(): void {
    this.loadStats();
  }

  ngAfterViewInit(): void {
    this.viewInitialized = true;
    this.tryInitializeCharts();
  }

  ngOnDestroy(): void {
    // Clean up chart instances
    this.chartInstances.forEach(chart => {
      if (chart && typeof chart.destroy === 'function') {
        chart.destroy();
      }
    });
  }

  loadStats(): void {
    this.loading = true;
    this.error = '';
    this.chartsInitialized = false;

    this.dashboardService.getStats().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.dashboardData = response.data;
          this.stats = [
            { label: 'Active Servers', value: response.data.servers || 12, icon: 'server' },
            { label: 'Active IPs', value: response.data.ips || 45, icon: 'globe' },
            { label: 'Affiliate Networks', value: response.data.affiliate_networks || 8, icon: 'network' },
            { label: 'Active Offers', value: response.data.offers || 156, icon: 'chart' },
            { label: 'Daily Tests', value: response.data.tests || 23, icon: 'flask' },
            { label: 'Daily Drops', value: response.data.drops || 1250, icon: 'send' },
            { label: 'Daily Sent', value: response.data.sent || 1520, icon: 'mail' },
            { label: 'Daily Delivered', value: response.data.delivered || 1450, icon: 'check-circle' },
            { label: 'Daily Bounced', value: response.data.bounced || 70, icon: 'x-circle' },
            { label: 'Monthly Clicks', value: response.data.clicks || 2840, icon: 'cursor' },
            { label: 'Monthly Leads', value: response.data.conversions || 215, icon: 'target' },
            { label: 'Monthly Earnings', value: `$${response.data.earnings || '2850.00'}`, icon: 'dollar' },
          ];
        } else {
          // Use sample data if API fails
          this.loadSampleData();
        }
        this.loading = false;
        this.tryInitializeCharts();
      },
      error: (err) => {
        // Use sample data on error
        this.loadSampleData();
        this.loading = false;
        this.tryInitializeCharts();
      }
    });
  }

  private loadSampleData(): void {
    this.dashboardData = {
      servers: 12,
      ips: 45,
      affiliate_networks: 8,
      offers: 156,
      tests: 23,
      drops: 1250,
      sent: 1520,
      delivered: 1450,
      bounced: 70,
      opened: 1120,
      clicked: 200,
      clicks: 2840,
      conversions: 215,
      earnings: '2850.00',
      target_sent: 1500
    } as DashboardStats;

    this.stats = [
      { label: 'Active Servers', value: 12, icon: 'server' },
      { label: 'Active IPs', value: 45, icon: 'globe' },
      { label: 'Affiliate Networks', value: 8, icon: 'network' },
      { label: 'Active Offers', value: 156, icon: 'chart' },
      { label: 'Daily Tests', value: 23, icon: 'flask' },
      { label: 'Daily Drops', value: 1250, icon: 'send' },
      { label: 'Daily Sent', value: 1520, icon: 'mail' },
      { label: 'Daily Delivered', value: 1450, icon: 'check-circle' },
      { label: 'Daily Bounced', value: 70, icon: 'x-circle' },
      { label: 'Monthly Clicks', value: 2840, icon: 'cursor' },
      { label: 'Monthly Leads', value: 215, icon: 'target' },
      { label: 'Monthly Earnings', value: '$2850.00', icon: 'dollar' },
    ];
  }

  private initializeCharts(): void {
    this.destroyCharts();
    this.initializeDeliveryChart();
    this.initializeEngagementChart();
    this.initializeDailyEarningsChart();
    this.initializeMonthlyEarningsChart();
    this.initializeTopEarnersChart();
    this.initializeUserPerformanceChart();
    this.initializeGeographicChart();
    this.initializeCampaignTimelineChart();
  }

  private destroyCharts(): void {
    this.chartInstances.forEach(chart => {
      if (chart && typeof chart.destroy === 'function') {
        chart.destroy();
      }
    });
    this.chartInstances = [];
  }

  private tryInitializeCharts(): void {
    if (!this.viewInitialized || this.loading || this.chartsInitialized) {
      return;
    }

    // Ensure the DOM has rendered the canvases
    const schedule =
      typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function'
        ? window.requestAnimationFrame.bind(window)
        : (cb: FrameRequestCallback) => setTimeout(cb, 16);

    schedule(() => {
      this.initializeCharts();
      this.chartsInitialized = true;
    });
  }

  private initializeDeliveryChart(): void {
    const canvas = document.getElementById('delivery-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Simple bar chart implementation (in a real app, use Chart.js or similar)
    this.drawSimpleBarChart(ctx, this.chartData.delivery);
  }

  private initializeEngagementChart(): void {
    const canvas = document.getElementById('engagement-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    this.drawSimpleLineChart(ctx, this.chartData.engagement);
  }

  private initializeDailyEarningsChart(): void {
    const canvas = document.getElementById('daily-earnings-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    this.drawSimpleAreaChart(ctx, this.chartData.earnings.daily);
  }

  private initializeMonthlyEarningsChart(): void {
    const canvas = document.getElementById('monthly-earnings-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Custom monthly chart with better formatting
    this.drawMonthlyEarningsChart(ctx, this.chartData.earnings.monthly);
  }

  private drawMonthlyEarningsChart(ctx: CanvasRenderingContext2D, values: number[]): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 80, bottom: 60, left: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const maxValue = Math.max(...values);
    const barWidth = chartWidth / values.length - 8;

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    // Horizontal grid lines
    for (let i = 0; i <= 5; i++) {
      const y = height - padding.bottom - (chartHeight * i) / 5;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`$${(maxValue * i / 5 / 1000).toFixed(0)}K`, padding.left - 10, y + 4);
    }

    const monthLabels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    values.forEach((value, index) => {
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding.left + (index * (barWidth + 8)) + 4;
      const y = height - padding.bottom - barHeight;

      // Create gradient for each bar (different colors for different months)
      const colors = [
        'rgba(37, 99, 235, 0.8)', 'rgba(34, 197, 94, 0.8)', 'rgba(168, 85, 247, 0.8)',
        'rgba(245, 158, 11, 0.8)', 'rgba(239, 68, 68, 0.8)', 'rgba(6, 182, 212, 0.8)',
        'rgba(236, 72, 153, 0.8)', 'rgba(139, 69, 19, 0.8)', 'rgba(107, 114, 128, 0.8)',
        'rgba(16, 185, 129, 0.8)', 'rgba(245, 101, 101, 0.8)', 'rgba(59, 130, 246, 0.8)'
      ];

      const barGradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
      barGradient.addColorStop(0, colors[index % colors.length].replace('0.8', '0.9'));
      barGradient.addColorStop(1, colors[index % colors.length]);

      // Draw bar
      ctx.fillStyle = barGradient;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Draw border
      ctx.strokeStyle = colors[index % colors.length].replace('0.8', '1');
      ctx.lineWidth = 1;
      ctx.strokeRect(x, y, barWidth, barHeight);

      // Draw value on top of bar
      if (barHeight > 40) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`$${(value / 1000).toFixed(0)}K`, x + barWidth / 2, y + barHeight - 12);
      }

      // X-axis labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(monthLabels[index], x + barWidth / 2, height - padding.bottom + 20);
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Monthly Earnings - 2024', width / 2, 30);
  }

  private initializeTopEarnersChart(): void {
    const canvas = document.getElementById('top-earners-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    this.drawSimpleHorizontalBarChart(ctx, this.chartData.topEarners);
  }

  private initializeUserPerformanceChart(): void {
    const canvas = document.getElementById('user-performance-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Initial chart based on selected type
    this.updateUserPerformanceChart();
  }

  private updateUserPerformanceChart(): void {
    const canvas = document.getElementById('user-performance-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sample data based on selected chart type
    const data = this.selectedChartType === 'leads'
      ? { labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'], values: [25, 32, 28, 45, 38] }
      : { labels: ['Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5'], values: [450, 520, 380, 620, 580] };

    this.drawSimpleLineChart(ctx, data);
  }

  // Enhanced chart drawing methods with better styling and features
  private drawSimpleBarChart(ctx: CanvasRenderingContext2D, data: any): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 80, bottom: 60, left: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background with subtle gradient
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const datasets = data.sent ? [
      { label: 'Sent', values: data.sent, color: 'rgba(37, 99, 235, 0.8)', borderColor: 'rgba(37, 99, 235, 1)' },
      { label: 'Delivered', values: data.delivered, color: 'rgba(34, 197, 94, 0.8)', borderColor: 'rgba(34, 197, 94, 1)' },
      { label: 'Bounced', values: data.bounced, color: 'rgba(239, 68, 68, 0.8)', borderColor: 'rgba(239, 68, 68, 1)' }
    ] : [
      { label: 'Values', values: data.values || [], color: 'rgba(37, 99, 235, 0.8)', borderColor: 'rgba(37, 99, 235, 1)' }
    ];

    const allValues = datasets.flatMap(d => d.values);
    const maxValue = Math.max(...allValues);
    const barGroupWidth = chartWidth / datasets[0].values.length;
    const barWidth = barGroupWidth / datasets.length - 4;

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let i = 0; i <= 5; i++) {
      const x = padding.left + (chartWidth * i) / 5;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(Math.round(maxValue * i / 5).toString(), x, height - padding.bottom + 20);
    }

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = height - padding.bottom - (chartHeight * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();
    }

    // Draw bars
    datasets[0].values.forEach((_: number, index: number) => {
      datasets.forEach((dataset, datasetIndex) => {
        const value = dataset.values[index];
        const barHeight = (value / maxValue) * chartHeight;
        const groupX = padding.left + (index * barGroupWidth);
        const barX = groupX + (datasetIndex * (barWidth + 4)) + 2;
        const barY = height - padding.bottom - barHeight;

        // Draw bar with gradient
        const barGradient = ctx.createLinearGradient(0, barY, 0, barY + barHeight);
        barGradient.addColorStop(0, dataset.color.replace('0.8', '0.9'));
        barGradient.addColorStop(1, dataset.color);

        ctx.fillStyle = barGradient;
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Draw border
        ctx.strokeStyle = dataset.borderColor;
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);

        // Draw value on top of bar
        if (barHeight > 30) {
          ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
          ctx.font = 'bold 11px Arial';
          ctx.textAlign = 'center';
          ctx.fillText(value.toString(), barX + barWidth / 2, barY + barHeight - 8);
        }
      });

      // X-axis labels
      const labelX = padding.left + (index * barGroupWidth) + barGroupWidth / 2;
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(data.labels ? data.labels[index] : `Item ${index + 1}`, labelX, height - padding.bottom + 40);
    });

    // Draw legend
    const legendY = padding.top - 20;
    let legendX = padding.left;

    datasets.forEach((dataset, index) => {
      // Legend color box
      ctx.fillStyle = dataset.color;
      ctx.fillRect(legendX, legendY - 10, 12, 12);
      ctx.strokeStyle = dataset.borderColor;
      ctx.lineWidth = 1;
      ctx.strokeRect(legendX, legendY - 10, 12, 12);

      // Legend text
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(dataset.label, legendX + 18, legendY);

      legendX += 80;
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Delivery Performance', width / 2, 30);
  }

  private drawSimpleLineChart(ctx: CanvasRenderingContext2D, data: any): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 80, bottom: 60, left: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const datasets = Object.keys(data).filter(key => Array.isArray(data[key]));
    const allValues = datasets.flatMap(key => data[key] as number[]);
    const maxValue = Math.max(...allValues);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let i = 0; i <= datasets[0].length - 1; i++) {
      const x = padding.left + (chartWidth * i) / (datasets[0].length - 1);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // X-axis labels
      if (data.labels && data.labels[i]) {
        ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(data.labels[i], x, height - padding.bottom + 20);
      }
    }

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = height - padding.bottom - (chartHeight * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(Math.round(maxValue * i / 4).toString(), padding.left - 10, y + 4);
    }

    // Draw lines
    datasets.forEach((key, datasetIndex) => {
      const values = data[key] as number[];
      const colors = [
        { line: 'rgba(37, 99, 235, 1)', fill: 'rgba(37, 99, 235, 0.1)', point: 'rgba(37, 99, 235, 1)' },
        { line: 'rgba(34, 197, 94, 1)', fill: 'rgba(34, 197, 94, 0.1)', point: 'rgba(34, 197, 94, 1)' },
        { line: 'rgba(59, 130, 246, 1)', fill: 'rgba(59, 130, 246, 0.1)', point: 'rgba(59, 130, 246, 1)' }
      ];
      const color = colors[datasetIndex % colors.length];

      // Draw filled area under line
      ctx.fillStyle = color.fill;
      ctx.beginPath();
      ctx.moveTo(padding.left, height - padding.bottom);

      values.forEach((value, index) => {
        const x = padding.left + (index / (values.length - 1)) * chartWidth;
        const y = height - padding.bottom - (value / maxValue) * chartHeight;
        ctx.lineTo(x, y);
      });

      ctx.lineTo(width - padding.right, height - padding.bottom);
      ctx.closePath();
      ctx.fill();

      // Draw line
      ctx.strokeStyle = color.line;
      ctx.lineWidth = 3;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();

      values.forEach((value, index) => {
        const x = padding.left + (index / (values.length - 1)) * chartWidth;
        const y = height - padding.bottom - (value / maxValue) * chartHeight;

        if (index === 0) {
          ctx.moveTo(x, y);
        } else {
          ctx.lineTo(x, y);
        }

        // Draw data points
        ctx.fillStyle = color.point;
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, Math.PI * 2);
        ctx.fill();

        // White border for points
        ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Redraw the point
        ctx.fillStyle = color.point;
        ctx.fill();
      });

      ctx.stroke();
    });

    // Draw legend
    const legendY = padding.top - 20;
    let legendX = padding.left;

    datasets.forEach((key, index) => {
      const color = ['rgba(37, 99, 235, 1)', 'rgba(34, 197, 94, 1)', 'rgba(59, 130, 246, 1)'][index];

      // Legend color line
      ctx.strokeStyle = color;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(legendX, legendY);
      ctx.lineTo(legendX + 20, legendY);
      ctx.stroke();

      // Legend text
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(key.charAt(0).toUpperCase() + key.slice(1), legendX + 25, legendY + 4);

      legendX += 100;
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Engagement Metrics', width / 2, 30);
  }

  private drawSimpleAreaChart(ctx: CanvasRenderingContext2D, values: number[]): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 80, bottom: 60, left: 80 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const maxValue = Math.max(...values);

    // Draw grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    // Vertical grid lines
    for (let i = 0; i <= values.length - 1; i++) {
      const x = padding.left + (chartWidth * i) / (values.length - 1);
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // X-axis labels (Day 1, Day 2, etc.)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`Day ${i + 1}`, x, height - padding.bottom + 20);
    }

    // Horizontal grid lines
    for (let i = 0; i <= 4; i++) {
      const y = height - padding.bottom - (chartHeight * i) / 4;
      ctx.beginPath();
      ctx.moveTo(padding.left, y);
      ctx.lineTo(width - padding.right, y);
      ctx.stroke();

      // Y-axis labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'right';
      ctx.fillText(`$${Math.round(maxValue * i / 4)}`, padding.left - 10, y + 4);
    }

    // Create gradient for area fill
    const areaGradient = ctx.createLinearGradient(0, padding.top, 0, height - padding.bottom);
    areaGradient.addColorStop(0, 'rgba(37, 99, 235, 0.4)');
    areaGradient.addColorStop(0.5, 'rgba(37, 99, 235, 0.2)');
    areaGradient.addColorStop(1, 'rgba(37, 99, 235, 0.05)');

    // Draw area fill
    ctx.fillStyle = areaGradient;
    ctx.beginPath();
    ctx.moveTo(padding.left, height - padding.bottom);

    values.forEach((value, index) => {
      const x = padding.left + (index / (values.length - 1)) * chartWidth;
      const y = height - padding.bottom - (value / maxValue) * chartHeight;
      ctx.lineTo(x, y);
    });

    ctx.lineTo(width - padding.right, height - padding.bottom);
    ctx.closePath();
    ctx.fill();

    // Draw line with shadow effect
    ctx.shadowColor = 'rgba(37, 99, 235, 0.3)';
    ctx.shadowBlur = 4;
    ctx.strokeStyle = 'rgba(37, 99, 235, 1)';
    ctx.lineWidth = 3;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();

    values.forEach((value, index) => {
      const x = padding.left + (index / (values.length - 1)) * chartWidth;
      const y = height - padding.bottom - (value / maxValue) * chartHeight;

      if (index === 0) {
        ctx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
      }

      // Draw data points with glow effect
      ctx.shadowColor = 'rgba(37, 99, 235, 0.6)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = 'rgba(37, 99, 235, 1)';
      ctx.beginPath();
      ctx.arc(x, y, 5, 0, Math.PI * 2);
      ctx.fill();

      // White border for points
      ctx.shadowBlur = 0;
      ctx.strokeStyle = 'rgba(255, 255, 255, 1)';
      ctx.lineWidth = 2;
      ctx.stroke();

      // Redraw the point
      ctx.fillStyle = 'rgba(37, 99, 235, 1)';
      ctx.fill();
    });

    ctx.stroke();
    ctx.shadowBlur = 0; // Reset shadow

    // Draw value labels above points
    values.forEach((value, index) => {
      const x = padding.left + (index / (values.length - 1)) * chartWidth;
      const y = height - padding.bottom - (value / maxValue) * chartHeight;

      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`$${value}`, x, y - 15);
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Daily Earnings', width / 2, 30);
  }

  private drawSimpleHorizontalBarChart(ctx: CanvasRenderingContext2D, data: any): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 120, bottom: 60, left: 120 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const maxValue = Math.max(...data.earnings);
    const barHeight = Math.max(30, chartHeight / data.labels.length - 8);

    // Draw horizontal grid lines
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.1)';
    ctx.lineWidth = 1;

    for (let i = 0; i <= 5; i++) {
      const x = padding.left + (chartWidth * i) / 5;
      ctx.beginPath();
      ctx.moveTo(x, padding.top);
      ctx.lineTo(x, height - padding.bottom);
      ctx.stroke();

      // X-axis labels (earnings values)
      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';
      ctx.fillText(`$${Math.round(maxValue * i / 5)}`, x, height - padding.bottom + 20);
    }

    // Trophy colors for top earners
    const trophyColors = [
      { bar: 'rgba(255, 215, 0, 0.8)', border: 'rgba(255, 215, 0, 1)', rank: '🥇' }, // Gold
      { bar: 'rgba(192, 192, 192, 0.8)', border: 'rgba(192, 192, 192, 1)', rank: '🥈' }, // Silver
      { bar: 'rgba(205, 127, 50, 0.8)', border: 'rgba(205, 127, 50, 1)', rank: '🥉' }, // Bronze
      { bar: 'rgba(37, 99, 235, 0.8)', border: 'rgba(37, 99, 235, 1)', rank: '4️⃣' }, // Blue
      { bar: 'rgba(59, 130, 246, 0.8)', border: 'rgba(59, 130, 246, 1)', rank: '5️⃣' }  // Blue
    ];

    data.labels.forEach((label: string, index: number) => {
      const value = data.earnings[index];
      const barWidth = (value / maxValue) * chartWidth;
      const x = padding.left;
      const y = padding.top + (index * (barHeight + 8));

      const colors = trophyColors[index] || trophyColors[trophyColors.length - 1];

      // Draw bar with gradient
      const barGradient = ctx.createLinearGradient(x, 0, x + barWidth, 0);
      barGradient.addColorStop(0, colors.bar.replace('0.8', '0.9'));
      barGradient.addColorStop(1, colors.bar);

      ctx.fillStyle = barGradient;
      ctx.fillRect(x, y, barWidth, barHeight);

      // Draw border
      ctx.strokeStyle = colors.border;
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, barWidth, barHeight);

      // Draw trophy emoji and rank
      ctx.fillStyle = colors.rank;
      ctx.font = '16px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(colors.rank, x - 35, y + barHeight / 2 + 6);

      // Draw value on the bar
      if (barWidth > 80) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`$${value}`, x + barWidth - 10, y + barHeight / 2 + 5);
      }

      // Draw name and earnings outside the bar
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = 'bold 14px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(label, x + barWidth + 15, y + barHeight / 2 + 5);

      ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
      ctx.font = '12px Arial';
      ctx.fillText(`$${value}`, x + barWidth + 15, y + barHeight / 2 + 20);
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Top Earners - This Month', width / 2, 30);

    // Subtitle
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.font = '14px Arial';
    ctx.fillText('Performance leaderboard', width / 2, 50);
  }

  private initializeGeographicChart(): void {
    const canvas = document.getElementById('geographic-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sample geographic data
    const geoData = {
      labels: ['North America', 'Europe', 'Asia Pacific', 'South America', 'Africa', 'Middle East'],
      values: [85, 78, 92, 65, 58, 72],
      colors: ['rgba(37, 99, 235, 0.8)', 'rgba(34, 197, 94, 0.8)', 'rgba(59, 130, 246, 0.8)', 'rgba(245, 158, 11, 0.8)', 'rgba(239, 68, 68, 0.8)', 'rgba(6, 182, 212, 0.8)']
    };

    this.drawGeographicChart(ctx, geoData);
  }

  private initializeCampaignTimelineChart(): void {
    const canvas = document.getElementById('campaign-timeline-chart') as HTMLCanvasElement;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Sample campaign timeline data
    const timelineData = {
      campaigns: ['Welcome Email', 'Product Launch', 'Newsletter', 'Re-engagement', 'Holiday Promo'],
      sent: [1500, 2200, 1800, 1200, 2800],
      delivered: [1425, 2090, 1710, 1140, 2660],
      opened: [427, 627, 513, 342, 798],
      clicked: [85, 125, 103, 68, 160],
      dates: ['Dec 1', 'Dec 5', 'Dec 10', 'Dec 15', 'Dec 20']
    };

    this.drawCampaignTimelineChart(ctx, timelineData);
  }

  private drawGeographicChart(ctx: CanvasRenderingContext2D, data: any): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 80, bottom: 80, left: 100 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    const maxValue = Math.max(...data.values);

    data.labels.forEach((label: string, index: number) => {
      const value = data.values[index];
      const barHeight = (value / maxValue) * chartHeight;
      const x = padding.left + (index * (chartWidth / data.labels.length)) + 20;
      const y = height - padding.bottom - barHeight;

      // Draw bar with gradient
      const barGradient = ctx.createLinearGradient(0, y, 0, y + barHeight);
      barGradient.addColorStop(0, data.colors[index].replace('0.8', '0.9'));
      barGradient.addColorStop(1, data.colors[index]);

      ctx.fillStyle = barGradient;
      ctx.fillRect(x, y, 40, barHeight);

      // Draw border
      ctx.strokeStyle = data.colors[index].replace('0.8', '1');
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, 40, barHeight);

      // Draw value on top
      if (barHeight > 50) {
        ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${value}%`, x + 20, y + barHeight - 15);
      }

      // Draw labels
      ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'center';

      // Wrap long labels
      const words = label.split(' ');
      if (words.length > 1) {
        ctx.fillText(words[0], x + 20, height - padding.bottom + 20);
        ctx.fillText(words[1], x + 20, height - padding.bottom + 35);
      } else {
        ctx.fillText(label, x + 20, height - padding.bottom + 25);
      }
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Geographic Performance - Delivery Rates', width / 2, 30);
  }

  private drawCampaignTimelineChart(ctx: CanvasRenderingContext2D, data: any): void {
    const width = ctx.canvas.width;
    const height = ctx.canvas.height;
    const padding = { top: 60, right: 120, bottom: 80, left: 100 };
    const chartWidth = width - padding.left - padding.right;
    const chartHeight = height - padding.top - padding.bottom;

    // Clear canvas
    ctx.clearRect(0, 0, width, height);

    // Draw background
    const bgGradient = ctx.createLinearGradient(0, 0, 0, height);
    bgGradient.addColorStop(0, 'rgba(255, 255, 255, 0.95)');
    bgGradient.addColorStop(1, 'rgba(255, 255, 255, 0.9)');
    ctx.fillStyle = bgGradient;
    ctx.fillRect(0, 0, width, height);

    // Colors for different metrics
    const colors = [
      { label: 'Sent', color: 'rgba(37, 99, 235, 0.8)', border: 'rgba(37, 99, 235, 1)' },
      { label: 'Delivered', color: 'rgba(34, 197, 94, 0.8)', border: 'rgba(34, 197, 94, 1)' },
      { label: 'Opened', color: 'rgba(245, 158, 11, 0.8)', border: 'rgba(245, 158, 11, 1)' },
      { label: 'Clicked', color: 'rgba(59, 130, 246, 0.8)', border: 'rgba(59, 130, 246, 1)' }
    ];

    const maxValue = Math.max(...data.sent, ...data.delivered, ...data.opened, ...data.clicked);

    data.campaigns.forEach((campaign: string, campaignIndex: number) => {
      const campaignX = padding.left + (campaignIndex * (chartWidth / data.campaigns.length)) + 40;

      // Draw campaign bars
      const metrics = [data.sent[campaignIndex], data.delivered[campaignIndex], data.opened[campaignIndex], data.clicked[campaignIndex]];
      const barWidth = 15;
      const barSpacing = 5;

      metrics.forEach((value, metricIndex) => {
        const barHeight = (value / maxValue) * chartHeight;
        const barX = campaignX + (metricIndex * (barWidth + barSpacing)) - 30;
        const barY = height - padding.bottom - barHeight;

        // Draw bar
        ctx.fillStyle = colors[metricIndex].color;
        ctx.fillRect(barX, barY, barWidth, barHeight);

        // Draw border
        ctx.strokeStyle = colors[metricIndex].border;
        ctx.lineWidth = 1;
        ctx.strokeRect(barX, barY, barWidth, barHeight);
      });

      // Draw campaign label
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = 'bold 12px Arial';
      ctx.textAlign = 'center';
      ctx.save();
      ctx.translate(campaignX, height - padding.bottom + 15);
      ctx.rotate(-Math.PI / 6); // 30 degree rotation
      ctx.fillText(campaign, 0, 0);
      ctx.restore();
    });

    // Draw legend
    const legendY = padding.top - 10;
    let legendX = padding.left;

    colors.forEach((color, index) => {
      // Legend color box
      ctx.fillStyle = color.color;
      ctx.fillRect(legendX, legendY - 8, 12, 12);
      ctx.strokeStyle = color.border;
      ctx.lineWidth = 1;
      ctx.strokeRect(legendX, legendY - 8, 12, 12);

      // Legend text
      ctx.fillStyle = 'rgba(0, 0, 0, 0.8)';
      ctx.font = '12px Arial';
      ctx.textAlign = 'left';
      ctx.fillText(color.label, legendX + 18, legendY + 2);

      legendX += 80;
    });

    // Chart title
    ctx.fillStyle = 'rgba(0, 0, 0, 0.9)';
    ctx.font = 'bold 16px Arial';
    ctx.textAlign = 'center';
    ctx.fillText('Campaign Performance Timeline', width / 2, 30);
  }

  // Utility methods
  getPercentage(value: number = 0, total: number = 1): number {
    if (total === 0) return 0;
    return Math.round((value / total) * 100);
  }

  getTopEarnerName(): string {
    return 'John D.'; // In a real app, this would be calculated from data
  }

  getLastUpdatedTime(): string {
    const now = new Date();
    return now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  }

  onChartTypeChange(type: 'leads' | 'earnings'): void {
    this.selectedChartType = type;
    this.updateUserPerformanceChart();
  }

  getIconSvg(iconName: string): SafeHtml {
    const svg = this.iconMap[iconName] || this.iconMap['server'];
    return this.sanitizer.bypassSecurityTrustHtml(svg);
  }

  get statGroups(): StatCard[][] {
    const chunkSize = 4;
    const groups: StatCard[][] = [];
    for (let i = 0; i < this.stats.length; i += chunkSize) {
      groups.push(this.stats.slice(i, i + chunkSize));
    }
    return groups;
  }
}

