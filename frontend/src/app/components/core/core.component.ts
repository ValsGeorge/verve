import { Component, OnInit } from '@angular/core';
import { ModalPanelService } from '../../services/modal-panel/modal-panel.service';

@Component({
  selector: 'app-core',
  templateUrl: './core.component.html',
  styleUrls: ['./core.component.css'],
})
export class CoreComponent implements OnInit {
  isMobile: boolean = false;

  constructor(private modalPanelService: ModalPanelService) {}

  ngOnInit() {
    this.checkScreenSize();
    this.setupResizeListener();
  }

  private checkScreenSize() {
    this.isMobile = window.innerWidth <= 768;
  }

  private setupResizeListener() {
    window.addEventListener('resize', () => {
      this.checkScreenSize();
    });
  }

  openNavbar() {
    this.modalPanelService.openMobileNavbar();
  }

  openTimer() {
    this.modalPanelService.openMobileTimer();
  }
}
