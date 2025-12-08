import { ChangeDetectionStrategy, Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ModalPanelService } from '../../services/modal-panel/modal-panel.service';

@Component({
  selector: 'app-core',
  templateUrl: './core.component.html',
  styleUrls: ['./core.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreComponent implements OnInit {
  isMobile: boolean = false;
  boardId: string = '';

  constructor(
    private modalPanelService: ModalPanelService,
    private route: ActivatedRoute
  ) {}

  ngOnInit() {
    this.checkScreenSize();
    this.setupResizeListener();

    // Get boardId from route params
    this.route.params.subscribe((params) => {
      this.boardId = params['boardId'];
    });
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
    this.modalPanelService.openMobileTimer({ boardId: this.boardId });
  }
}
