import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TeamsService } from '../../../../services/teams.service';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-team-form',
  templateUrl: './team-form.component.html',
  styleUrls: ['./team-form.component.scss']
})
export class TeamFormComponent implements OnInit {
  teamForm!: FormGroup;
  isEditMode = false;
  teamId: number | null = null;
  isSubmitting = false;
  isLoading = false;

  statusOptions = [
    { value: 'Activated', label: 'Activated' },
    { value: 'Inactivated', label: 'Inactivated' }
  ];

  constructor(
    private fb: FormBuilder,
    private teamsService: TeamsService,
    private route: ActivatedRoute,
    private router: Router,
    private toast: ToastService
  ) {}

  ngOnInit(): void {
    this.initForm();
    this.checkEditMode();
  }

  initForm(): void {
    this.teamForm = this.fb.group({
      name: ['', [Validators.required, Validators.minLength(3)]],
      description: [''],
      status: ['Activated', Validators.required]
    });
  }

  checkEditMode(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.teamId = parseInt(id, 10);
      this.loadTeam();
    }
  }

  loadTeam(): void {
    if (!this.teamId) return;

    this.isLoading = true;

    this.teamsService.getTeam(this.teamId).subscribe({
      next: (response) => {
        const team = response.data;
        this.teamForm.patchValue({
          name: team.name,
          description: team.description,
          status: team.status
        });
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading team:', error);
        this.toast.error('Failed to load team');
        this.isLoading = false;
        this.router.navigate(['/teams']);
      }
    });
  }

  onSubmit(): void {
    if (this.teamForm.invalid) {
      this.markFormGroupTouched(this.teamForm);
      this.toast.error('Please fill in all required fields');
      return;
    }

    this.isSubmitting = true;

    const teamData = this.teamForm.value;

    const request = this.isEditMode && this.teamId
      ? this.teamsService.updateTeam(this.teamId, teamData)
      : this.teamsService.createTeam(teamData);

    request.subscribe({
      next: (response) => {
        this.toast.success(response.message || `Team ${this.isEditMode ? 'updated' : 'created'} successfully`);
        this.isSubmitting = false;
        this.router.navigate(['/teams']);
      },
      error: (error) => {
        console.error('Error saving team:', error);
        this.toast.error(error.error?.message || `Failed to ${this.isEditMode ? 'update' : 'create'} team`);
        this.isSubmitting = false;
      }
    });
  }

  cancel(): void {
    this.router.navigate(['/teams']);
  }

  private markFormGroupTouched(formGroup: FormGroup): void {
    Object.keys(formGroup.controls).forEach(key => {
      const control = formGroup.get(key);
      control?.markAsTouched();
      if (control instanceof FormGroup) {
        this.markFormGroupTouched(control);
      }
    });
  }

  getErrorMessage(fieldName: string): string {
    const control = this.teamForm.get(fieldName);
    if (!control || !control.errors || !control.touched) {
      return '';
    }

    if (control.errors['required']) {
      return `${this.getFieldLabel(fieldName)} is required`;
    }
    if (control.errors['minlength']) {
      return `${this.getFieldLabel(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
    }

    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: { [key: string]: string } = {
      name: 'Team name',
      description: 'Description',
      status: 'Status'
    };
    return labels[fieldName] || fieldName;
  }
}
