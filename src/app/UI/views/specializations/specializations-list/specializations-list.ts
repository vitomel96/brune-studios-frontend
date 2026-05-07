import { CommonModule } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { SpecializationUseCase } from '../../../../domain/models/Specialization/usecase/specializationusecase';
import { SpecializationDialogComponent } from '../specialization-dialog/specialization-dialog';

@Component({
  selector: 'app-specializations-list',
  standalone: true,
  imports: [CommonModule, MatButtonModule, MatIconModule],
  templateUrl: './specializations-list.html',
  styleUrl: './specializations-list.scss',
})
export class SpecializationsListComponent implements OnInit {
  specializations: any[] = [];

  constructor(
    private specializationUseCase: SpecializationUseCase,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadSpecializations();
  }

  loadSpecializations() {
    this.specializationUseCase.getAllSpecializations().subscribe((res) => {
      this.specializations = res.filter((item) => item.is_active !== false);
    });
  }

  openCreateDialog() {
    const dialogRef = this.dialog.open(SpecializationDialogComponent, {
      width: '420px'
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadSpecializations();
    });
  }

  openEditDialog(specialization: any) {
    const dialogRef = this.dialog.open(SpecializationDialogComponent, {
      width: '420px',
      data: specialization
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result) this.loadSpecializations();
    });
  }

  deleteSpecialization(specialization: any) {
    this.specializationUseCase.deactivateSpecialization(specialization.id).subscribe(() => {
      this.loadSpecializations();
    });
  }
}
