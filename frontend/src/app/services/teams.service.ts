import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '../core/services/api.service';
import { Team, TeamListResponse, TeamUser, TeamAuthorization, AuthorizationResource } from '../features/teams/models/team.model';

@Injectable({
  providedIn: 'root'
})
export class TeamsService {

  constructor(private api: ApiService) { }

  // Team CRUD
  getTeams(params?: any): Observable<TeamListResponse> {
    return this.api.get<TeamListResponse>('/teams', params);
  }

  getTeam(id: number): Observable<{ data: Team }> {
    return this.api.get<{ data: Team }>(`/teams/${id}`);
  }

  createTeam(team: Partial<Team>): Observable<{ data: Team; message: string }> {
    return this.api.post<{ data: Team; message: string }>('/teams', team);
  }

  updateTeam(id: number, team: Partial<Team>): Observable<{ data: Team; message: string }> {
    return this.api.put<{ data: Team; message: string }>(`/teams/${id}`, team);
  }

  deleteTeam(id: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(`/teams/${id}`);
  }

  // Team Users
  getTeamUsers(teamId: number): Observable<{ data: TeamUser[] }> {
    return this.api.get<{ data: TeamUser[] }>(`/teams/${teamId}/users`);
  }

  addUserToTeam(teamId: number, userId: number): Observable<{ message: string }> {
    return this.api.post<{ message: string }>(`/teams/${teamId}/users`, { user_id: userId });
  }

  removeUserFromTeam(teamId: number, userId: number): Observable<{ message: string }> {
    return this.api.delete<{ message: string }>(`/teams/${teamId}/users/${userId}`);
  }

  // Team Authorizations
  getTeamAuthorizations(teamId: number, resourceType: string): Observable<{
    available: AuthorizationResource[];
    authorized: number[];
  }> {
    return this.api.get(`/teams/${teamId}/authorizations/${resourceType}`);
  }

  updateTeamAuthorizations(
    teamId: number,
    resourceType: string,
    authorizedIds: number[]
  ): Observable<{ message: string }> {
    return this.api.post<{ message: string }>(
      `/teams/${teamId}/authorizations/${resourceType}`,
      { authorized_ids: authorizedIds }
    );
  }

  // Get available resources for authorization
  getAvailableResources(resourceType: string): Observable<{ data: AuthorizationResource[] }> {
    return this.api.get<{ data: AuthorizationResource[] }>(`/resources/${resourceType}`);
  }
}
