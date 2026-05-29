import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { forkJoin, map, Observable, switchMap } from 'rxjs';

import { environment } from '../../environments/environment';

export interface DataRecord {
  id?: number | string;
  name?: string;
  image?: string;
  level?: string;
  [key: string]: unknown;
}

interface ApiCharacter {
  id: number;
  name: string;
  image: string;
  href: string;
}

interface ApiResponse {
  content: ApiCharacter[];
}

interface ApiDetailResponse {
  id: number;
  name: string;
  images?: Array<{ href: string }>;
  levels?: Array<{ level: string }>;
}

@Injectable({
  providedIn: 'root',
})
export class DataService {
  private readonly http = inject(HttpClient);
  private readonly detailBaseUrl = 'https://digi-api.com/api/v1/digimon';

  getItems(): Observable<DataRecord[]> {
    return this.http.get<ApiResponse>(environment.apiUrl).pipe(
      switchMap((response) =>
        forkJoin(
          response.content.map((character) =>
            this.http.get<ApiDetailResponse>(character.href).pipe(
              map((detail) => ({
                id: detail.id,
                name: detail.name,
                image: detail.images?.[0]?.href ?? character.image,
                level: detail.levels?.[0]?.level ?? 'Unknown',
              })),
            ),
          ),
        ),
      ),
    );
  }

  getItemById(id: number | string): Observable<DataRecord> {
    return this.http.get<ApiDetailResponse>(`${this.detailBaseUrl}/${id}`).pipe(
      map((detail) => ({
        id: detail.id,
        name: detail.name,
        image: detail.images?.[0]?.href ?? '',
        level: detail.levels?.[0]?.level ?? 'Unknown',
      })),
    );
  }
}