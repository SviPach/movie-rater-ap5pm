import { Component, ChangeDetectorRef } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Tmdb } from '../services/tmdb';
import { Preferences } from '@capacitor/preferences';
import {
  IonContent,
  IonHeader,
  IonTitle,
  IonToolbar,
  IonButtons,
  IonButton,
  IonBackButton,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';

interface Movie {
  id: number;
  title: string;
  year: number;
  genre: string;
  poster: string;
}

@Component({
  selector: 'app-movie-details',
  templateUrl: './movie-details.page.html',
  styleUrls: ['./movie-details.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonButtons,
    IonButton,
    IonBackButton,
    DecimalPipe,
    FormsModule,
    IonSelect,
    IonSelectOption,
  ],
})
export class MovieDetailsPage {

  movie: any = null;

  myRating: number = 0;

  movieId: string | null = null;

  constructor(
    private route: ActivatedRoute,
    private tmdb: Tmdb,
    private changeDetector: ChangeDetectorRef,
  ) {
    this.movieId = this.route.snapshot.paramMap.get("id");
    console.log('Current movie ID:', this.movieId);

    this.loadRating();

    const id = Number(this.movieId);

    this.tmdb.getMovieDetails(id).subscribe((response) => {
      this.movie = response;
      console.log("Movie details:", this.movie);
      this.changeDetector.detectChanges();
    });
  }

  async saveRating() {
    console.log("Saving rating:", this.movieId, this.myRating);
    await Preferences.set({
      key: `rating_${this.movieId}`,
      value: this.myRating.toString(),
    });
  }

  async loadRating() {
    const result = await Preferences.get({
      key: `rating_${this.movieId}`,
    });

    console.log("Loading rating for:", this.movieId, result.value);

    if (result.value) {
      this.myRating = Number(result.value);
    }
  }

  async removeRating() {
    await Preferences.remove({
      key: `rating_${this.movieId}`,
    });

    this.myRating = 0;
  }

}
