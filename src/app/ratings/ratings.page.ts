import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { Preferences } from '@capacitor/preferences';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-ratings',
  templateUrl: './ratings.page.html',
  styleUrls: ['./ratings.page.scss'],
  imports: [IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule, RouterLink]
})
export class RatingsPage {

  movies: any[] = [];

  constructor(private changeDetector: ChangeDetectorRef) { }

  async ionViewWillEnter() {
    this.movies = [];
    const keys = await Preferences.keys();

    const ratingKeys = keys.keys.filter((key) =>
      key.startsWith('rating_'),
    );

    for (const key of ratingKeys) {
      const result = await Preferences.get({ key });

      if (result.value) {
        const savedData = JSON.parse(result.value);

        const movie =
          typeof savedData === 'number'
            ? { rating: savedData }
            : savedData;

        this.movies.push(movie);
        // console.log('Saved movie:', movie);
      }
    }

    this.changeDetector.detectChanges();
    console.log('Rated movies:', this.movies);

    console.log('Rating keys:', ratingKeys);
  }

}
