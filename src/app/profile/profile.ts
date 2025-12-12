// src/app/profile/profile.ts
import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { firstValueFrom } from 'rxjs';
import { RouterLink } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { ProfilePhotoService } from '../services/profile-photo.service';

@Component({
  selector: 'app-profile',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './profile.html',
  styleUrls: ['./profile.scss'],
})
export class ProfileComponent {
  private auth = inject(AuthService);
  private photoService = inject(ProfilePhotoService);

  user$ = this.auth.currentUser$;

  isUploading = false;
  uploadError = '';
  uploadSuccess = '';
  previewUrl: string | null = null;
  private selectedFile: File | null = null;

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.uploadError = '';
    this.uploadSuccess = '';
    this.previewUrl = null;
    this.selectedFile = null;

    if (!file) return;

    if (!file.type.startsWith('image/')) {
      this.uploadError = 'Please choose an image file (.jpg / .png).';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      this.previewUrl = reader.result as string;
    };
    reader.readAsDataURL(file);

    this.selectedFile = file;
  }

  async onUpload(): Promise<void> {
    this.uploadError = '';
    this.uploadSuccess = '';

    const user = await firstValueFrom(this.user$);
    if (!user) {
      this.uploadError = 'You must be logged in to upload a photo.';
      return;
    }

    if (!this.selectedFile) {
      this.uploadError = 'Please choose a photo first.';
      return;
    }

    this.isUploading = true;
    try {
      // ✅ теперь сжатие идёт в Web Worker (внутри сервиса)
      const url = await this.photoService.uploadProfilePhoto(
        user.uid,
        this.selectedFile
      );

      await this.photoService.savePhotoUrlToUser(user.uid, url);
      await this.auth.updatePhotoUrl(url);

      this.uploadSuccess = 'Profile photo updated.';
    } catch (e) {
      console.error(e);
      this.uploadError = 'Failed to upload photo. Please try again.';
    } finally {
      this.isUploading = false;
    }
  }

  logout(): void {
    // ✅ важно: signOut выполнится только при subscribe
    this.auth.logout().subscribe({
      error: (e) => console.error(e),
    });
  }
}
