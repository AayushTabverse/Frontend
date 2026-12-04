import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { ApiResponse, AssistantAnswer, AssistantMessage } from '../models/api.models';
import { environment } from '../../environments/environment';

/** "Ask AI" about the restaurant's own data. */
@Injectable({ providedIn: 'root' })
export class AssistantService {
  private readonly apiUrl = `${environment.apiUrl}/assistant`;

  constructor(private http: HttpClient) {}

  ask(messages: AssistantMessage[], language: string): Observable<AssistantAnswer> {
    return this.http.post<ApiResponse<AssistantAnswer>>(`${this.apiUrl}/ask`, { messages, language }).pipe(map(res => res.data!));
  }
}
