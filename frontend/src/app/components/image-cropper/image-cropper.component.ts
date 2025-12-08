import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  Input,
  Output,
} from '@angular/core';
import { ImageCroppedEvent, LoadedImage } from 'ngx-image-cropper';

@Component({
  selector: 'app-image-cropper',
  templateUrl: './image-cropper.component.html',
  styleUrls: ['./image-cropper.component.css'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ImageCropperComponent {
  @Input() imageFile: File | null = null;
  @Output() croppedImage = new EventEmitter<File>();
  @Output() cancel = new EventEmitter<void>();

  imageChangedEvent: any = '';
  croppedImageUrl: any = '';

  ngOnInit() {
    if (this.imageFile) {
      // Create a fake event object
      this.imageChangedEvent = {
        target: {
          files: [this.imageFile],
        },
      };
    }
  }

  imageCropped(event: ImageCroppedEvent) {
    this.croppedImageUrl = event.base64;
  }

  loadImageFailed() {
    console.error('Load image failed');
  }

  saveCroppedImage() {
    if (this.croppedImageUrl) {
      // Convert base64 to File object
      const base64 = this.croppedImageUrl.split(',')[1];
      const imageName = this.imageFile?.name || 'cropped-image.png';
      const imageBlob = this.dataURItoBlob(base64);
      const file = new File([imageBlob], imageName, { type: 'image/png' });

      this.croppedImage.emit(file);
    }
  }

  cancelCropping() {
    this.cancel.emit();
  }

  private dataURItoBlob(dataURI: string) {
    const byteString = window.atob(dataURI);
    const arrayBuffer = new ArrayBuffer(byteString.length);
    const int8Array = new Uint8Array(arrayBuffer);
    for (let i = 0; i < byteString.length; i++) {
      int8Array[i] = byteString.charCodeAt(i);
    }
    return new Blob([int8Array], { type: 'image/png' });
  }
}
