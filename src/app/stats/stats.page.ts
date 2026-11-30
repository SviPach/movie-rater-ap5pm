import { Component, ChangeDetectorRef } from '@angular/core';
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

  ratingDistribution: number[] = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

  ratedMoviesCount = 0;
  averageRating = 0;
  highestRating = 0;
  lowestRating = 10;

  constructor(private changeDetector: ChangeDetectorRef) {  }

  async ionViewWillEnter() {

    const result = await Preferences.keys();

    const ratingKeys = result.keys.filter((key) =>
      key.startsWith('rating_'),
    );

    this.ratingDistribution = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0];

    let totalRating = 0;
    let highestRating = 0;
    let lowestRating = 10;

    for (const key of ratingKeys) {
      const result = await Preferences.get({ key });

      if (result.value) {
        const savedData = JSON.parse(result.value);

        totalRating += savedData.rating;

        this.ratingDistribution[savedData.rating - 1]++;

        if (savedData.rating > highestRating) {
          highestRating = savedData.rating;
        }

        if (savedData.rating < lowestRating) {
          lowestRating = savedData.rating;
        }
      }
    }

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
