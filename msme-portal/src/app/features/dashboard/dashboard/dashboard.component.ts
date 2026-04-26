import { Component, HostListener } from '@angular/core';
import { FormBuilder, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { District, DrilldownRow, Mandal } from '../../../core/models/dashboard.model';
import { AuthService } from '../../../core/services/auth.service';
import { DashboardService } from '../../../core/services/dashboard.service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent {
  readonly math = Math;
  districts: District[] = [];
  mandals: Mandal[] = [];
  filteredDistricts: District[] = [];
  filteredMandals: Mandal[] = [];

  readonly filterForm = this.fb.nonNullable.group({
    district: ['', Validators.required],
    mandal: ['', ]
  });

  rows: DrilldownRow[] = [];
  pagedRows: DrilldownRow[] = [];
  pageSize = 10;
  pageIndex = 0;
  isLoading = false;
  errorMessage = '';
  isProfileOpen = false;

  readonly pageSizeOptions = [10, 20, 50];
  readonly user = this.authService.getUser();

  constructor(
    private readonly fb: FormBuilder,
    private readonly dashboardService: DashboardService,
    private readonly authService: AuthService,
    private readonly router: Router
  ) {
    this.prefillFiltersFromUser();
    this.loadDistricts();
  }

  get showVillageColumn(): boolean {
    return Boolean(this.filterForm.controls.mandal.value);
  }

  get availableMandals(): Mandal[] {
    return this.mandals;
  }

  onDistrictFilterChange(filteredOptions: District[]): void {
    this.filteredDistricts = filteredOptions;
  }

  onMandalFilterChange(filteredOptions: Mandal[]): void {
    this.filteredMandals = filteredOptions;
  }

  onDistrictChange(): void {
    this.filterForm.controls.mandal.setValue('');
    const selectedDistrict = this.filterForm.controls.district.value;

    if (selectedDistrict) {
      this.loadMandals(selectedDistrict);
      this.loadData();
    } else {
      this.mandals = [];
      this.filteredMandals = [];
      this.rows = [];
      this.pagedRows = [];
    }
  }

  loadData(): void {
    if (this.filterForm.invalid) {
      this.filterForm.markAllAsTouched();
      return;
    }

    this.errorMessage = '';
    this.isLoading = true;

    this.dashboardService.getDrilldownSummary(this.filterForm.getRawValue()).subscribe({
      next: (rows: DrilldownRow[]) => {
        this.rows = rows;
        this.pageIndex = 0;
        this.syncPage();
      },
      error: (error: unknown) => {
        const responseError = error as { error?: { message?: string } };
        this.errorMessage = responseError.error?.message ?? 'Unable to load drilldown dashboard data.';
      },
      complete: () => {
        this.isLoading = false;
      }
    });
  }

  changePageSize(value: string): void {
    this.pageSize = Number(value);
    this.pageIndex = 0;
    this.syncPage();
  }

  nextPage(): void {
    if ((this.pageIndex + 1) * this.pageSize >= this.rows.length) {
      return;
    }

    this.pageIndex += 1;
    this.syncPage();
  }

  previousPage(): void {
    if (this.pageIndex === 0) {
      return;
    }

    this.pageIndex -= 1;
    this.syncPage();
  }

  toggleProfileMenu(): void {
    this.isProfileOpen = !this.isProfileOpen;
  }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  @HostListener('document:click')
  closeMenuOnOutsideClick(): void {
    this.isProfileOpen = false;
  }

  keepMenuOpen(event: MouseEvent): void {
    event.stopPropagation();
  }

  private prefillFiltersFromUser(): void {
    const district = this.user?.district ?? 'Nizamabad';
    const mandal = '';

    this.filterForm.patchValue({
      district,
      mandal
    });
  }

  private loadDistricts(): void {
    this.dashboardService.getDistricts().subscribe({
      next: (districts) => {
        this.districts = [...districts].sort((a, b) => a.districtName.localeCompare(b.districtName));
        this.filteredDistricts = [...this.districts];

        const selectedDistrict = this.filterForm.controls.district.value;
        if (selectedDistrict) {
          this.loadMandals(selectedDistrict);
          this.loadData();
        }
      },
      error: () => {
        this.errorMessage = 'Unable to load districts.';
      }
    });
  }

  private loadMandals(districtName: string): void {
    this.dashboardService.getMandalsByDistrict(districtName).subscribe({
      next: (mandals: Mandal[] | string[]) => {
        this.mandals = mandals
          .map((mandal) =>
            typeof mandal === 'string'
              ? { mandalId: 0, mandalName: mandal }
              : { mandalId: mandal.mandalId, mandalName: mandal.mandalName }
          )
          .sort((a, b) => a.mandalName.localeCompare(b.mandalName));
        this.filteredMandals = [...this.mandals];

        const selectedMandal = this.filterForm.controls.mandal.value;
        if (selectedMandal && !this.mandals.some((mandal) => mandal.mandalName === selectedMandal)) {
          this.filterForm.controls.mandal.setValue('');
        }
      },
      error: () => {
        this.mandals = [];
        this.filteredMandals = [];
        this.errorMessage = 'Unable to load mandals for selected district.';
      }
    });
  }

  private syncPage(): void {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    this.pagedRows = this.rows.slice(start, end);
  }
}
