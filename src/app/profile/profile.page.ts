import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Preferences } from '@capacitor/preferences';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonAlert, } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, IonButton, IonAlert, ]
})
export class ProfilePage {

  ratedMoviesCount = 0;
  averageRating = 0;
  topMovieTitle = '';
  topMovieRating = 0;
  lowestMovieTitle = '';
  lowestMovieRating = 10;

  isClearHistoryAlertOpen = false;
  isClearRatingsAlertOpen = false;
  isClearWatchlistAlertOpen = false;

  private changeDetector = inject(ChangeDetectorRef);

  async ionViewWillEnter() {

    const result = await Preferences.keys();

    const ratingKeys = result.keys.filter((key) =>
      key.startsWith('rating_'),
    );

    let totalRating = 0;
    let highestRating = 0;
    let lowestRating = 10;

    for (const key of ratingKeys) {
      const result = await Preferences.get({ key });

      if (result.value) {
        const savedData = JSON.parse(result.value);
        totalRating += savedData.rating;

        if (savedData.rating > highestRating) {
          highestRating = savedData.rating;
          this.topMovieTitle = savedData.title;
          this.topMovieRating = savedData.rating;
        }

        if (savedData.rating < lowestRating) {
          lowestRating = savedData.rating;
          this.lowestMovieTitle = savedData.title;
          this.lowestMovieRating = savedData.rating;
        }

      }
    }

    this.ratedMoviesCount = ratingKeys.length;

    this.averageRating = this.ratedMoviesCount > 0 ? totalRating / this.ratedMoviesCount : 0;

    this.changeDetector.detectChanges();

    // console.log('Rated movies:', this.ratedMoviesCount);
    // console.log('Average rating:', this.averageRating);

  }

  async clearHistory() {
    await Preferences.remove({
      key: 'history',
    });

    this.changeDetector.detectChanges();
  }

  async clearRatings() {
    const result = await Preferences.keys();

    const ratingKeys = result.keys.filter((key) =>
      key.startsWith('rating_'),
    );

    for (const key of ratingKeys) {
      await Preferences.remove({ key });
    }

    this.changeDetector.detectChanges();
  }

  async clearWatchlist() {
    await Preferences.remove({
      key: 'watchlist',
    });

    this.changeDetector.detectChanges();
  }

  openClearHistoryAlert() {
    this.isClearHistoryAlertOpen = true;
  }

  openClearRatingsAlert() {
    this.isClearRatingsAlertOpen = true;
  }

  openClearWatchlistAlert() {
    this.isClearWatchlistAlertOpen = true;
  }

  historyAlertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
      handler: () => {
        this.isClearHistoryAlertOpen = false;
      },
    },
    {
      text: 'Delete',
      role: 'destructive',
      handler: () => {
        this.clearHistory();
      },
    },
  ];

  ratingsAlertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
      handler: () => {
        this.isClearRatingsAlertOpen = false;
      },
    },
    {
      text: 'Delete',
      role: 'destructive',
      handler: () => {
        this.clearRatings();
      },
    },
  ];

  watchlistAlertButtons = [
    {
      text: 'Cancel',
      role: 'cancel',
      handler: () => {
        this.isClearWatchlistAlertOpen = false;
      },
    },
    {
      text: 'Delete',
      role: 'destructive',
      handler: () => {
        this.clearWatchlist();
      },
    },
  ];

}
