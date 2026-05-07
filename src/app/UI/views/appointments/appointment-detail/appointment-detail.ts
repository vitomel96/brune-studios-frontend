import { DatePipe, DecimalPipe, NgClass, NgFor, NgIf } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import Swal from 'sweetalert2';
import { AppointmentStatus } from '../../../../domain/models/Appointment/AppointmentStatus';
import { AppointmentUseCase } from '../../../../domain/models/Appointment/usecase/appointmentusecase';

@Component({
  selector: 'app-appointment-detail',
  imports: [
    NgIf,
    NgFor,
    NgClass,
    DecimalPipe,
    DatePipe,
    ReactiveFormsModule,
    MatIconModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule
  ],
  templateUrl: './appointment-detail.html',
  styleUrl: './appointment-detail.scss',
})
export class AppointmentDetail implements OnInit {
  readonly appointmentStatus = AppointmentStatus;
  readonly paymentMethods = [
    { value: 'CASH', label: 'Efectivo' },
    { value: 'CARD', label: 'Tarjeta' },
    { value: 'TRANSFER', label: 'Transferencia' },
    { value: 'NEQUI', label: 'Nequi' },
    { value: 'DAVIPLATA', label: 'Daviplata' },
    { value: 'MIXED', label: 'Mixto' }
  ];

  closureForm!: FormGroup;
  isSaving = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) public data: any,
    private fb: FormBuilder,
    private appointmentUseCase: AppointmentUseCase,
    private dialogRef: MatDialogRef<AppointmentDetail>
  ) {}
formatHour(hour: string): string {
  if (!hour) return '';

  const [h, m] = hour.split(':').map(Number);

  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 || 12;

  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}
  ngOnInit(): void {
    this.closureForm = this.fb.group({
      final_duration: [
        this.data.final_duration ?? this.data.estimated_duration ?? this.data.duration ?? 0,
        [Validators.required, Validators.min(1)]
      ],
      extra_charges: [this.data.extra_charges ?? 0, [Validators.required, Validators.min(0)]],
      discount_amount: [this.data.discount_amount ?? 0, [Validators.required, Validators.min(0)]],
      final_price: [
        this.data.final_price ?? this.suggestedFinalPrice,
        [Validators.required, Validators.min(0)]
      ],
      payment_method: [this.data.payment_method ?? '', Validators.required],
      closure_notes: [this.data.closure_notes ?? '']
    });
  }

  recordarCita() {
    const mensaje = this.generarMensaje();

    navigator.clipboard.writeText(mensaje).then(() => {
      console.log('Mensaje copiado');
    });
  }

  generarMensaje(): string {
    const nombre = this.data.client.name;
    const fecha = new Date(this.data.date).toLocaleDateString('es-CO', {
      weekday: 'long',
      day: 'numeric',
      month: 'long'
    });

    const hora = this.data.hour.slice(0, 5);
    const servicio = this.data.service.name;

    return `Hola ${nombre}

Te recordamos tu cita en *Brune Studios*

Fecha: ${fecha}
Hora: ${hora}
Servicio: ${servicio}

Te esperamos.`;
  }

  abrirWhatsApp() {
    const mensaje = encodeURIComponent(this.generarMensaje());
    const telefono = this.data.client.phone;

    const url = `https://wa.me/${telefono}?text=${mensaje}`;
    window.open(url, '_blank');
  }

  getStatusLabel(): string {
    switch (this.data.status) {
      case AppointmentStatus.PENDING_CLOSURE:
        return 'Pendiente cierre';
      case AppointmentStatus.IN_PROGRESS:
        return 'En proceso';
      case AppointmentStatus.CONFIRMED:
        return 'Confirmada';
      case AppointmentStatus.COMPLETED:
        return 'Completada';
      case AppointmentStatus.CANCELLED:
        return 'Cancelada';
      default:
        return 'Pendiente';
    }
  }

  getStylistName(): string {
    const stylist = this.data.stylist ?? this.data.barber;
    return `${stylist?.name || ''} ${stylist?.last_name || ''}`.trim();
  }

  get suggestedFinalPrice(): number {
    const base = Number(this.data.estimated_price ?? this.data.price ?? 0);
    const extras = Number(this.closureForm?.get('extra_charges')?.value ?? 0);
    const discount = Number(this.closureForm?.get('discount_amount')?.value ?? 0);

    return Math.max(base + extras - discount, 0);
  }

  applySuggestedPrice() {
    this.closureForm.patchValue({
      final_price: this.suggestedFinalPrice
    });
  }

  saveClosure() {
    if (this.closureForm.invalid || this.isSaving) return;

    this.isSaving = true;

    this.appointmentUseCase
      .closeAppointment(this.data.id, this.closureForm.getRawValue())
      .subscribe({
        next: async (appointment) => {
          this.isSaving = false;

          await Swal.fire({
            icon: 'success',
            title: 'Cita cerrada correctamente'
          });

          this.dialogRef.close(appointment);
        },
        error: async (err) => {
          this.isSaving = false;

          await Swal.fire({
            icon: 'error',
            title: err.error?.message || 'No fue posible cerrar la cita'
          });
        }
      });
  }
}
