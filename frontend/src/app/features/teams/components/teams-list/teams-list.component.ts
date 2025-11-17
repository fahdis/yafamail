import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { TeamsService } from '../../../../services/teams.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { Team } from '../../models/team.model';

@Component({
  selector: 'app-teams-list',
  templateUrl: './teams-list.component.html',
  styleUrls: ['./teams-list.component.scss']
})
export class TeamsListComponent implements OnInit {
  teams: Team[] = [];
  isLoading = false;
  total = 0;
  page = 1;
  perPage = 20;

  columns = [
    { key: 'id', label: 'ID', sortable: true },
    { key: 'name', label: 'Team Name', sortable: true },
    { key: 'description', label: 'Description', sortable: false },
    { key: 'user_count', label: 'Members', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'created_at', label: 'Created', sortable: true },
  ];

  actions = [
    {
      label: 'Manage Users',
      variant: 'secondary' as const,
      handler: (team: Team) => this.manageUsers(team)
    },
    {
      label: 'Authorizations',
      variant: 'secondary' as const,
      handler: (team: Team) => this.manageAuthorizations(team)
    },
    {
      label: 'Edit',
      variant: 'primary' as const,
      handler: (team: Team) => this.editTeam(team)
    },
    {
      label: 'Delete',
      variant: 'danger' as const,
      handler: (team: Team) => this.deleteTeam(team)
    }
  ];

  constructor(
    private teamsService: TeamsService,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.loadTeams();
  }

  loadTeams(): void {
    this.isLoading = true;

    this.teamsService.getTeams({ page: this.page, per_page: this.perPage }).subscribe({
      next: (response) => {
        this.teams = response.data;
        this.total = response.total;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading teams:', error);
        this.toast.error('Failed to load teams');
        this.isLoading = false;
      }
    });
  }

  editTeam(team: Team): void {
    this.router.navigate(['/teams/edit', team.id]);
  }

  manageUsers(team: Team): void {
    this.router.navigate(['/teams', team.id, 'users']);
  }

  manageAuthorizations(team: Team): void {
    this.router.navigate(['/teams', team.id, 'authorizations']);
  }

  deleteTeam(team: Team): void {
    if (!team.id) return;

    const confirmed = confirm(`Are you sure you want to delete the team "${team.name}"? This action cannot be undone.`);

    if (confirmed) {
      this.teamsService.deleteTeam(team.id).subscribe({
        next: (response) => {
          this.toast.success(response.message || 'Team deleted successfully');
          this.loadTeams();
        },
        error: (error) => {
          console.error('Error deleting team:', error);
          this.toast.error(error.error?.message || 'Failed to delete team');
        }
      });
    }
  }

  createTeam(): void {
    this.router.navigate(['/teams/new']);
  }

  onPageChange(page: number): void {
    this.page = page;
    this.loadTeams();
  }

  getStatusBadgeClass(status: string): string {
    return status === 'Activated' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
           'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200';
  }
}
