import { ChangeDetectionStrategy, Component } from '@angular/core';
import { OnInit } from '@angular/core';
import { Session } from 'src/app/models/session.model';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { SessionService } from 'src/app/services/session/session.service';

@Component({
  selector: 'app-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GraphComponent implements OnInit {
  constructor(
    private sessionService: SessionService,
    private theme: LightdarkService
  ) {}

  sessions: Session[] = [];
  chartData: any;
  chartOptions: any;

  currentWeekStart: Date = new Date();
  currentWeekEnd: Date = new Date();
  currentDayStart: Date = new Date();
  currentDayEnd: Date = new Date();
  isWeekView: boolean = true;

  darkTheme: boolean = false; // Assume you have a way to determine the theme

  ngOnInit(): void {
    this.sessionService.getSessions().subscribe((sessions) => {
      this.sessions = sessions;
      this.prepareChartData();
    });
    this.darkTheme = this.theme.getTheme() === 'dark';
    this.updateChartOptions();
  }

  updateChartOptions() {
    const textColor = this.darkTheme ? 'white' : 'black';
    const gridColor = this.darkTheme
      ? 'rgba(255, 255, 255, 0.1)'
      : 'rgba(0, 0, 0, 0.1)';
    const backgroundColor = this.darkTheme
      ? 'rgba(0, 0, 0, 0.5)'
      : 'rgba(255, 255, 255, 0.9)';

    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: textColor,
          },
        },
        tooltip: {
          enabled: true,
          mode: 'point',
          intersect: false,
          backgroundColor: backgroundColor,
          borderColor: backgroundColor,
          followCursor: true,
          borderWidth: 1,
          titleColor: textColor,
          bodyColor: textColor,
          callbacks: {
            title: (items: any) => {
              return this.isWeekView
                ? `Date: ${items[0].label}`
                : `Hour: ${items[0].label}`;
            },
            label: (tooltipItem: any) => {
              const totalSeconds = tooltipItem.parsed.y;
              const hours = Math.floor(totalSeconds / 3600);
              const minutes = Math.floor((totalSeconds % 3600) / 60);
              const seconds = totalSeconds % 60;
              if (hours > 0)
                return `Total Time: ${hours}h ${minutes}m ${seconds}s`;
              if (hours === 0 && minutes > 0)
                return `Total Time: ${minutes}m ${seconds}s`;
              if (hours === 0 && minutes === 0)
                return `Total Time: ${seconds}s`;
              return `Total Time: ${hours}h ${minutes}m ${seconds}s`;
            },
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: {
            color: gridColor,
          },
          ticks: {
            color: textColor,
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: {
            color: gridColor,
          },
          ticks: {
            color: textColor,
            stepSize: 30 * 60,
            callback: (value: number) => {
              const hours = Math.floor(value / 3600);
              const minutes = Math.floor((value % 3600) / 60);
              const seconds = value % 60;
              return `${hours}h ${minutes}m ${seconds}s`;
            },
          },
        },
      },
      layout: {
        padding: {
          left: 10,
          right: 10,
          top: 10,
          bottom: 10,
        },
      },
      onClick: (event: any, elements: any) => {
        if (this.isWeekView && elements.length > 0) {
          const index = elements[0].index;
          const clickedDate = new Date(this.chartData.labels[index]);
          this.currentDayStart = new Date(clickedDate);
          this.currentDayEnd = new Date(clickedDate);
          this.currentDayEnd.setDate(this.currentDayEnd.getDate() + 1);
          this.isWeekView = false;
          this.prepareChartData();
        }
      },
    };
  }

  toggleView() {
    this.isWeekView = !this.isWeekView;
    this.prepareChartData();
  }

  changeWeek(weeks: number) {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() + weeks * 7);
    this.currentWeekEnd.setDate(this.currentWeekEnd.getDate() + weeks * 7);
    this.prepareChartData();
  }

  changeDay(days: number) {
    const newStart = new Date(this.currentDayStart);
    newStart.setDate(this.currentDayStart.getDate() + days);
    this.currentDayStart = newStart;
    this.currentDayEnd = new Date(newStart);
    this.currentDayEnd.setDate(this.currentDayEnd.getDate() + 1);
    this.prepareChartData();
  }

  prepareChartData() {
    if (this.isWeekView) {
      this.prepareWeekViewChartData();
    } else {
      this.prepareDayViewChartData();
    }
    this.updateChartOptions();
  }

  prepareWeekViewChartData() {
    const sessionsByDate: { [key: string]: { work: number; break: number } } =
      {};

    this.sessions.forEach((session) => {
      const date = new Date(session.sessionStart).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      if (!sessionsByDate[date]) {
        sessionsByDate[date] = { work: 0, break: 0 };
      }
      if (session.sessionType.toLowerCase() === 'work') {
        sessionsByDate[date].work += session.sessionMinutes;
      } else if (session.sessionType.toLowerCase() === 'break') {
        sessionsByDate[date].break += session.sessionMinutes;
      }
    });

    const weekDates = [];
    for (let i = 0; i < 7; i++) {
      const date = new Date(this.currentWeekStart);
      date.setDate(this.currentWeekStart.getDate() + i);
      weekDates.push(
        date.toLocaleDateString('en-US', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        })
      );
    }

    weekDates.forEach((date) => {
      if (!sessionsByDate[date]) {
        sessionsByDate[date] = { work: 0, break: 0 };
      }
    });

    const uniqueDates = weekDates.sort((a, b) => {
      return new Date(a).getTime() - new Date(b).getTime();
    });

    const workMinutes = uniqueDates.map(
      (date) => sessionsByDate[date].work * 60
    );
    const breakMinutes = uniqueDates.map(
      (date) => sessionsByDate[date].break * 60
    );

    this.chartData = {
      labels: uniqueDates,
      datasets: [
        {
          label: 'Work Time',
          data: workMinutes,
          backgroundColor: 'rgba(54, 162, 235, 0.2)', // Increased transparency
          borderWidth: 1,
          borderColor: 'rgba(54, 162, 235, 0.6)', // Glassy border
          hoverBackgroundColor: 'rgba(54, 162, 235, 0.4)', // Hover effect
        },
        {
          label: 'Break Time',
          data: breakMinutes,
          backgroundColor: 'rgba(255, 99, 132, 0.2)', // Increased transparency
          borderWidth: 1,
          borderColor: 'rgba(255, 99, 132, 0.6)', // Glassy border
          hoverBackgroundColor: 'rgba(255, 99, 132, 0.4)', // Hover effect
        },
      ],
    };
  }

  prepareDayViewChartData() {
    const sessionsByHour: { [key: string]: { work: number; break: number } } =
      {};

    this.sessions.forEach((session) => {
      const sessionStart = new Date(session.sessionStart);
      const sessionEnd = new Date(session.sessionEnd);
      if (
        sessionStart >= this.currentDayStart &&
        sessionEnd < this.currentDayEnd
      ) {
        const hour = sessionStart.getHours().toString();
        if (!sessionsByHour[hour]) {
          sessionsByHour[hour] = { work: 0, break: 0 };
        }
        if (session.sessionType.toLowerCase() === 'work') {
          sessionsByHour[hour].work += session.sessionMinutes;
        } else if (session.sessionType.toLowerCase() === 'break') {
          sessionsByHour[hour].break += session.sessionMinutes;
        }
      }
    });

    const hours = Array.from(Array(24).keys()).map((hour) => hour.toString());
    const workMinutes = hours.map(
      (hour) => sessionsByHour[hour]?.work * 60 || 0
    );
    const breakMinutes = hours.map(
      (hour) => sessionsByHour[hour]?.break * 60 || 0
    );

    this.chartData = {
      labels: hours,
      datasets: [
        {
          label: 'Work Time',
          data: workMinutes,
          backgroundColor: 'rgba(54, 162, 235, 0.2)', // Increased transparency
          borderWidth: 1,
          borderColor: 'rgba(54, 162, 235, 0.6)', // Glassy border
          hoverBackgroundColor: 'rgba(54, 162, 235, 0.4)', // Hover effect
        },
        {
          label: 'Break Time',
          data: breakMinutes,
          backgroundColor: 'rgba(255, 99, 132, 0.2)', // Increased transparency
          borderWidth: 1,
          borderColor: 'rgba(255, 99, 132, 0.6)', // Glassy border
          hoverBackgroundColor: 'rgba(255, 99, 132, 0.4)', // Hover effect
        },
      ],
    };
  }

  getDisplayDate(): string {
    if (this.isWeekView) {
      const weekEnd = new Date(this.currentWeekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      return `${this.currentWeekStart.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      })} - ${weekEnd.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })}`;
    }
    return this.currentDayStart.toLocaleDateString('en-US', {
      weekday: 'long',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }
}
