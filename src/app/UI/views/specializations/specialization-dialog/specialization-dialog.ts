import { CommonModule } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { SpecializationUseCase } from '../../../../domain/models/Specialization/usecase/specializationusecase';
import { Specialization } from '../../../../domain/models/Specialization/specialization';

@Component({
  selector: 'app-specialization-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule
  ],
  templateUrl: './specialization-dialog.html'
})
export class SpecializationDialogComponent implements OnInit {
  form!: FormGroup;
  isEdit = false;

  constructor(
    private fb: FormBuilder,
    private specializationUseCase: SpecializationUseCase,
    private dialogRef: MatDialogRef<SpecializationDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: Specialization | null
  ) {}

  ngOnInit(): void {
    this.isEdit = !!this.data;
    this.form = this.fb.group({
      name: [this.data?.name || '', Validators.required]
    });
  }

  save() {
    if (this.form.invalid) return;

    const payload: Specialization = {
      ...this.data,
      name: this.form.value.name
    };

    this.specializationUseCase.createOrUpdateSpecialization(payload).subscribe(() => {
      this.dialogRef.close(true);
    });
  }

  close() {
    this.dialogRef.close();
  }
}
