import { Observable } from 'rxjs';
import { Stylist } from '../stylist';
import { StylistTimeOff } from '../stylist-time-off';

export abstract class StylistGateway {

  abstract getAllStylists(): Observable<Stylist[]>;
  getAllBarbers(): Observable<Stylist[]> { return this.getAllStylists(); }

  abstract getActiveStylists(): Observable<Stylist[]>;
  getActiveBarbers(): Observable<Stylist[]> { return this.getActiveStylists(); }

  abstract getStylistById(id: string): Observable<Stylist>;
  getBarberById(id: string): Observable<Stylist> { return this.getStylistById(id); }

  abstract createOrUpdateStylist(stylist: Stylist): Observable<Stylist>;
  createOrUpdateBarber(stylist: Stylist): Observable<Stylist> { return this.createOrUpdateStylist(stylist); }

  abstract getSchedule(stylistId: string, date: string): Observable<any>;
  
  abstract deactivateStylist(id: string): Observable<void>;
  deactivateBarber(id: string): Observable<void> { return this.deactivateStylist(id); }

  abstract getStylistTimeOff(stylistId: string): Observable<StylistTimeOff[]>;
  getBarberTimeOff(stylistId: string): Observable<StylistTimeOff[]> { return this.getStylistTimeOff(stylistId); }

  abstract addTimeOff(timeOff: StylistTimeOff): Observable<StylistTimeOff>;

  abstract deleteTimeOff(id: string): Observable<void>;
}
