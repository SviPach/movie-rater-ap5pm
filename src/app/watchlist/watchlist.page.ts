import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Preferences } from '@capacitor/preferences';
import { addIcons } from 'ionicons';
import { bookmark } from 'ionicons/icons';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonIcon,
  IonButton,
} from '@ionic/angular';

@Component({
  selector: 'app-watchlist',
  templateUrl: './watchlist.page.html',
  styleUrls: ['./watchlist.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterLink,
    IonIcon,
    IonButton,
  ],
})
export class WatchlistPage {
  movies: any[] = [];

  private changeDetector = inject(ChangeDetectorRef);

  constructor() {
    addIcons({ bookmark });
  }

  async ionViewWillEnter() {
    const result = await Preferences.get({
      key: 'watchlist',
    });

    if (result.value) {
      this.movies = JSON.parse(result.value);
    } else {
      this.movies = [];
    }

    this.changeDetector.detectChanges();
  }

  async removeFromWatchlist(movieId: number) {
    this.movies = this.movies.filter(
      (movie) => movie.id !== movieId,
    );

    await Preferences.set({
      key: 'watchlist',
      value: JSON.stringify(this.movies),
    });

    this.changeDetector.detectChanges();
  }

}