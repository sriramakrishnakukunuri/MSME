import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { map, Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import { API_ENDPOINTS } from '../constants/api-endpoints.constants';
import { ApiResponse } from '../models/auth.model';
import { District, DrilldownRequest, DrilldownRow, Mandal } from '../models/dashboard.model';

@Injectable({
  providedIn: 'root'
})
export class DashboardService {
  constructor(private readonly http: HttpClient) {}

  getDistricts(): Observable<District[]> {
    return this.http.get<District[]>(`${environment.apiBaseUrl}${API_ENDPOINTS.location.districts}`);
  }

  getMandalsByDistrict(districtName: string): Observable<Mandal[]> {
    return this.http.get<Mandal[]>(
      `${environment.apiBaseUrl}${API_ENDPOINTS.location.mandalsByDistrict}/${encodeURIComponent(districtName)}`
    );
  }

  getDrilldownSummary(payload: DrilldownRequest): Observable<DrilldownRow[]> {
    return this.http
      .post<ApiResponse<Record<string, DrilldownRow>>>(
        `${environment.apiBaseUrl}${API_ENDPOINTS.msmeUnit.drilldownDashboard}`,
        payload
      )
      .pipe(map((response) => Object.values(response.data ?? {})));
  }
}
