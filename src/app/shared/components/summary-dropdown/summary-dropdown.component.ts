import { Component, input, output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { SummaryDto } from '../../../core/models/common.model';

@Component({
  selector: 'app-summary-dropdown',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="form-control w-full">
      @if (label()) {
        <label class="label pb-1">
          <span class="label-text font-bold text-base-content/70">{{ label() }}</span>
        </label>
      }
      <div class="relative group">
        <select
          [class]="'select select-bordered w-full focus:select-primary transition-all ' + sizeClass()"
          [value]="value()"
          [disabled]="disabled() || isLoading()"
          (change)="onSelect($event)"
        >
          @if (showNullOption()) {
            <option [value]="0" [disabled]="nullOptionDisabled()">
              {{ nullOptionLabel() }}
            </option>
          }
          @for (opt of options(); track opt.id) {
            <option [value]="opt.id">{{ opt.name }}</option>
          }
        </select>
        
        @if (isLoading()) {
          <div class="absolute right-12 top-1/2 -translate-y-1/2 pointer-events-none">
            <span class="loading loading-spinner loading-xs text-primary/50"></span>
          </div>
        }
      </div>
    </div>
  `,
})
export class SummaryDropdownComponent {
  // Inputs
  readonly label = input<string>();
  readonly options = input<SummaryDto[] | null | undefined>([]);
  readonly value = input<number>(0);
  readonly size = input<'sm' | 'md' | 'lg'>('md');
  readonly disabled = input<boolean>(false);
  readonly isLoading = input<boolean>(false);
  
  // Null option customization
  readonly showNullOption = input<boolean>(true);
  readonly nullOptionLabel = input<string>('Select...');
  readonly nullOptionDisabled = input<boolean>(true);

  // Outputs
  readonly valueChange = output<number>();

  protected sizeClass() {
    switch (this.size()) {
      case 'sm': return 'select-sm';
      case 'lg': return 'select-lg';
      default: return '';
    }
  }

  protected onSelect(event: Event) {
    const val = (event.target as HTMLSelectElement).value;
    this.valueChange.emit(Number(val));
  }
}
