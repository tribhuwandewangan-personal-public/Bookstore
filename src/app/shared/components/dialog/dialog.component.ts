import { Component, input, output, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'app-dialog',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.Eager,
  template: `
    <dialog class="modal" [class.modal-open]="isOpen()">
      <div class="modal-box w-11/12 max-w-lg">
        <!-- Header -->
        <div class="flex items-center justify-between mb-4">
          <h3 class="font-bold text-lg">{{ title() }}</h3>
          <button class="btn btn-ghost btn-sm btn-circle" (click)="closed.emit()">✕</button>
        </div>

        <!-- Content -->
        <ng-content />
      </div>

      <!-- Backdrop -->
      <div class="modal-backdrop" (click)="closed.emit()"></div>
    </dialog>
  `,
})
export class DialogComponent {
  readonly isOpen = input(false);
  readonly title = input('');
  readonly closed = output<void>();
}
