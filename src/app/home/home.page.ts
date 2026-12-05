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
  IonButton,
  IonSelect,
  IonSelectOption,
} from '@ionic/angular';

interface Movie {
  id: number;
  title: string;
  release_date: string;
  genre_ids: number[];
  poster_path: string;
  vote_average: number;
  vote_count: number;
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
    IonButton,
    IonSelect,
    IonSelectOption,
  ],
})
export class HomePage {

  watchlistIds: number[] = [];

  searchTerm = '';
  hasSearchError = false;
  selectedGenre = 'all';
  sortOrder = 'default';
  currentPage = 1;
  totalPages = 1;

  genres: any[] = [
    { id: 'all', name: 'All genres' },
  ];

  private tmdb = inject(Tmdb);
  private changeDetector = inject(ChangeDetectorRef);

  constructor() {
    addIcons({
      bookmark,
    });

    this.loadPopularMovies();

    this.loadGenres();

  }

  loadPopularMovies() {
    this.hasSearchError = false;

    this.tmdb.getPopularMovies().subscribe({
      next: (response) => {
        this.movies = (response as any).results;
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.hasSearchError = true;
        this.changeDetector.detectChanges();
      },
    });
  }

  loadGenres() {
    this.tmdb.getGenres().subscribe({
      next: (response: any) => {
        this.genres = [
          { id: 'all', name: 'All genres' },
          ...response.genres,
        ];

        this.changeDetector.detectChanges();
      },
      error: () => {
        this.hasSearchError = true;
        this.changeDetector.detectChanges();
      },
    });
  }

  loadMoviesByGenre() {
    this.currentPage = 1;

    if (this.selectedGenre === 'all') {
      this.loadPopularMovies();
      return;
    }

    this.hasSearchError = false;

    this.tmdb.discoverMovies(
      Number(this.selectedGenre),
      this.currentPage,
    ).subscribe({
      next: (response: any) => {
        this.movies = response.results;
        this.totalPages = response.total_pages;
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.hasSearchError = true;
        this.changeDetector.detectChanges();
      },
    });
  }

  loadMoreMovies() {
    if (this.selectedGenre === 'all') {
      return;
    }

    this.currentPage++;

    this.tmdb.discoverMovies(
      Number(this.selectedGenre),
      this.currentPage,
    ).subscribe({
      next: (response: any) => {
        this.movies = [...this.movies, ...response.results];
        this.totalPages = response.total_pages;
        this.changeDetector.detectChanges();
      },
      error: () => {
        this.currentPage--;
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

    let movies = this.searchResults;

    if (this.selectedGenre !== 'all') {
      movies = movies.filter((movie) =>
        movie.genre_ids.includes(Number(this.selectedGenre)),
      );
    }

    return movies;
  }

  get sortedMovies(): Movie[] {
    const movies = [...this.filteredMovies];

    if (this.sortOrder === 'newest') {
      return movies.sort((a, b) =>
        b.release_date.localeCompare(a.release_date),
      );
    }

    if (this.sortOrder === 'oldest') {
      return movies.sort((a, b) =>
        a.release_date.localeCompare(b.release_date),
      );
    }

    if (this.sortOrder === 'rating-high') {
      return movies.sort((a: any, b: any) =>
        b.vote_average - a.vote_average,
      );
    }

    if (this.sortOrder === 'rating-low') {
      return movies.sort((a: any, b: any) =>
        a.vote_average - b.vote_average,
      );
    }

    if (this.sortOrder === 'votes-high') {
      return movies.sort((a, b) => b.vote_count - a.vote_count);
    }

    if (this.sortOrder === 'votes-low') {
      return movies.sort((a, b) => a.vote_count - b.vote_count);
    }

    return movies;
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