import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { DomainsService } from '../../../../services/domains.service';
import { DomainCategory, DomainBrand } from '../../models/domain.model';
import { ToastService } from '../../../../shared/services/toast.service';

@Component({
  selector: 'app-categories-brands',
  templateUrl: './categories-brands.component.html',
  styles: []
})
export class CategoriesBrandsComponent implements OnInit {
  categories: DomainCategory[] = [];
  brands: DomainBrand[] = [];
  loading = false;

  showCategoryForm = false;
  showBrandForm = false;
  editingCategory?: DomainCategory;
  editingBrand?: DomainBrand;

  categoryForm: FormGroup;
  brandForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private domainsService: DomainsService,
    private toast: ToastService
  ) {
    this.categoryForm = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });

    this.brandForm = this.fb.group({
      name: ['', Validators.required],
      description: ['']
    });
  }

  ngOnInit(): void {
    this.loadData();
  }

  loadData(): void {
    this.loadCategories();
    this.loadBrands();
  }

  loadCategories(): void {
    this.domainsService.getCategories().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.categories = response.data;
        }
      },
      error: (err) => {
        this.toast.error('Failed to load categories');
      }
    });
  }

  loadBrands(): void {
    this.domainsService.getBrands().subscribe({
      next: (response) => {
        if (response.success && response.data) {
          this.brands = response.data;
        }
      },
      error: (err) => {
        this.toast.error('Failed to load brands');
      }
    });
  }

  // Category methods
  toggleCategoryForm(): void {
    this.showCategoryForm = !this.showCategoryForm;
    this.editingCategory = undefined;
    this.categoryForm.reset();
  }

  editCategory(category: DomainCategory): void {
    this.editingCategory = category;
    this.showCategoryForm = true;
    this.categoryForm.patchValue(category);
  }

  onCategorySubmit(): void {
    if (this.categoryForm.invalid) {
      this.categoryForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.categoryForm.value;

    if (this.editingCategory) {
      this.domainsService.updateCategory(this.editingCategory.id, formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Category updated successfully');
            this.loadCategories();
            this.toggleCategoryForm();
          } else {
            this.toast.error(response.message || 'Failed to update category');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update category');
          this.loading = false;
        }
      });
    } else {
      this.domainsService.createCategory(formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Category created successfully');
            this.loadCategories();
            this.toggleCategoryForm();
          } else {
            this.toast.error(response.message || 'Failed to create category');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create category');
          this.loading = false;
        }
      });
    }
  }

  deleteCategory(category: DomainCategory): void {
    if (confirm(`Delete category "${category.name}"? This will affect ${category.domain_count || 0} domains.`)) {
      this.loading = true;
      this.domainsService.deleteCategory(category.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Category deleted successfully');
            this.loadCategories();
          } else {
            this.toast.error(response.message || 'Failed to delete category');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to delete category');
          this.loading = false;
        }
      });
    }
  }

  // Brand methods
  toggleBrandForm(): void {
    this.showBrandForm = !this.showBrandForm;
    this.editingBrand = undefined;
    this.brandForm.reset();
  }

  editBrand(brand: DomainBrand): void {
    this.editingBrand = brand;
    this.showBrandForm = true;
    this.brandForm.patchValue(brand);
  }

  onBrandSubmit(): void {
    if (this.brandForm.invalid) {
      this.brandForm.markAllAsTouched();
      return;
    }

    this.loading = true;
    const formValue = this.brandForm.value;

    if (this.editingBrand) {
      this.domainsService.updateBrand(this.editingBrand.id, formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Brand updated successfully');
            this.loadBrands();
            this.toggleBrandForm();
          } else {
            this.toast.error(response.message || 'Failed to update brand');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to update brand');
          this.loading = false;
        }
      });
    } else {
      this.domainsService.createBrand(formValue).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Brand created successfully');
            this.loadBrands();
            this.toggleBrandForm();
          } else {
            this.toast.error(response.message || 'Failed to create brand');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to create brand');
          this.loading = false;
        }
      });
    }
  }

  deleteBrand(brand: DomainBrand): void {
    if (confirm(`Delete brand "${brand.name}"? This will affect ${brand.domain_count || 0} domains.`)) {
      this.loading = true;
      this.domainsService.deleteBrand(brand.id).subscribe({
        next: (response) => {
          if (response.success) {
            this.toast.success('Brand deleted successfully');
            this.loadBrands();
          } else {
            this.toast.error(response.message || 'Failed to delete brand');
          }
          this.loading = false;
        },
        error: (err) => {
          this.toast.error('Failed to delete brand');
          this.loading = false;
        }
      });
    }
  }
}
