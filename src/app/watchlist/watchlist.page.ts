import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Preferences } from '@capacitor/preferences';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonIcon,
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
  ],
})
export class WatchlistPage {
  movies: any[] = [];

  constructor(private changeDetector: ChangeDetectorRef) {}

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

}