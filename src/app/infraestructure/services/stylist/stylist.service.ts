import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { GenericService } from '../../helpers/generic.service';
import { environment } from '../../../../environments/environment';
import { StylistGateway } from '../../../domain/models/Stylist/gateway/stylist-gateway';
import { Stylist } from '../../../domain/models/Stylist/stylist';
import { StylistTimeOff } from '../../../domain/models/Stylist/stylist-time-off';

@Injectable({
  providedIn: 'root',
})
export class StylistService extends StylistGateway {

  private _url = environment.backendURL;

  constructor(private genericService: GenericService) {
    super();
  }

  getAllStylists(): Observable<Stylist[]> {
    return this.genericService.get<Stylist[]>(this._url, 'stylists');
  }

  override getAllBarbers(): Observable<Stylist[]> {
    return this.getAllStylists();
  }

  getActiveStylists(): Observable<Stylist[]> {
    return this.genericService.get<Stylist[]>(this._url, 'stylists/active');
  }

  override getActiveBarbers(): Observable<Stylist[]> {
    return this.getActiveStylists();
  }

  getStylistById(id: string): Observable<Stylist> {
    return this.genericService.get<Stylist>(this._url, `stylists/${id}`);
  }
  override getBarberById(id: string): Observable<Stylist> {
    return this.getStylistById(id);
  }
createOrUpdateStylist(stylist: Stylist): Observable<Stylist> {
  const payload = { ...stylist };

  if (payload.id) {
    return this.genericService.patch<Stylist>(this._url, `stylists/${payload.id}`, payload);
  }

  delete payload.id;
  return this.genericService.post<Stylist>(this._url, 'stylists', payload);
}
override createOrUpdateBarber(stylist: Stylist): Observable<Stylist> {
  return this.createOrUpdateStylist(stylist);
}
override getSchedule(stylistId: string, date: string): Observable<any> {
  return this.genericService.get<any>(this._url, `stylists/${stylistId}/schedule?date=${date}`);
}
  deactivateStylist(id: string): Observable<void> {
    return this.genericService.delete<void>(this._url, `stylists/${id}`);
  }
  override deactivateBarber(id: string): Observable<void> {
    return this.deactivateStylist(id);
  }

  getStylistTimeOff(stylistId: string): Observable<StylistTimeOff[]> {
    return this.genericService.get<StylistTimeOff[]>(this._url, `stylists/${stylistId}/time-off`);
  }
  override getBarberTimeOff(stylistId: string): Observable<StylistTimeOff[]> {
    return this.getStylistTimeOff(stylistId);
  }

  addTimeOff(timeOff: StylistTimeOff): Observable<StylistTimeOff> {
    return this.genericService.post<StylistTimeOff>(this._url, `stylists/time-off`, timeOff);
  }

  deleteTimeOff(id: string): Observable<void> {
    return this.genericService.delete<void>(this._url, `stylists/time-off/${id}`);
  }
}
