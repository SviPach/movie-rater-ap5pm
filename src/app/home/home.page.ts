import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { Tmdb } from '../services/tmdb';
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
  IonSearchbar,
  IonIcon,
} from '@ionic/angular';

interface Movie {
  id: number;
  title: string;
  release_date: string;
  genre_ids: number[];
  poster_path: string;
}

@Component({
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  imports: [
    CommonModule,
    FormsModule,
    RouterLink,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonSearchbar,
    IonIcon,
  ],
})
export class HomePage {

  watchlistIds: number[] = [];

  searchTerm = '';
  hasSearchError = false;

  private tmdb = inject(Tmdb);
  private changeDetector = inject(ChangeDetectorRef);

  constructor() {
    this.tmdb.getPopularMovies().subscribe({
      next: (response) => {
      this.movies = (response as any).results;
      this.changeDetector.detectChanges();

      // console.log('First movie:', this.movies[0]?.title);
      // console.log('Movies count:', this.movies.length);
      // console.log('Search term:', this.searchTerm);
      // console.log('Filtered movies:', this.filteredMovies);

      addIcons({
        bookmark,
      });
    },
    error: () => {
      this.hasSearchError = true;
      this.changeDetector.detectChanges();
    },
  });
  }
  
  async ionViewWillEnter() {
    await this.loadWatchlistIds();
  }

  searchMovies() {
    const query = this.searchTerm.trim();

    this.hasSearchError = false;

    if (!query) {
      this.searchResults = [];
      return;
    }

    this.tmdb.searchMovies(query).subscribe({
      next: (response: any) => {
        this.searchResults = response.results;
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.hasSearchError = true;
        this.searchResults = [];
        this.changeDetector.detectChanges();
      },
    });
  }

  movies: Movie[] = [];
  searchResults: Movie[] = [];

  get filteredMovies(): Movie[] {
    if (!this.searchTerm.trim()) {
      return this.movies;
    }

    return this.searchResults;
  }

  async loadWatchlistIds() {
    const result = await Preferences.get({
      key: 'watchlist',
    });

    const movies = result.value
      ? JSON.parse(result.value)
      : [];

    this.watchlistIds = movies.map((movie: any) => movie.id);

    this.changeDetector.detectChanges();
  }

}