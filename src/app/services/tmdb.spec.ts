import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { Tmdb } from './tmdb';

describe('Tmdb', () => {
  let service: Tmdb;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient()],
    });
    service = TestBed.inject(Tmdb);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
