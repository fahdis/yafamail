import { Component, Input, forwardRef, Output, EventEmitter } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';

@Component({
  selector: 'app-file-upload',
  templateUrl: './file-upload.component.html',
  styleUrls: ['./file-upload.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => FileUploadComponent),
      multi: true
    }
  ]
})
export class FileUploadComponent implements ControlValueAccessor {
  @Input() label = 'Upload File';
  @Input() helpText = '';
  @Input() accept = '*/*';  // e.g., '.pem,.key', 'image/*', '.csv,.xlsx'
  @Input() maxSize = 10485760; // 10MB default
  @Input() showPreview = true;
  @Input() multiple = false;
  @Output() fileSelected = new EventEmitter<File | File[]>();

  selectedFile: File | null = null;
  selectedFiles: File[] = [];
  errorMessage = '';
  isDragging = false;

  private onChange: (value: File | File[] | null) => void = () => {};
  private onTouched: () => void = () => {};
  disabled = false;

  writeValue(value: File | File[] | null): void {
    if (Array.isArray(value)) {
      this.selectedFiles = value;
      this.selectedFile = null;
    } else {
      this.selectedFile = value;
      this.selectedFiles = [];
    }
  }

  registerOnChange(fn: (value: File | File[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(isDisabled: boolean): void {
    this.disabled = isDisabled;
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (!input.files || input.files.length === 0) return;

    this.handleFiles(input.files);
  }

  onDragOver(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    if (!this.disabled) {
      this.isDragging = true;
    }
  }

  onDragLeave(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;
  }

  onDrop(event: DragEvent): void {
    event.preventDefault();
    event.stopPropagation();
    this.isDragging = false;

    if (this.disabled) return;

    const files = event.dataTransfer?.files;
    if (files && files.length > 0) {
      this.handleFiles(files);
    }
  }

  private handleFiles(fileList: FileList): void {
    this.errorMessage = '';

    if (this.multiple) {
      const filesArray = Array.from(fileList);

      // Validate each file
      for (const file of filesArray) {
        if (!this.validateFile(file)) {
          return;
        }
      }

      this.selectedFiles = filesArray;
      this.selectedFile = null;
      this.onChange(this.selectedFiles);
      this.fileSelected.emit(this.selectedFiles);
    } else {
      const file = fileList[0];

      if (!this.validateFile(file)) {
        return;
      }

      this.selectedFile = file;
      this.selectedFiles = [];
      this.onChange(this.selectedFile);
      this.fileSelected.emit(this.selectedFile);
    }

    this.onTouched();
  }

  private validateFile(file: File): boolean {
    // Check file size
    if (file.size > this.maxSize) {
      this.errorMessage = `File size exceeds maximum allowed size of ${this.formatFileSize(this.maxSize)}`;
      return false;
    }

    // Check file type if accept is specified
    if (this.accept && this.accept !== '*/*') {
      const acceptedTypes = this.accept.split(',').map(t => t.trim());
      const fileExtension = '.' + file.name.split('.').pop();
      const fileMimeType = file.type;

      const isAccepted = acceptedTypes.some(type => {
        if (type.startsWith('.')) {
          return fileExtension.toLowerCase() === type.toLowerCase();
        } else if (type.endsWith('/*')) {
          const mimeCategory = type.split('/')[0];
          return fileMimeType.startsWith(mimeCategory);
        } else {
          return fileMimeType === type;
        }
      });

      if (!isAccepted) {
        this.errorMessage = `File type not accepted. Allowed types: ${this.accept}`;
        return false;
      }
    }

    return true;
  }

  removeFile(index?: number): void {
    if (this.disabled) return;

    if (this.multiple && index !== undefined) {
      this.selectedFiles.splice(index, 1);
      this.onChange(this.selectedFiles.length > 0 ? this.selectedFiles : null);
    } else {
      this.selectedFile = null;
      this.selectedFiles = [];
      this.onChange(null);
    }

    this.errorMessage = '';
    this.onTouched();
  }

  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';

    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));

    return Math.round(bytes / Math.pow(k, i) * 100) / 100 + ' ' + sizes[i];
  }

  getFileIcon(fileName: string): string {
    const ext = fileName.split('.').pop()?.toLowerCase();

    switch (ext) {
      case 'pdf':
        return '📄';
      case 'doc':
      case 'docx':
        return '📝';
      case 'xls':
      case 'xlsx':
      case 'csv':
        return '📊';
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
      case 'svg':
        return '🖼️';
      case 'zip':
      case 'rar':
      case '7z':
        return '🗜️';
      case 'pem':
      case 'key':
      case 'crt':
        return '🔐';
      default:
        return '📎';
    }
  }

  isImage(fileName: string): boolean {
    const ext = fileName.split('.').pop()?.toLowerCase();
    return ['jpg', 'jpeg', 'png', 'gif', 'svg', 'webp'].includes(ext || '');
  }

  getImagePreview(file: File): string {
    return URL.createObjectURL(file);
  }
}
