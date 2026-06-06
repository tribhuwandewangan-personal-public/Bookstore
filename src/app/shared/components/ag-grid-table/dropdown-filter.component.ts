import { Component, signal } from '@angular/core';
import { IFilterAngularComp } from 'ag-grid-angular';
import { IFilterParams, IDoesFilterPassParams } from 'ag-grid-community';
import { SummaryDropdownComponent } from '../summary-dropdown/summary-dropdown.component';
import { SummaryDto } from '../../../core/models/common.model';
import { ApiService } from '../../../core/services/api.service';
import { inject } from '@angular/core';

@Component({
  standalone: true,
  imports: [SummaryDropdownComponent],
  template: `
    <div class="p-4 min-w-[200px]">
      <app-summary-dropdown
        [label]="'Filter ' + label"
        size="sm"
        [showNullOption]="true"
        nullOptionLabel="All"
        [nullOptionDisabled]="false"
        [options]="options()"
        [value]="value()"
        [isLoading]="isLoading()"
        (valueChange)="onValueChange($event)"
      />
    </div>
  `,
})
export class DropdownFilterComponent implements IFilterAngularComp {
  private params!: IFilterParams & { endpoint: string };
  private apiService = inject(ApiService);

  readonly value = signal<number>(0);
  readonly options = signal<SummaryDto[]>([]);
  readonly isLoading = signal(false);
  label = '';

  agInit(params: IFilterParams & { endpoint: string }): void {
    this.params = params;
    this.label = params.column.getColDef().headerName || '';
    if (params.endpoint) {
      this.isLoading.set(true);
      this.apiService.getSummary<SummaryDto>(params.endpoint).subscribe({
        next: (opts) => {
          this.options.set(opts);
          this.isLoading.set(false);
        },
        error: () => this.isLoading.set(false),
      });
    }
  }

  isFilterActive(): boolean {
    return this.value() !== 0;
  }

  doesFilterPass(params: IDoesFilterPassParams): boolean {
    // This is not used in Server-side/Infinite row model, but required by interface
    return true;
  }

  getModel(): any {
    if (!this.isFilterActive()) return null;
    return {
      filterType: 'number',
      type: 'equals',
      filter: this.value(),
    };
  }

  setModel(model: any): void {
    this.value.set(model ? model.filter : 0);
  }

  onValueChange(newValue: number): void {
    this.value.set(newValue);
    this.params.filterChangedCallback();
  }
}
