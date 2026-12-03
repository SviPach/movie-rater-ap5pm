import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MovieDetailsPage } from './movie-details.page';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { ActivatedRoute } from '@angular/router';
import { NEVER } from 'rxjs';
import { Tmdb } from '../services/tmdb';
import { Preferences } from '@capacitor/preferences';
import { vi } from 'vitest';

vi.mock('@capacitor/preferences', () => ({
  Preferences: {
    get: async () => ({ value: null }),
    set: async () => {},
    remove: async () => {},
  },
}));

describe('MovieDetailsPage', () => {
  let component: MovieDetailsPage;
  let fixture: ComponentFixture<MovieDetailsPage>;

  beforeEach(() => {

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(),

        {
          provide: ActivatedRoute,
          useValue: {
            snapshot: {
              paramMap: {
                get: () => '123',
              },
            },
            queryParamMap: NEVER,
          },
        },

        {
          provide: Tmdb,
          useValue: {
            getMovieDetails: () => NEVER,
          },
        },
        {
          provide: Preferences,
          useValue: {
            get: async () => ({ value: null }),
            set: async () => {},
            remove: async () => {},
          },
        },

      ],
    });

    fixture = TestBed.createComponent(MovieDetailsPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should start with no movie loaded', () => {
    expect(component.movie).toBeNull();
  });

  it('should start with rating 0', () => {
    expect(component.myRating).toBe(0);
  });

  it('should keep personal rating separate from movie data', () => {
    expect(component.myRating).toBe(0);
    expect(component.movie).toBeNull();
  });

});
