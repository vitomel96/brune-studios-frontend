import { Injectable } from "@angular/core";
import { Observable } from "rxjs";
import { Stylist } from "../stylist";
import { StylistGateway } from "../gateway/stylist-gateway";

@Injectable({
  providedIn: "root",
})
export class StylistUseCase {

  constructor(private stylistGateway: StylistGateway) {}

  getAllStylists(): Observable<Stylist[]> {
    return this.stylistGateway.getAllStylists();
  }

  getAllBarbers(): Observable<Stylist[]> {
    return this.getAllStylists();
  }

  getActiveStylists(): Observable<Stylist[]> {
    return this.stylistGateway.getActiveStylists();
  }

  getActiveBarbers(): Observable<Stylist[]> {
    return this.getActiveStylists();
  }

  getSchedule(stylistId: string, date: string): Observable<any> {
    return this.stylistGateway.getSchedule(stylistId, date);
  }

  getStylistById(id: string): Observable<Stylist> {
    return this.stylistGateway.getStylistById(id);
  }

  getBarberById(id: string): Observable<Stylist> {
    return this.getStylistById(id);
  }

  createOrUpdateStylist(stylist: Stylist): Observable<Stylist> {
    return this.stylistGateway.createOrUpdateStylist(stylist);
  }

  createOrUpdateBarber(stylist: Stylist): Observable<Stylist> {
    return this.createOrUpdateStylist(stylist);
  }

  deactivateStylist(id: string): Observable<void> {
    return this.stylistGateway.deactivateStylist(id);
  }

  deactivateBarber(id: string): Observable<void> {
    return this.deactivateStylist(id);
  }

}
