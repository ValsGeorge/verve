import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { FormBuilder, FormGroup } from '@angular/forms';
import { User } from 'src/app/models/user.model';
import { AuthService } from 'src/app/services/auth/auth.service';
import { ToastService } from 'src/app/services/toast/toast.service';
import {
  animate,
  state,
  style,
  transition,
  trigger,
} from '@angular/animations';

import { CategoryService } from 'src/app/services/category/category.service';
import { TaskService } from 'src/app/services/task/task.service';
import { SessionService } from 'src/app/services/session/session.service';
import { Category } from 'src/app/models/category.model';
import { Task } from 'src/app/models/task.model';
import { Session } from 'src/app/models/session.model';
import { callback } from 'chart.js/dist/helpers/helpers.core';
@Component({
  selector: 'app-profile',
  templateUrl: './profile.component.html',
  styleUrls: ['./profile.component.css'],
  animations: [
    trigger('slideInOut', [
      state(
        'in',
        style({
          transform: 'translateY(0)',
          opacity: 1,
        })
      ),
      state(
        'out',
        style({
          transform: 'translateY(100%)',
          opacity: 0,
        })
      ),
      transition('in => out', [animate('0.5s ease-in')]),
      transition('out => in', [animate('0.5s ease-out')]),
    ]),
  ],
})
export class ProfileComponent implements OnInit {
  user: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };

  originalUser: User = {
    id: '',
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    profilePicture: '',
  };
  accountForm: FormGroup;

  tabs: any = [
    {
      name: 'Account',
      subTabs: [],
    },
    {
      name: 'Statistics',
      subTabs: ['To do', 'Session'],
    },
    {
      name: 'Option 3',
      subTabs: [],
    },
  ];

  selectedTab: any = this.tabs[0];
  selectedSubTab: string = this.tabs[0].subTabs[0];

  hovered: boolean = false;
  selectedFile: File | null = null;
  previewImage: string | ArrayBuffer | null = null;
  showSavePopup: boolean = false;

  @ViewChild('fileInput') fileInput!: ElementRef;

  isFormEdited: boolean = false;

  categories: Category[] = [];
  tasks: Task[] = [];
  sessions: Session[] = [];
  mostUsedCategory: any = null;
  chartData: any;
  chartOptions: any;

  currentWeekStart: Date = new Date();
  currentWeekEnd: Date = new Date();
  currentDay: Date = new Date();
  isWeekView: boolean = true;

  constructor(
    private fb: FormBuilder,
    private authService: AuthService,
    private toastService: ToastService,
    private categoryService: CategoryService,
    private taskService: TaskService,
    private sessionService: SessionService
  ) {
    this.accountForm = this.fb.group({
      id: '',
      username: '',
      email: '',
      currentPassword: '',
      password: '',
      confirmPassword: '',
      profilePicture: '',
    });

    this.getUser();

    this.accountForm.patchValue({
      id: this.user.id,
      username: this.user.username,
      email: this.user.email,
      password: this.user.password,
      confirmPassword: this.user.confirmPassword,
      profilePicture: this.user.profilePicture,
    });
  }

  ngOnInit(): void {
    // ! revert this to 0 0
    this.selectTab(this.tabs[1]);
    this.selectSubTab(this.tabs[1].subTabs[1]);

    this.accountForm.statusChanges.subscribe((status) => {
      this.showSavePopup = this.accountForm.dirty;
    });

    if (this.user) {
      this.originalUser = { ...this.user };

      this.accountForm.patchValue({
        id: this.user.id,
        username: this.user.username,
        email: this.user.email,
        password: this.user.password,
        confirmPassword: this.user.confirmPassword,
        profilePicture: this.user.profilePicture,
      });

      this.getStatistics();
    }

    this.accountForm.valueChanges.subscribe((value) => {
      const isUsernameSame = value.username === this.originalUser.username;
      const isEmailSame = value.email === this.originalUser.email;
      const isOldPasswordChanged =
        value.currentPassword !== this.originalUser.password;
      const isPasswordChanged = value.password !== this.originalUser.password;
      const isConfirmPasswordChanged =
        value.confirmPassword !== this.originalUser.confirmPassword;

      this.isFormEdited =
        !isUsernameSame ||
        !isEmailSame ||
        (isOldPasswordChanged && isPasswordChanged && isConfirmPasswordChanged);
    });
  }

  getUser() {
    this.authService.getUser().subscribe((user) => {
      this.user = user;
      this.getProfilePicture();
    });
  }

  selectTab(tab: string) {
    this.selectedTab = tab;
    this.selectSubTab(this.selectedTab.subTabs[0]);
  }

  selectSubTab(selectedSubTab: string) {
    console.log('selectedSubTab: ', selectedSubTab);
    this.selectedSubTab = selectedSubTab;
  }

  resetForm() {
    this.accountForm.reset();
    this.selectedFile = null;
    this.previewImage = null;
    this.showSavePopup = false;

    this.isFormEdited = false;
  }

  updateAccount() {
    const updatedUser: any = {};
    const formValue = this.accountForm.value;

    for (const key in formValue) {
      if (formValue[key] && formValue[key] !== this.user[key as keyof User]) {
        updatedUser[key] = formValue[key];
      }
      updatedUser['id'] = this.user.id;
    }

    // if the user selected a new profile picture, update it
    if (this.selectedFile) {
      this.saveProfilePicture();
    }

    this.authService.updateUser(updatedUser).subscribe(
      (response) => {
        this.toastService.showToast(
          'success-toast',
          'Success',
          'Account updated successfully'
        );
        this.authService.getUser().subscribe((user) => {
          this.user = user;
        });
        this.originalUser = { ...this.user };
        this.isFormEdited = false;
      },
      (error) => {
        this.toastService.showToast(
          'error-toast',
          'Error',
          error.error.message
        );
      }
    );

    this.accountForm.reset();
    this.showSavePopup = false;
  }

  getProfilePicture() {
    this.user.profilePicture = this.authService.getProfilePictureUrl(
      this.user.id
    );
  }

  onFileSelected(event: any) {
    const fileInput = event.target as HTMLInputElement;
    const file = fileInput.files?.[0];
    if (file) {
      this.selectedFile = file;

      const reader = new FileReader();
      reader.onload = () => {
        this.previewImage = reader.result;
      };
      reader.readAsDataURL(file);
      this.isFormEdited = true;
    }
  }

  saveProfilePicture() {
    if (this.selectedFile) {
      const formData = new FormData();
      formData.append('profilePicture', this.selectedFile);

      this.authService
        .uploadProfilePicture(this.user.id, this.selectedFile)
        .subscribe((response) => {
          this.getProfilePicture();
          this.selectedFile = null;
          this.previewImage = null;
        });
    }
  }

  uploadImage() {
    this.fileInput.nativeElement.click();
  }

  // ? Statistics

  getStatistics() {
    this.categoryService.getCategories().subscribe((categories: any) => {
      this.categories = categories;
      this.calculateMostUsedCategory();
    });
    this.taskService.getTasks().subscribe((tasks: any) => {
      this.tasks = tasks;
    });

    this.sessionService.getSessions().subscribe((sessions: any) => {
      this.sessions = sessions;
      this.currentWeekStart = this.getStartOfWeek(new Date());
      this.currentWeekEnd = this.getEndOfWeek(new Date());
      this.currentDay = new Date();
      this.prepareChartData();
    });
  }

  calculateMostUsedCategory() {
    if (this.categories.length === 0) {
      return;
    }

    const categoryUsage = this.categories.map((category) => {
      const count = this.tasks.filter(
        (task) => task.category === category.id
      ).length;
      return { name: category.name, count: count };
    });

    this.mostUsedCategory = categoryUsage.reduce(
      (max, category) => (category.count > max.count ? category : max),
      categoryUsage[0]
    );
  }

  async generateDummyData() {
    const dummySessions: Session[] = [];
    const sessionTypes = ['Work', 'Break'];

    // Define a function to wait for a specified time
    const wait = (ms: number) =>
      new Promise((resolve) => setTimeout(resolve, ms));

    let lastSessionTypeIndex = -1; // Initialize to -1 to start with 'Work'

    for (let i = 0; i < 30; i++) {
      const currentDate = new Date();
      currentDate.setDate(currentDate.getDate() - i);

      const numberOfSessions = Math.floor(Math.random() * 2) + 3; // 3-4 sessions per day

      for (let j = 0; j < numberOfSessions; j++) {
        // Alternate between 'Work' and 'Break'
        lastSessionTypeIndex = (lastSessionTypeIndex + 1) % 2;
        const sessionType = sessionTypes[lastSessionTypeIndex];

        const sessionMinutes =
          sessionType === 'Work'
            ? Math.floor(Math.random() * 91) + 30 // Work sessions: 30-120 mins
            : Math.floor(Math.random() * 16) + 5; // Break sessions: 5-20 mins

        const sessionStart = new Date(currentDate);
        sessionStart.setHours(
          Math.floor(Math.random() * 24),
          Math.floor(Math.random() * 60)
        );
        sessionStart.setSeconds(0);

        const sessionEnd = new Date(sessionStart);
        sessionEnd.setMinutes(sessionStart.getMinutes() + sessionMinutes);
        sessionEnd.setSeconds(0);

        // Save the session after a delay of 100 milliseconds
        this.sessionService
          .saveSession({
            id: '',
            session_type: sessionType,
            session_start: sessionStart,
            session_end: sessionEnd,
            session_hours: Math.floor(sessionMinutes / 60),
            session_minutes: sessionMinutes % 60,
            session_seconds: 0,
          })
          .subscribe(); // Use subscribe to trigger the HTTP call

        // Await a small delay between session saves
        await wait(100);
      }
    }
  }

  getStartOfWeek(date: Date): Date {
    const start = new Date(date);
    const day = start.getDay();
    const diff = start.getDate() - day + (day == 0 ? -6 : 1); // adjust when day is sunday
    start.setDate(diff);
    start.setHours(0, 0, 0, 0);
    return start;
  }

  getEndOfWeek(date: Date): Date {
    const end = new Date(date);
    const day = end.getDay();
    const diff = end.getDate() - day + (day == 0 ? 0 : 7); // adjust when day is sunday
    end.setDate(diff);
    end.setHours(23, 59, 59, 999);
    return end;
  }

  changeWeek(weeks: number) {
    this.currentWeekStart.setDate(this.currentWeekStart.getDate() + weeks * 7);
    this.currentWeekEnd.setDate(this.currentWeekEnd.getDate() + weeks * 7);
    this.prepareChartData();
  }

  setDayView() {
    this.isWeekView = false;
    this.prepareChartData();
  }

  setWeekView() {
    this.isWeekView = true;
    this.prepareChartData();
  }

  changeDay(days: number) {
    this.currentDay.setDate(this.currentDay.getDate() + days);
    this.prepareChartData();
  }

  prepareChartData() {
    const sessionsByDate: { [key: string]: { work: number; break: number } } =
      {};

    this.sessions.forEach((session) => {
      const date = new Date(session.session_start).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      });
      if (!sessionsByDate[date]) {
        sessionsByDate[date] = { work: 0, break: 0 };
      }
      if (session.session_type.toLowerCase() === 'work') {
        sessionsByDate[date].work += session.session_minutes;
      } else if (session.session_type.toLowerCase() === 'break') {
        sessionsByDate[date].break += session.session_minutes;
      }
    });

    // Generate all dates for the current week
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

    // Ensure all week dates are in sessionsByDate
    weekDates.forEach((date) => {
      if (!sessionsByDate[date]) {
        sessionsByDate[date] = { work: 0, break: 0 };
      }
    });

    // Get the dates and sort them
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
          backgroundColor: 'rgba(54, 162, 235, 0.4)',
          borderWidth: 1,
          borderColor: 'rgba(54, 162, 235, 1)',
        },
        {
          label: 'Break Time',
          data: breakMinutes,
          backgroundColor: 'rgba(255, 99, 132, 0.4)',
          borderWidth: 1,
          borderColor: 'rgba(255, 99, 132, 1)',
        },
      ],
    };

    this.chartOptions = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: 'white',
          },
        },
        tooltip: {
          enabled: true,
          mode: 'point',
          intersect: false,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          borderColor: 'rgba(0, 0, 0, 0.5)',
          followCursor: true,
          borderWidth: 1,
          titleColor: 'white',
          bodyColor: 'white',
          callbacks: {
            title: (items: any) => {
              return items[0].label;
            },
            label: (tooltipItem: any) => {
              const totalSeconds = tooltipItem.parsed.y;
              const hours = Math.floor(totalSeconds / 3600);
              const minutes = Math.floor((totalSeconds % 3600) / 60);
              const seconds = totalSeconds % 60;
              return `Total Time: ${hours}h ${minutes}m ${seconds}s`;
            },
          },
        },
      },
      scales: {
        x: {
          stacked: true,
          grid: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
          ticks: {
            color: 'white',
            maxRotation: 90,
            minRotation: 45,
            callback: (value: any, index: any, values: any) => {
              const date = new Date(this.chartData.labels[value]);
              return date.toLocaleDateString('en-UK', {
                month: 'numeric',
                day: 'numeric',
              });
            },
          },
        },
        y: {
          stacked: true,
          beginAtZero: true,
          grid: {
            color: 'rgba(255, 255, 255, 0.1)',
          },
          ticks: {
            color: 'white',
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
    };
  }

  // ? Option 3
}
