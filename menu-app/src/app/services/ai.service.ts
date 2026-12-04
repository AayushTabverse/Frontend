import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, GeneratePostRequest, MarketingPost, MarketingStatus, PaginatedPostsResponse } from '../models/api.models';
import { environment } from '../../environments/environment';

/** AI Marketing: writes posts the owner copies or shares (nothing is published automatically). */
@Injectable({ providedIn: 'root' })
export class AiService {
  private readonly apiUrl = `${environment.apiUrl}/ai`;

  constructor(private http: HttpClient) {}

  getStatus(): Observable<MarketingStatus> {
    return this.http.get<ApiResponse<MarketingStatus>>(`${this.apiUrl}/marketing-status`).pipe(map(res => res.data!));
  }

  generatePost(request: GeneratePostRequest): Observable<MarketingPost> {
    return this.http.post<ApiResponse<MarketingPost>>(`${this.apiUrl}/generate-post`, request).pipe(map(res => res.data!));
  }

  updatePost(id: string, changes: { contentText?: string; hashtags?: string[]; posted?: boolean }): Observable<MarketingPost> {
    return this.http.put<ApiResponse<MarketingPost>>(`${this.apiUrl}/post/${id}`, changes).pipe(map(res => res.data!));
  }

  deletePost(id: string): Observable<void> {
    return this.http.delete<ApiResponse<void>>(`${this.apiUrl}/post/${id}`).pipe(map(() => void 0));
  }

  getPostHistory(page = 1, pageSize = 12, status?: string): Observable<PaginatedPostsResponse> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (status) params = params.set('status', status);
    return this.http.get<ApiResponse<PaginatedPostsResponse>>(`${this.apiUrl}/post/history`, { params }).pipe(map(res => res.data!));
  }
}
