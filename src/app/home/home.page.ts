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
  currentPage = 1;
  totalPages = 1;

  genres = [
    { id: 'all', name: 'All genres' },
    { id: 28, name: 'Action' },
    { id: 12, name: 'Adventure' },
    { id: 16, name: 'Animation' },
    { id: 35, name: 'Comedy' },
    { id: 18, name: 'Drama' },
    { id: 27, name: 'Horror' },
    { id: 878, name: 'Science Fiction' },
    { id: 53, name: 'Thriller' },
  ];

  private tmdb = inject(Tmdb);
  private changeDetector = inject(ChangeDetectorRef);

  constructor() {
    addIcons({
      bookmark,
    });

    this.loadPopularMovies();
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