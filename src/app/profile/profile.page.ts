import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Preferences } from '@capacitor/preferences';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-profile',
  templateUrl: './profile.page.html',
  styleUrls: ['./profile.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class ProfilePage {

  ratedMoviesCount = 0;
  averageRating = 0;
  topMovieTitle = '';
  topMovieRating = 0;
  lowestMovieTitle = '';
  lowestMovieRating = 10;

  constructor() { }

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

    // console.log('Rated movies:', this.ratedMoviesCount);
    // console.log('Average rating:', this.averageRating);

  }

}
