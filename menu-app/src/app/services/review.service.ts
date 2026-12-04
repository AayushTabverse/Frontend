import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import {
  ApiResponse,
  GoogleLocation,
  GoogleReview,
  GoogleReviewSettings,
  GoogleStatus,
  PaginatedReviewsResponse,
  ReviewAnalytics
} from '../models/api.models';
import { environment } from '../../environments/environment';

export interface ReviewFilter {
  sentiment?: string;
  unreplied?: boolean;
  rating?: number;
}

@Injectable({ providedIn: 'root' })
export class ReviewService {
  private readonly apiUrl = `${environment.apiUrl}/reviews`;

  constructor(private http: HttpClient) {}

  getReviews(page = 1, pageSize = 20, filter: ReviewFilter = {}): Observable<PaginatedReviewsResponse> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (filter.sentiment) params = params.set('sentiment', filter.sentiment);
    if (filter.unreplied) params = params.set('unreplied', true);
    if (filter.rating) params = params.set('rating', filter.rating);
    return this.http.get<ApiResponse<PaginatedReviewsResponse>>(this.apiUrl, { params }).pipe(map(res => res.data!));
  }

  getReviewAnalytics(): Observable<ReviewAnalytics> {
    return this.http.get<ApiResponse<ReviewAnalytics>>(`${this.apiUrl}/analytics`).pipe(map(res => res.data!));
  }

  generateReply(reviewId: string): Observable<string> {
    return this.http.post<ApiResponse<{ replyText: string }>>(`${this.apiUrl}/${reviewId}/generate-reply`, {}).pipe(
      map(res => res.data!.replyText)
    );
  }

  /** Saves the reply and posts it on Google when connected. */
  postReply(reviewId: string, replyText: string): Observable<GoogleReview> {
    return this.http.post<ApiResponse<GoogleReview>>(`${this.apiUrl}/${reviewId}/reply`, { replyText }).pipe(map(res => res.data!));
  }

  // ── Google Business Profile ──

  getGoogleStatus(): Observable<GoogleStatus> {
    return this.http.get<ApiResponse<GoogleStatus>>(`${this.apiUrl}/google/status`).pipe(map(res => res.data!));
  }

  getGoogleAuthUrl(): Observable<string> {
    return this.http.get<ApiResponse<{ authUrl: string }>>(`${this.apiUrl}/google/auth-url`).pipe(map(res => res.data!.authUrl));
  }

  connectGoogle(code: string, state: string | null): Observable<GoogleStatus> {
    return this.http.post<ApiResponse<GoogleStatus>>(`${this.apiUrl}/google/callback`, { code, state }).pipe(map(res => res.data!));
  }

  getLocations(): Observable<GoogleLocation[]> {
    return this.http.get<ApiResponse<GoogleLocation[]>>(`${this.apiUrl}/google/locations`).pipe(map(res => res.data!));
  }

  selectLocation(location: GoogleLocation): Observable<GoogleStatus> {
    return this.http.put<ApiResponse<GoogleStatus>>(`${this.apiUrl}/google/location`,
      { locationId: location.id, locationName: location.name }).pipe(map(res => res.data!));
  }

  updateSettings(settings: GoogleReviewSettings): Observable<GoogleStatus> {
    return this.http.put<ApiResponse<GoogleStatus>>(`${this.apiUrl}/google/settings`, settings).pipe(map(res => res.data!));
  }

  sync(): Observable<{ added: number; updated: number; total: number }> {
    return this.http.post<ApiResponse<{ added: number; updated: number; total: number }>>(`${this.apiUrl}/google/sync`, {}).pipe(map(res => res.data!));
  }

  disconnect(): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/google`).pipe(map(() => void 0));
  }
}
