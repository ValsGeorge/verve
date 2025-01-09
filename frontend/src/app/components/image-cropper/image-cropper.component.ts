import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  HostListener,
} from '@angular/core';

@Component({
  selector: 'app-image-cropper',
  templateUrl: './image-cropper.component.html',
  styleUrls: ['./image-cropper.component.css'],
})
export class ImageCropperComponent {
  @Input() imageFile: File | null = null;
  @Output() croppedImage = new EventEmitter<File>();
  @Output() cancel = new EventEmitter<void>();

  @ViewChild('canvas') canvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('cropArea') cropArea!: ElementRef<HTMLDivElement>;

  imageUrl: string | null = null;
  isDragging = false;
  startX = 0;
  startY = 0;
  cropX = 0;
  cropY = 0;
  cropSize = 200; // Default crop area size
  scale = 1;
  minCropSize = 100;
  maxCropSize = 400;
  zoomLevel = 1;
  minZoom = 0.5;
  maxZoom = 3;
  isResizing = false;
  resizeStartX = 0;
  resizeStartY = 0;
  initialCropSize = 0;
  imageWidth = 0;
  imageHeight = 0;
  containerWidth = 500;
  imageCenter = { x: 0, y: 0 };

  ngOnInit() {
    if (this.imageFile) {
      const reader = new FileReader();
      reader.onload = (e) => {
        this.imageUrl = e.target?.result as string;
        this.loadImage();
      };
      reader.readAsDataURL(this.imageFile);
    }
  }

  loadImage() {
    const img = new Image();
    img.onload = () => {
      const canvas = this.canvas.nativeElement;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      // Store original image dimensions
      this.imageWidth = img.width;
      this.imageHeight = img.height;

      // Calculate scaled dimensions
      const scale = (this.containerWidth / img.width) * this.zoomLevel;
      const scaledWidth = img.width * scale;
      const scaledHeight = img.height * scale;

      // Set canvas size
      canvas.width = this.containerWidth;
      canvas.height = (this.containerWidth * img.height) / img.width;

      // Calculate center position
      const centerX = (canvas.width - scaledWidth) / 2;
      const centerY = (canvas.height - scaledHeight) / 2;

      // Clear canvas
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw image centered
      ctx.drawImage(img, centerX, centerY, scaledWidth, scaledHeight);

      // Initialize or update crop area position
      if (this.cropX === 0 && this.cropY === 0) {
        this.cropX = (canvas.width - this.cropSize) / 2;
        this.cropY = (canvas.height - this.cropSize) / 2;
      } else {
        // Maintain crop position relative to zoom
        const relativeX = this.cropX / canvas.width;
        const relativeY = this.cropY / canvas.height;
        this.cropX = Math.min(
          relativeX * canvas.width,
          canvas.width - this.cropSize
        );
        this.cropY = Math.min(
          relativeY * canvas.height,
          canvas.height - this.cropSize
        );
      }

      this.imageCenter = {
        x: canvas.width / 2,
        y: canvas.height / 2,
      };
    };
    img.src = this.imageUrl!;
  }

  onMouseDown(event: MouseEvent) {
    this.isDragging = true;
    this.startX = event.clientX - this.cropX;
    this.startY = event.clientY - this.cropY;
  }

  onMouseMove(event: MouseEvent) {
    if (!this.isDragging) return;

    const canvas = this.canvas.nativeElement;
    let newX = event.clientX - this.startX;
    let newY = event.clientY - this.startY;

    // Constrain crop area within canvas bounds
    newX = Math.max(0, Math.min(newX, canvas.width - this.cropSize));
    newY = Math.max(0, Math.min(newY, canvas.height - this.cropSize));

    this.cropX = newX;
    this.cropY = newY;
  }

  onMouseUp() {
    this.isDragging = false;
  }

  saveCroppedImage() {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set output size to 500x500
    canvas.width = 500;
    canvas.height = 500;

    // Calculate the scale factor between original and displayed image
    const displayedScale =
      (this.containerWidth / this.imageWidth) * this.zoomLevel;

    // Calculate the actual coordinates in the original image
    const sourceX =
      (this.cropX -
        (this.containerWidth - this.imageWidth * displayedScale) / 2) /
      displayedScale;
    const sourceY =
      (this.cropY -
        (this.canvas.nativeElement.height - this.imageHeight * displayedScale) /
          2) /
      displayedScale;
    const sourceSize = this.cropSize / displayedScale;

    // Draw cropped area
    ctx.drawImage(
      this.canvas.nativeElement,
      this.cropX,
      this.cropY,
      this.cropSize,
      this.cropSize,
      0,
      0,
      500,
      500
    );

    canvas.toBlob((blob) => {
      if (blob) {
        const file = new File(
          [blob],
          this.imageFile?.name || 'cropped-image.png',
          {
            type: 'image/png',
          }
        );
        this.croppedImage.emit(file);
      }
    }, 'image/png');
  }

  cancelCropping() {
    this.cancel.emit();
  }

  onWheel(event: WheelEvent) {
    event.preventDefault();
    const delta = event.deltaY > 0 ? -0.1 : 0.1;
    const rect = this.canvas.nativeElement.getBoundingClientRect();
    const mouseX = event.clientX - rect.left;
    const mouseY = event.clientY - rect.top;

    // Store relative position of crop area before zoom
    const relativeX =
      (this.cropX + this.cropSize / 2 - mouseX) / this.zoomLevel;
    const relativeY =
      (this.cropY + this.cropSize / 2 - mouseY) / this.zoomLevel;

    // Update zoom
    const oldZoom = this.zoomLevel;
    this.setZoom(this.zoomLevel + delta);

    // Adjust crop position to maintain relative position to mouse
    if (oldZoom !== this.zoomLevel) {
      this.cropX = mouseX + relativeX * this.zoomLevel - this.cropSize / 2;
      this.cropY = mouseY + relativeY * this.zoomLevel - this.cropSize / 2;

      // Ensure crop area stays within bounds
      const canvas = this.canvas.nativeElement;
      this.cropX = Math.max(
        0,
        Math.min(this.cropX, canvas.width - this.cropSize)
      );
      this.cropY = Math.max(
        0,
        Math.min(this.cropY, canvas.height - this.cropSize)
      );
    }
  }

  setZoom(newZoom: number) {
    const oldZoom = this.zoomLevel;
    this.zoomLevel = Math.max(this.minZoom, Math.min(this.maxZoom, newZoom));

    if (oldZoom !== this.zoomLevel) {
      this.loadImage(); // Reload image with new zoom
    }
  }

  onResizeStart(event: MouseEvent, direction: string) {
    event.stopPropagation();
    this.isResizing = true;
    this.resizeStartX = event.clientX;
    this.resizeStartY = event.clientY;
    this.initialCropSize = this.cropSize;
  }

  onResizeMove(event: MouseEvent) {
    if (!this.isResizing) return;

    const deltaX = event.clientX - this.resizeStartX;
    const deltaY = event.clientY - this.resizeStartY;
    const delta = Math.max(deltaX, deltaY);

    const newSize = Math.max(
      this.minCropSize,
      Math.min(this.maxCropSize, this.initialCropSize + delta)
    );

    // Ensure crop area stays within canvas bounds
    const canvas = this.canvas.nativeElement;
    if (
      this.cropX + newSize <= canvas.width &&
      this.cropY + newSize <= canvas.height
    ) {
      this.cropSize = newSize;
    }
  }

  onResizeEnd() {
    this.isResizing = false;
  }

  @HostListener('wheel', ['$event'])
  onWheelEvent(event: WheelEvent) {
    this.onWheel(event);
  }

  @HostListener('document:mousemove', ['$event'])
  onDocumentMouseMove(event: MouseEvent) {
    if (this.isDragging) {
      this.onMouseMove(event);
    }
    if (this.isResizing) {
      this.onResizeMove(event);
    }
  }

  @HostListener('document:mouseup')
  onDocumentMouseUp() {
    this.onMouseUp();
    this.onResizeEnd();
  }
}
