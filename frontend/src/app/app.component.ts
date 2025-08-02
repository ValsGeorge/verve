import { Component, OnInit, OnDestroy } from '@angular/core';
import { LightdarkService } from 'src/app/services/lightdark/lightdark.service';
import { AuthService } from './services/auth/auth.service';
import { SocketService } from './services/socket/socket.service';
import { ModalPanelService } from './services/modal-panel/modal-panel.service';
import { environment } from 'src/environments/environment';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
})
export class AppComponent implements OnInit, OnDestroy {
  title = 'Verve';

  isLoading = true;
  modalVisible: boolean = false;
  modalDirection: 'left' | 'right' | 'top' | 'bottom' = 'left';
  modalContent: 'navbar' | 'timer' | 'custom' = 'navbar';
  private subscriptions: Subscription[] = [];

  constructor(
    private lightdarkService: LightdarkService,
    private authService: AuthService,
    private socketService: SocketService,
    private modalPanelService: ModalPanelService
  ) {}

  ngOnInit(): void {
    this.authService.refreshToken().subscribe({
      next: (res) => {},
      error: (err) => {
        console.log(err);
      },
    });

    // Check if the user has a theme preference
    const themes = ['light', 'dark', 'darker'];
    const themeColor = localStorage.getItem('themeColor') || 'dark';

    const accentColor = localStorage.getItem('accentColor') || 'blue';

    if (!themes.includes(themeColor)) {
      localStorage.setItem('themeColor', 'dark');
      this.lightdarkService.toggleTheme('dark');
    } else {
      this.lightdarkService.toggleTheme(themeColor);
    }
    // Set accent color
    this.lightdarkService.setAccentColor(accentColor);

    this.isLoading = false;

    this.socketService.setupSocketConnection();

    // Setup modal panel subscription
    this.setupModalPanelSubscription();
  }

  ngOnDestroy() {
    this.subscriptions.forEach((sub) => sub.unsubscribe());
  }

  private setupModalPanelSubscription() {
    const subscription = this.modalPanelService
      .getPanelState()
      .subscribe((config) => {
        this.modalVisible = config.visible;
        this.modalDirection = config.direction;
        this.modalContent = config.content;
      });
    this.subscriptions.push(subscription);
  }

  onModalVisibilityChange(visible: boolean) {
    if (!visible) {
      this.modalPanelService.close();
    }
  }

  onModalClosed() {
    this.modalPanelService.close();
  }

  toggleTheme(color: string): void {
    this.lightdarkService.toggleTheme(color);
  }
  changeAccentColor(color: string): void {
    localStorage.setItem('accentColor', color);
    this.lightdarkService.setAccentColor(color);
  }
}
