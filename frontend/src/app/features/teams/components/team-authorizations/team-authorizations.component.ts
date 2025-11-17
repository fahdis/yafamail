import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamsService } from '../../../../services/teams.service';
import { ToastService } from '../../../../shared/services/toast.service';
import { AUTHORIZATION_TABS } from '../../models/team.model';
import { DualListItem } from '../../../../shared/components/dual-list-selector/dual-list-selector.component';

@Component({
  selector: 'app-team-authorizations',
  templateUrl: './team-authorizations.component.html',
  styleUrls: ['./team-authorizations.component.scss']
})
export class TeamAuthorizationsComponent implements OnInit {
  teamId!: number;
  teamName = '';
  tabs = AUTHORIZATION_TABS;
  activeTab = AUTHORIZATION_TABS[0];

  availableItems: DualListItem[] = [];
  authorizedIds: (string | number)[] = [];

  isLoading = false;
  isSaving = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private teamsService: TeamsService,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.teamId = parseInt(id, 10);
      this.loadTeamInfo();
      this.loadAuthorizations();
    } else {
      this.toast.error('Team ID is required');
      this.router.navigate(['/teams']);
    }
  }

  loadTeamInfo(): void {
    this.teamsService.getTeam(this.teamId).subscribe({
      next: (response) => {
        this.teamName = response.data.name;
      },
      error: (error) => {
        console.error('Error loading team:', error);
      }
    });
  }

  loadAuthorizations(): void {
    this.isLoading = true;

    this.teamsService.getTeamAuthorizations(this.teamId, this.activeTab.resource_type).subscribe({
      next: (response) => {
        // Convert API response to DualListItem format
        this.availableItems = response.available.map(item => ({
          id: item.id,
          label: item.label,
          subtitle: item.subtitle,
          icon: item.icon,
          metadata: item.metadata
        }));

        this.authorizedIds = response.authorized;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading authorizations:', error);
        this.toast.error('Failed to load authorizations');
        this.isLoading = false;

        // Fallback to empty data
        this.availableItems = [];
        this.authorizedIds = [];
      }
    });
  }

  switchTab(tab: typeof AUTHORIZATION_TABS[0]): void {
    this.activeTab = tab;
    this.loadAuthorizations();
  }

  saveAuthorizations(): void {
    this.isSaving = true;

    this.teamsService.updateTeamAuthorizations(
      this.teamId,
      this.activeTab.resource_type,
      this.authorizedIds as number[]
    ).subscribe({
      next: (response) => {
        this.toast.success(response.message || 'Authorizations updated successfully');
        this.isSaving = false;
      },
      error: (error) => {
        console.error('Error saving authorizations:', error);
        this.toast.error(error.error?.message || 'Failed to save authorizations');
        this.isSaving = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/teams']);
  }

  copyToClipboard(): void {
    const authorizedItems = this.availableItems
      .filter(item => this.authorizedIds.includes(item.id))
      .map(item => item.label)
      .join('\n');

    navigator.clipboard.writeText(authorizedItems).then(() => {
      this.toast.success(`Copied ${this.authorizedIds.length} items to clipboard`);
    }).catch(err => {
      console.error('Failed to copy to clipboard:', err);
      this.toast.error('Failed to copy to clipboard');
    });
  }
}
