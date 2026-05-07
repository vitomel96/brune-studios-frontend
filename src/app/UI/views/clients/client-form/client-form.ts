import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { ClientUseCase } from '../../../../domain/models/Client/usecase/clientusecase';
import { Client } from '../../../../domain/models/Client/Client';
import {
  MatNativeDateModule,
  MatOptionModule,
  provideNativeDateAdapter
} from '@angular/material/core';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSelectModule } from '@angular/material/select';
import { StylistUseCase } from '../../../../domain/models/Stylist/usecase/stylistusecase';

@Component({
  selector: 'app-client-form',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatOptionModule,
    MatSelectModule
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './client-form.html',
  styleUrl: './client-form.scss'
})
export class ClientFormComponent implements OnInit {
  form!: FormGroup;
  isEditMode = false;
  isLoading = false;
  today = new Date();
  clients: any[] = [];
  stylists: any[] = [];

  constructor(
    private fb: FormBuilder,
    private clientUseCase: ClientUseCase,
    private stylistUseCase: StylistUseCase,
    private dialogRef: MatDialogRef<ClientFormComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Client | null
  ) {}

  ngOnInit(): void {
    this.isEditMode = !!this.data;

    this.form = this.fb.group({
      id: [this.data?.id || null],
      name: [this.data?.name || '', Validators.required],
      last_name: [this.data?.last_name || ''],
      phone: [this.data?.phone || '', Validators.required],
      email: [this.data?.email || '', Validators.email],
      points: [this.data?.points || 0],
      birth_date: [this.parseLocalDate(this.data?.birth_date)],
      source: [this.data?.source || '', Validators.required],
      referred_by_client_id: [this.data?.referred_by_client?.id || null],
      referred_by_stylist_id: [
        this.data?.referred_by_stylist?.id ?? this.data?.referred_by_barber?.id ?? null
      ]
    });

    this.stylistUseCase.getAllStylists().subscribe((response: any) => {
      this.stylists = response;
    });

    this.clientUseCase.getAllClients().subscribe((clients) => {
      this.clients = clients.filter((client) => client.id !== this.data?.id);
    });

    this.initSourceLogic();
  }

  private initSourceLogic() {
    const sourceControl = this.form.get('source');

    sourceControl?.valueChanges.subscribe((source) => {
      this.updateSourceValidators(source, true);
    });

    this.updateSourceValidators(sourceControl?.value, false);
  }

  private updateSourceValidators(source: string, clearValues: boolean) {
    const clientRef = this.form.get('referred_by_client_id');
    const stylistRef = this.form.get('referred_by_stylist_id');

    clientRef?.clearValidators();
    stylistRef?.clearValidators();

    if (clearValues) {
      clientRef?.setValue(null);
      stylistRef?.setValue(null);
    }

    if (source === 'REFERIDO') {
      clientRef?.setValidators([Validators.required]);
    } else if (source === 'BARBERO' || source === 'STYLIST') {
      stylistRef?.setValidators([Validators.required]);
    }

    clientRef?.updateValueAndValidity();
    stylistRef?.updateValueAndValidity();
  }

  private parseLocalDate(value: string | Date | null | undefined): Date | null {
    if (!value) return null;
    if (value instanceof Date) return value;

    const [year, month, day] = value.split('-').map(Number);
    if (!year || !month || !day) return null;

    return new Date(year, month - 1, day);
  }

  private formatLocalDate(value: Date | string | null): string | null {
    if (!value) return null;

    if (typeof value === 'string') {
      return value;
    }

    const year = value.getFullYear();
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');

    return `${year}-${month}-${day}`;
  }

  save(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.isLoading = true;

    const formValue = this.form.getRawValue();
    const client: Client = {
      ...formValue,
      birth_date: this.formatLocalDate(formValue.birth_date),
      referred_by_barber: undefined
    };

    this.clientUseCase.createOrUpdateClient(client).subscribe({
      next: () => this.dialogRef.close(true),
      error: (err) => {
        console.error(err);
        this.isLoading = false;
      }
    });
  }

  close(): void {
    this.dialogRef.close(false);
  }
}
