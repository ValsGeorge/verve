import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  OnDestroy,
  OnInit,
} from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { ModalPanelService } from '../../services/modal-panel/modal-panel.service';

@Component({
  selector: 'app-core',
  templateUrl: './core.component.html',
  styleUrls: ['./core.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CoreComponent implements OnInit, OnDestroy {
  isMobile: boolean = false;
  boardId: string = '';

  private resizeListener = () => this.checkScreenSize();

  constructor(
    private modalPanelService: ModalPanelService,
    private route: ActivatedRoute,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit() {
    this.checkScreenSize();
    this.setupResizeListener();

    // Get boardId from route params
    this.route.params.subscribe((params) => {
      this.boardId = params['boardId'];
    });
  }

  ngOnDestroy() {
    window.removeEventListener('resize', this.resizeListener);
  }

  private checkScreenSize() {
    const isMobile = window.innerWidth <= 768;
    if (isMobile !== this.isMobile) {
      this.isMobile = isMobile;
      this.cdr.markForCheck();
    }
  }

  private setupResizeListener() {
    window.addEventListener('resize', this.resizeListener);
  }

  openNavbar() {
    this.modalPanelService.openMobileNavbar();
  }

  openTimer() {
    this.modalPanelService.openMobileTimer({ boardId: this.boardId });
  }
}
