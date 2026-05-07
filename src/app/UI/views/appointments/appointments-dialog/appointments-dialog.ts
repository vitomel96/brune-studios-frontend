import { Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  FormBuilder,
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators
} from '@angular/forms';

import {
  MAT_DIALOG_DATA,
  MatDialogModule,
  MatDialogRef
} from '@angular/material/dialog';

import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import {
  MatNativeDateModule,
  provideNativeDateAdapter
} from '@angular/material/core';

import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatIconModule } from '@angular/material/icon';

import { combineLatest, Subject } from 'rxjs';
import {
  debounceTime,
  filter,
  startWith,
  switchMap,
  takeUntil
} from 'rxjs/operators';

import Swal from 'sweetalert2';

import { AppointmentUseCase } from '../../../../domain/models/Appointment/usecase/appointmentusecase';
import { ClientUseCase } from '../../../../domain/models/Client/usecase/clientusecase';
import { ServiceUseCase } from '../../../../domain/models/Service/usecase/serviceusecase';
import { StylistUseCase } from '../../../../domain/models/Stylist/usecase/stylistusecase';

import { Appointment } from '../../../../domain/models/Appointment/Appointment';
import { AppointmentStatus } from '../../../../domain/models/Appointment/AppointmentStatus';

@Component({
  selector: 'app-appointments-dialog',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatButtonModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatAutocompleteModule,
    MatIconModule
  ],
  providers: [provideNativeDateAdapter()],
  templateUrl: './appointments-dialog.html',
})
export class AppointmentsDialogComponent
  implements OnInit, OnDestroy {

  isEditMode = false;
  appointment!: any;
  form!: FormGroup;

  clientSearchControl = new FormControl<any>('', Validators.required);
  serviceSearchControl = new FormControl<any>('', Validators.required);
  stylistSearchControl = new FormControl<any>('', Validators.required);

  clients: any[] = [];
  services: any[] = [];
  stylists: any[] = [];

  filteredClients: any[] = [];
  filteredServices: any[] = [];
  filteredStylists: any[] = [];

  availableSlots: string[] = [];

  calculatedEndTime = '';
  calculatedReleaseTime = '';

  selectedService: any;

  private destroy$ = new Subject<void>();

  constructor(
    private fb: FormBuilder,
    private appointmentUseCase: AppointmentUseCase,
    private clientUseCase: ClientUseCase,
    private serviceUseCase: ServiceUseCase,
    private stylistUseCase: StylistUseCase,
    private dialogRef: MatDialogRef<AppointmentsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) {}

  ngOnInit(): void {

    this.isEditMode = !!this.data?.appointment;

    this.form = this.fb.group({
      client_id: ['', Validators.required],
      stylist_id: ['', Validators.required],
      service_id: ['', Validators.required],
      date: ['', Validators.required],
      start_time: ['', Validators.required],
      notes: ['']
    });

    this.loadInitialData();
    this.prefillData();
    this.listenAutocompleteChanges();

    if (this.isEditMode) {
      this.loadAppointmentData();
    }

    this.listenFormChanges();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  // ==========================
  // PREFILL
  // ==========================
  prefillData(): void {

    if (this.data?.start) {
      this.form.patchValue({
        date: this.parseLocalDate(this.data.start),
        start_time: this.extractTime(this.data.start)
      });
    }

    if (this.data?.client) {
      this.form.patchValue({
        client_id: this.data.client.id
      });

      this.clientSearchControl.setValue(
        this.data.client,
        { emitEvent: false }
      );
    }

    if (this.data?.stylist) {
      this.form.patchValue({
        stylist_id: this.data.stylist.id
      });

      this.stylistSearchControl.setValue(
        this.data.stylist,
        { emitEvent: false }
      );
    }

    if (this.data?.stylistId) {
      this.form.patchValue({
        stylist_id: this.data.stylistId
      });
    }
  }

  // ==========================
  // LOAD DATA
  // ==========================
  loadInitialData(): void {

    this.clientUseCase
      .getAllClients()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => {
        this.clients = res;
        this.filteredClients = [...res];
      });

    this.serviceUseCase
      .getAllServices()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => {
        this.services =
          res.filter((x: any) => x.is_active);

        this.filteredServices =
          [...this.services];
      });

    this.stylistUseCase
      .getAllStylists()
      .pipe(takeUntil(this.destroy$))
      .subscribe(res => {
        this.stylists = res;
        this.filteredStylists = [...res];
      });
  }

  // ==========================
  // EDIT MODE
  // ==========================
  loadAppointmentData(): void {

    this.appointment =
      this.data.appointment;

    this.form.patchValue({
      client_id:
        this.appointment.client?.id,

      stylist_id:
        this.appointment.stylist?.id,

      service_id:
        this.appointment.service?.id,

      date:
        this.parseLocalDate(
          this.appointment.date
        ),

      start_time:
        this.appointment.hour?.slice(0, 5),

      notes:
        this.appointment.notes
    });

    this.clientSearchControl.setValue(
      this.appointment.client,
      { emitEvent: false }
    );

    this.serviceSearchControl.setValue(
      this.appointment.service,
      { emitEvent: false }
    );

    this.stylistSearchControl.setValue(
      this.appointment.stylist,
      { emitEvent: false }
    );

    this.selectedService =
      this.appointment.service;
  }

  // ==========================
  // AUTOCOMPLETE
  // ==========================
  listenAutocompleteChanges(): void {

    // CLIENT
    this.clientSearchControl.valueChanges
      .pipe(
        startWith(''),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {

        this.filteredClients =
          this.filterCollection(
            this.clients,
            value,
            x =>
              `${x.name} ${x.last_name} ${x.phone} ${x.email}`
          );

        if (
          value &&
          typeof value === 'object'
        ) {
          this.form.patchValue({
            client_id: value.id
          });
        }
      });

    // SERVICE
    this.serviceSearchControl.valueChanges
      .pipe(
        startWith(''),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {

        this.filteredServices =
          this.filterCollection(
            this.services,
            value,
            x =>
              `${x.name} ${x.price}`
          );

        if (
          value &&
          typeof value === 'object'
        ) {

          this.selectedService = value;

          this.form.patchValue({
            service_id: value.id
          });

          this.reloadSlots();
          this.calculateEndTime();
        }
      });

    // STYLIST
    this.stylistSearchControl.valueChanges
      .pipe(
        startWith(''),
        takeUntil(this.destroy$)
      )
      .subscribe(value => {

        this.filteredStylists =
          this.filterCollection(
            this.stylists,
            value,
            x =>
              `${x.name} ${x.last_name}`
          );

        if (
          value &&
          typeof value === 'object'
        ) {

          this.form.patchValue({
            stylist_id: value.id
          });

          if (
            this.selectedService &&
            !this.stylistMeetsServiceRequirements(this.selectedService)
          ) {
            this.selectedService = null;
            this.form.patchValue({ service_id: '' });
            this.serviceSearchControl.setValue('', { emitEvent: false });
            this.filteredServices = [...this.services];
            this.availableSlots = [];
            this.calculatedEndTime = '';
            this.calculatedReleaseTime = '';
          }

          this.reloadSlots();
        }
      });
  }

  // ==========================
  // FORM CHANGES
  // ==========================
  listenFormChanges(): void {

    combineLatest([
      this.form.get('stylist_id')!
        .valueChanges.pipe(
          startWith(
            this.form.get('stylist_id')!.value
          )
        ),

      this.form.get('date')!
        .valueChanges.pipe(
          startWith(
            this.form.get('date')!.value
          )
        )
    ])
      .pipe(
        debounceTime(200),

        filter(
          ([stylistId, date]) =>
            !!stylistId && !!date
        ),

        switchMap(
          ([stylistId, date]) =>
            this.appointmentUseCase
              .getAppointmentsByStylist(
                stylistId,
                this.formatDate(date)
              )
        ),

        takeUntil(this.destroy$)
      )
      .subscribe(items => {
        this.generateAvailableSlots(items);
      });

    this.form.get('start_time')!
      .valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.calculateEndTime();
      });
  }

  reloadSlots(): void {

    const stylistId =
      this.form.get('stylist_id')?.value;

    const date =
      this.form.get('date')?.value;

    if (
      !stylistId ||
      !date ||
      !this.selectedService
    ) return;

    this.appointmentUseCase
      .getAppointmentsByStylist(
        stylistId,
        this.formatDate(date)
      )
      .pipe(takeUntil(this.destroy$))
      .subscribe(items => {
        this.generateAvailableSlots(items);
      });
  }

  // ==========================
  // AVAILABLE TIMES
  // ==========================
  generateAvailableSlots(
    appointments: any[]
  ): void {

    const stylistId =
      this.form.get('stylist_id')!.value;

    const stylist =
      this.stylists.find(
        x => x.id === stylistId
      );

    if (
      !stylist ||
      !this.selectedService
    ) {
      this.availableSlots = [];
      return;
    }

    const baseSlots =
      this.generateTimeSlots(
        stylist.start_time,
        stylist.end_time,
        15
      );

    const endMinutes =
      this.toMinutes(
        stylist.end_time
      );

    this.availableSlots =
      baseSlots.filter(slot => {

        const start =
          this.getBlockStart(
            slot,
            this.selectedService
          );

        const end =
          this.getBlockEnd(
            slot,
            this.selectedService
          );

        if (
          start <
            this.toMinutes(
              stylist.start_time
            ) ||
          end > endMinutes
        ) {
          return false;
        }

        return !this.isSlotOccupied(
          slot,
          appointments
        );
      });
  }

  isSlotOccupied(
    slot: string,
    appointments: any[]
  ): boolean {

    const start =
      this.getBlockStart(
        slot,
        this.selectedService
      );

    const end =
      this.getBlockEnd(
        slot,
        this.selectedService
      );

    return appointments.some(item => {

      if (
        [
          AppointmentStatus.CANCELLED,
          AppointmentStatus.COMPLETED
        ].includes(item.status)
      ) {
        return false;
      }

      if (
        item.id ===
        this.appointment?.id
      ) {
        return false;
      }

      const currentStart =
        this.getBlockStart(
          item.hour.slice(0, 5),
          item.service
        );

      const currentEnd =
        this.getBlockEnd(
          item.hour.slice(0, 5),
          item.service
        );

      return (
        start < currentEnd &&
        end > currentStart
      );
    });
  }

  generateTimeSlots(
    start: string,
    end: string,
    interval: number
  ): string[] {

    const list: string[] = [];

    let current =
      this.toMinutes(start);

    const max =
      this.toMinutes(end);

    while (current < max) {

      list.push(
        this.fromMinutes(current)
      );

      current += interval;
    }

    return list;
  }

  calculateEndTime(): void {

    const start =
      this.form.get('start_time')?.value;

    if (
      !start ||
      !this.selectedService
    ) {
      this.calculatedEndTime = '';
      this.calculatedReleaseTime = '';
      return;
    }

    this.calculatedEndTime =
      this.fromMinutes(
        this.toMinutes(start) +
        this.getServiceDuration(
          this.selectedService
        )
      );

    this.calculatedReleaseTime =
      this.fromMinutes(
        this.getBlockEnd(
          start,
          this.selectedService
        )
      );
  }

  getServiceDuration(service: any): number {
    return Number(
      service?.duration_estimated ??
      service?.duration ??
      0
    );
  }

  getTotalBlockMinutes(service: any): number {
    return (
      this.getServiceDuration(service) +
      Number(service?.buffer_before ?? 0) +
      Number(service?.buffer_after ?? 0)
    );
  }

  getBlockStart(
    start: string,
    service: any
  ): number {

    return (
      this.toMinutes(start) -
      Number(service?.buffer_before ?? 0)
    );
  }

  getBlockEnd(
    start: string,
    service: any
  ): number {

    return (
      this.toMinutes(start) +
      this.getServiceDuration(service) +
      Number(service?.buffer_after ?? 0)
    );
  }

  getPricingLabel(service: any): string {
    return 'Precio fijo';
  }

  getCompletionLabel(service: any): string {
    return 'Cierre automático';
  }

  getInitialStatus(): AppointmentStatus {
    return AppointmentStatus.PENDING;
  }

  getReferencePrice(): number {
    return Number(
      this.selectedService?.price ?? 0
    );
  }

  displayClient = (x: any): string =>
    x ? `${x.name} ${x.last_name}` : '';

  displayService = (x: any): string =>
    x ? x.name : '';

  displayStylist = (x: any): string =>
    x ? `${x.name} ${x.last_name}` : '';

  private filterCollection(
    collection: any[],
    value: any,
    mapper: (item: any) => string
  ): any[] {

    const text =
      typeof value === 'string'
        ? value
        : mapper(value || {});

    const term =
      this.normalizeText(text);

    if (!term) return collection;

    return collection.filter(item =>
      this.normalizeText(
        mapper(item)
      ).includes(term)
    );
  }

  private normalizeText(
    value: string
  ): string {

    return (value || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .trim();
  }

  stylistMeetsServiceRequirements(service: any): boolean {
    const stylistId = this.form?.get('stylist_id')?.value;

    if (!stylistId || !service?.specializations?.length) {
      return true;
    }

    const stylist = this.stylists.find((item: any) => item.id === stylistId);
    const stylistSpecializationIds = new Set(
      (stylist?.specializations || []).map((item: any) => item.id)
    );

    return service.specializations.every((item: any) =>
      stylistSpecializationIds.has(item.id)
    );
  }

  getServiceRequirementMessage(service: any): string {
    if (this.stylistMeetsServiceRequirements(service)) {
      return '';
    }

    const requiredNames = (service.specializations || [])
      .map((item: any) => item.name)
      .join(', ');

    return `Disponible solo para stylists con ${requiredNames}`;
  }

  toMinutes(time: string): number {
    const [h, m] =
      time.split(':').map(Number);

    return h * 60 + m;
  }

  fromMinutes(min: number): string {

    const h =
      Math.floor(min / 60);

    const m =
      min % 60;

    return `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`;
  }

  formatDate(date: Date | string): string {

    if (typeof date === 'string') {
      return date.slice(0, 10);
    }

    const y = date.getFullYear();
    const m = String(date.getMonth()+1).padStart(2,'0');
    const d = String(date.getDate()).padStart(2,'0');

    return `${y}-${m}-${d}`;
  }

  parseLocalDate(value: any): Date {

    const raw =
      typeof value === 'string'
        ? value.slice(0,10)
        : this.formatDate(value);

    const [y,m,d] =
      raw.split('-').map(Number);

    return new Date(y,m-1,d);
  }

  extractTime(value: string): string {
    return value.includes('T')
      ? value.split('T')[1].slice(0,5)
      : '';
  }
formatToAmPm(time: string): string {
  const [h, m] = time.split(':').map(Number);

  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;

  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}
  save(): void {

    if (
      this.form.invalid ||
      !this.selectedService ||
      !this.stylistMeetsServiceRequirements(this.selectedService)
    ) return;

    const payload: Appointment = {
      ...this.appointment,
      client_id: this.form.value.client_id,
      stylist_id: this.form.value.stylist_id,
      service_id: this.form.value.service_id,
      date: this.formatDate(this.form.value.date),
      hour: this.form.value.start_time,
      duration: this.getServiceDuration(this.selectedService),
      estimated_duration: this.getServiceDuration(this.selectedService),
      price: this.getReferencePrice(),
      estimated_price: this.getReferencePrice(),
      notes: this.form.value.notes,
      status: AppointmentStatus.PENDING
    };

    const request =
      this.isEditMode
        ? this.appointmentUseCase.updateAppointment(payload)
        : this.appointmentUseCase.createAppointment(payload);

    request
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: async () => {

          await Swal.fire({
            icon: 'success',
            title: this.isEditMode
              ? 'Cita actualizada'
              : 'Cita creada'
          });

          this.dialogRef.close(true);
        },

        error: async err => {

          await Swal.fire({
            icon: 'error',
            title:
              err?.error?.message ||
              'Error al guardar'
          });
        }
      });
  }

  close(): void {
    this.dialogRef.close();
  }
}
