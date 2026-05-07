import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogModule } from '@angular/material/dialog';
import { finalize } from 'rxjs';
import { StylistUseCase } from '../../../../domain/models/Stylist/usecase/stylistusecase';
import { MatFormFieldControl, MatFormFieldModule } from "@angular/material/form-field";
import { MatDatepickerModule } from "@angular/material/datepicker";
import { NgClass, NgFor, NgIf, NgSwitch, NgSwitchCase } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatInputModule } from '@angular/material/input';
import { MatIconModule } from "@angular/material/icon";

@Component({
  selector: 'app-stylist-agenda-dialog',
  imports: [FormsModule, ReactiveFormsModule, MatInputModule, NgFor, NgSwitch, NgSwitchCase, NgIf, NgClass, MatDialogModule, MatFormFieldModule, MatDatepickerModule, MatIconModule],
  templateUrl: './stylist-agenda-dialog.html',
  styleUrl: './stylist-agenda-dialog.scss',
})
export class StylistAgendaDialog {
  loading = false;

  selectedDate: Date = new Date();

  slots: any[] = [];

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private stylistUseCase: StylistUseCase
  ) {}

  ngOnInit(): void {
    this.loadSchedule();
  }

  goToday() {
    this.selectedDate = new Date();
    this.loadSchedule();
  }

  loadSchedule() {

    if (!this.data?.stylist?.id) return;

    this.loading = true;

    this.stylistUseCase
      .getSchedule(
        this.data.stylist.id,
        this.formatDate(this.selectedDate)
      )
      .pipe(finalize(() => this.loading = false))
      .subscribe({
        next: (res:any) => {
          this.slots = res || [];
        },
        error: () => {
          this.slots = [];
        }
      });
  }

  formatDate(date: Date): string {

    const d = new Date(date);

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2,'0');
    const day = String(d.getDate()).padStart(2,'0');

    return `${year}-${month}-${day}`;
  }
}
