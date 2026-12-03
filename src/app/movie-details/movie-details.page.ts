import { Component, ChangeDetectorRef, inject } from '@angular/core';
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

  fromPage = 'home';

  isInWatchlist = false;

  private route = inject(ActivatedRoute);
  private tmdb = inject(Tmdb);
  private changeDetector = inject(ChangeDetectorRef);

  constructor() {
    this.movieId = this.route.snapshot.paramMap.get('id');

    this.route.queryParamMap.subscribe((params) => {
      this.fromPage = params.get('from') || 'home';
      this.changeDetector.detectChanges();
    });

    console.log('Returning to:', this.fromPage);
    console.log('Current movie ID:', this.movieId);

    this.loadRating();

    const id = Number(this.movieId);

    this.tmdb.getMovieDetails(id).subscribe({
      next: async (response) => {
        this.movie = response;
        await this.saveMovieOffline();
        await this.loadWatchlist();
        await this.saveHistoryEvent('opened');
        this.changeDetector.detectChanges();
      },
      error: async () => {
        await this.loadMovieOffline();

        if (this.movie) {
          await this.loadWatchlist();
          await this.saveHistoryEvent('opened');
        }

        this.changeDetector.detectChanges();
      },
    });
  }

  async ionViewWillEnter() {
    await this.loadWatchlist();
  }

  async saveRating() {
    const previousRating = await Preferences.get({
      key: `rating_${this.movieId}`,
    });

    await Preferences.set({
      key: `rating_${this.movieId}`,
      value: JSON.stringify({
        id: this.movieId,
        rating: this.myRating,
        title: this.movie.title,
        poster: this.movie.poster_path,
      }),
    });

    if (previousRating.value) {
      await this.saveHistoryEvent(
        'changed',
        JSON.parse(previousRating.value!).rating,
      );
    } else {
      await this.saveHistoryEvent('rated');
    }

    // const check = await Preferences.keys();
    // console.log('Saved keys:', check.keys);

  }

  async loadRating() {
    const result = await Preferences.get({
      key: `rating_${this.movieId}`,
    });

    if (result.value) {
      const savedData = JSON.parse(result.value);

      this.myRating = typeof savedData === 'number' ? savedData : savedData.rating;
    }
  }

  async removeRating() {
    await Preferences.remove({
      key: `rating_${this.movieId}`,
    });

    await this.saveHistoryEvent('removed');
    this.myRating = 0;
  }

  async saveHistoryEvent(type: string, previousRating: number | null = null) {
    const result = await Preferences.get({
      key: 'history',
    });

    const events = result.value
      ? JSON.parse(result.value)
      : [];

    events.push({
      id: this.movie.id,
      title: this.movie.title,
      poster: this.movie.poster_path,
      type: type,
      rating: type === 'rated' || type === 'changed' ? this.myRating : null,
      previousRating: previousRating,
      date: new Date().toISOString(),
    });

    await Preferences.set({
      key: 'history',
      value: JSON.stringify(events),
    });
  }

  async saveMovieOffline() {
    const result = await Preferences.get({
      key: `movie_${this.movie.id}`,
    });

    await Preferences.set({
      key: `movie_${this.movie.id}`,
      value: JSON.stringify(this.movie),
    });
  }

  async loadMovieOffline() {
    const result = await Preferences.get({
      key: `movie_${this.movieId}`,
    });

    if (result.value) {
      this.movie = JSON.parse(result.value);
      this.changeDetector.detectChanges();
    }
  }

  async loadWatchlist() {
    const result = await Preferences.get({
      key: 'watchlist',
    });

    const movies = result.value ? JSON.parse(result.value) : [];

    this.isInWatchlist = movies.some(
      (movie: any) => movie.id === Number(this.movieId),
    );

    this.changeDetector.detectChanges();
  }

  async toggleWatchlist() {
    const result = await Preferences.get({
      key: 'watchlist',
    });

    let movies = result.value
      ? JSON.parse(result.value)
      : [];

    if (this.isInWatchlist) {
      movies = movies.filter(
        (movie: any) => movie.id !== this.movie.id,
      );
    } else {
      movies.push({
        id: this.movie.id,
        title: this.movie.title,
        poster: this.movie.poster_path,
      });
    }

    await Preferences.set({
      key: 'watchlist',
      value: JSON.stringify(movies),
    });

    this.isInWatchlist = !this.isInWatchlist;

    this.changeDetector.detectChanges();
  }

}
