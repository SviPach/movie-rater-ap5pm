import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-stats',
  templateUrl: './stats.page.html',
  styleUrls: ['./stats.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class StatsPage {

  ratedMoviesCount = 0;
  averageRating = 0;
  highestRating = 0;
  highestRatedMovieTitle = '';
  lowestRating = 10;
  lowestRatedMovieTitle = '';

  ratingDistribution: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  topMovies: any[] = [];


  private changeDetector = inject(ChangeDetectorRef);

  async ionViewWillEnter() {

    const result = await Preferences.keys();

    const ratingKeys = result.keys.filter((key) =>
      key.startsWith('rating_'),
    );

    let totalRating = 0;
    let highestRating = 0;
    let lowestRating = 10;

    this.ratingDistribution = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    this.topMovies = [];


    for (const key of ratingKeys) {
      const result = await Preferences.get({ key });

      if (result.value) {
        const savedData = JSON.parse(result.value);

        totalRating += savedData.rating;

        this.topMovies.push({
          id: savedData.id,
          title: savedData.title,
          rating: savedData.rating,
          poster: savedData.poster,
        });

        this.ratingDistribution[savedData.rating - 1]++;

        if (savedData.rating > highestRating) {
          highestRating = savedData.rating;
          this.highestRatedMovieTitle = savedData.title;
        }

        if (savedData.rating < lowestRating) {
          lowestRating = savedData.rating;
          this.lowestRatedMovieTitle = savedData.title;
        }
      }
    }

    this.topMovies.sort((a, b) => b.rating - a.rating);

    this.topMovies = this.topMovies.slice(0, 5);

    this.ratedMoviesCount = ratingKeys.length;

    this.averageRating =
      this.ratedMoviesCount > 0
        ? totalRating / this.ratedMoviesCount
        : 0;

    this.highestRating =
      this.ratedMoviesCount > 0
        ? highestRating
        : 0;

    this.lowestRating =
      this.ratedMoviesCount > 0
        ? lowestRating
        : 0;

    this.changeDetector.detectChanges();
  }

}
