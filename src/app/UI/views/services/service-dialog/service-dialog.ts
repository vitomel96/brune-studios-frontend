import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSelectModule } from '@angular/material/select';
import { MatCheckboxModule } from '@angular/material/checkbox';

import { ServiceUseCase } from '../../../../domain/models/Service/usecase/serviceusecase';
import { Service } from '../../../../domain/models/Service/service';
import { SpecializationUseCase } from '../../../../domain/models/Specialization/usecase/specializationusecase';

@Component({
  selector: 'app-service-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSelectModule,
    MatCheckboxModule
  ],
  templateUrl: './service-dialog.html'
})
export class ServiceDialogComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;
  readonly pricingModes = [
    { value: 'FIXED', label: 'Precio fijo' },
    { value: 'VARIABLE', label: 'Precio variable' },
    { value: 'QUOTE', label: 'Cotizacion previa' }
  ];
  readonly completionModes = [
    { value: 'AUTO', label: 'Cierre automatico' },
    { value: 'MANUAL', label: 'Cierre manual' },
    { value: 'ASSISTED', label: 'Cierre asistido' }
  ];
  specializations: any[] = [];

  constructor(
    private fb: FormBuilder,
    private serviceUseCase: ServiceUseCase,
    private specializationUseCase: SpecializationUseCase,
    private dialogRef: MatDialogRef<ServiceDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data;

    this.form = this.fb.group({
      name: [this.data?.name || '', Validators.required],
      pricing_mode: [this.data?.pricing_mode || 'FIXED', Validators.required],
      completion_mode: [this.data?.completion_mode || 'AUTO', Validators.required],
      duration_estimated: [
        this.data?.duration_estimated ?? this.data?.duration ?? '',
        [Validators.required, Validators.min(5)]
      ],
      price_reference: [this.data?.price ?? '', [Validators.required, Validators.min(0)]],
      stylist_commission: [
        this.data?.stylist_commission ?? 0,
        [Validators.required, Validators.min(0)]
      ],
      specialization_ids: [
        this.data?.specialization_ids ??
          this.data?.specializations?.map((item: any) => item.id) ??
          []
      ],
      earning_points: [this.data?.earning_points ?? 0, [Validators.required, Validators.min(0)]],
      buffer_before: [this.data?.buffer_before ?? 0, [Validators.required, Validators.min(0)]],
      buffer_after: [this.data?.buffer_after ?? 0, [Validators.required, Validators.min(0)]],
      allow_parallel_process: [this.data?.allow_parallel_process ?? false]
    });

    this.specializationUseCase.getAllSpecializations().subscribe((response) => {
      this.specializations = response.filter((item) => item.is_active !== false);
    });
  }

  get priceLabel(): string {
    const pricingMode = this.form?.get('pricing_mode')?.value;

    if (pricingMode === 'VARIABLE') {
      return 'Precio base o desde';
    }

    if (pricingMode === 'QUOTE') {
      return 'Valor referencial';
    }

    return 'Precio fijo';
  }

  get totalBlockMinutes(): number {
    const duration = Number(this.form?.get('duration_estimated')?.value || 0);
    const before = Number(this.form?.get('buffer_before')?.value || 0);
    const after = Number(this.form?.get('buffer_after')?.value || 0);

    return duration + before + after;
  }

  save() {
    if (this.form.invalid) return;

    const formValue = this.form.getRawValue();
    const payload: Service = {
      ...this.data,
      name: formValue.name,
      pricing_mode: formValue.pricing_mode,
      completion_mode: formValue.completion_mode,
      duration: Number(formValue.duration_estimated),
      duration_estimated: Number(formValue.duration_estimated),
      price: Number(formValue.price_reference),
      stylist_commission: Number(formValue.stylist_commission),
      specialization_ids: formValue.specialization_ids || [],
      earning_points: Number(formValue.earning_points),
      buffer_before: Number(formValue.buffer_before),
      buffer_after: Number(formValue.buffer_after),
      allow_parallel_process: !!formValue.allow_parallel_process,
    };

    this.serviceUseCase.createOrUpdateService(payload).subscribe(() => {
      this.dialogRef.close(true);
    });
  }

  close() {
    this.dialogRef.close();
  }
}
