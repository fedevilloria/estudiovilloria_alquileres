import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  Complex,
  Unit,
  Contract,
  PaymentVoucher,
  Repair,
  PaymentReceipt,
  ReceiptPreview,
  AgencySettings,
  HistoricalIndex,
  AlertsResponse,
  DashboardMetrics,
  User,
  AdjustmentIndexType,
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class ComplexesService {
  private url = `${environment.apiUrl}/complexes`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<Complex[]> {
    return this.http.get<Complex[]>(this.url);
  }

  getById(id: string): Observable<Complex> {
    return this.http.get<Complex>(`${this.url}/${id}`);
  }

  create(data: Partial<Complex>): Observable<Complex> {
    return this.http.post<Complex>(this.url, data);
  }

  update(id: string, data: Partial<Complex>): Observable<Complex> {
    return this.http.put<Complex>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class UnitsService {
  private url = `${environment.apiUrl}/units`;
  constructor(private http: HttpClient) {}

  getAll(complexId?: string): Observable<Unit[]> {
    let params = new HttpParams();
    if (complexId) params = params.set('complexId', complexId);
    return this.http.get<Unit[]>(this.url, { params });
  }

  getById(id: string): Observable<Unit> {
    return this.http.get<Unit>(`${this.url}/${id}`);
  }

  create(data: any): Observable<Unit> {
    return this.http.post<Unit>(this.url, data);
  }

  update(id: string, data: any): Observable<Unit> {
    return this.http.put<Unit>(`${this.url}/${id}`, data);
  }

  changeTenant(id: string, data: any): Observable<Unit> {
    return this.http.post<Unit>(`${this.url}/${id}/change-tenant`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class ContractsService {
  private url = `${environment.apiUrl}/contracts`;
  constructor(private http: HttpClient) {}

  getAll(unitId?: string): Observable<Contract[]> {
    let params = new HttpParams();
    if (unitId) params = params.set('unitId', unitId);
    return this.http.get<Contract[]>(this.url, { params });
  }

  getById(id: string): Observable<Contract> {
    return this.http.get<Contract>(`${this.url}/${id}`);
  }

  create(data: any): Observable<Contract> {
    return this.http.post<Contract>(this.url, data);
  }

  update(id: string, data: any): Observable<Contract> {
    return this.http.put<Contract>(`${this.url}/${id}`, data);
  }

  applyAdjustment(id: string, data: { percentage: number; newRentAmount?: number; adjustmentDate?: string; notes?: string }): Observable<any> {
    return this.http.post(`${this.url}/${id}/apply-adjustment`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class PaymentsService {
  private url = `${environment.apiUrl}/payments`;
  constructor(private http: HttpClient) {}

  getAll(unitId?: string): Observable<PaymentVoucher[]> {
    let params = new HttpParams();
    if (unitId) params = params.set('unitId', unitId);
    return this.http.get<PaymentVoucher[]>(this.url, { params });
  }

  getById(id: string): Observable<PaymentVoucher> {
    return this.http.get<PaymentVoucher>(`${this.url}/${id}`);
  }

  calculateInterest(data: { baseAmount: number; paymentDate?: string; dailyRate?: number; isPending?: boolean }): Observable<any> {
    return this.http.post(`${this.url}/calculate-interest`, data);
  }

  create(data: any): Observable<PaymentVoucher> {
    return this.http.post<PaymentVoucher>(this.url, data);
  }

  update(id: string, data: any): Observable<PaymentVoucher> {
    return this.http.put<PaymentVoucher>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class RepairsService {
  private url = `${environment.apiUrl}/repairs`;
  constructor(private http: HttpClient) {}

  getAll(params?: { unitId?: string; year?: number; dateFrom?: string; dateTo?: string }): Observable<{ repairs: Repair[]; totalCost: number; count: number }> {
    let httpParams = new HttpParams();
    if (params?.unitId) httpParams = httpParams.set('unitId', params.unitId);
    if (params?.year) httpParams = httpParams.set('year', params.year.toString());
    if (params?.dateFrom) httpParams = httpParams.set('dateFrom', params.dateFrom);
    if (params?.dateTo) httpParams = httpParams.set('dateTo', params.dateTo);

    return this.http.get<{ repairs: Repair[]; totalCost: number; count: number }>(this.url, { params: httpParams });
  }

  getSummary(): Observable<any> {
    return this.http.get(`${this.url}/summary`);
  }

  getById(id: string): Observable<Repair> {
    return this.http.get<Repair>(`${this.url}/${id}`);
  }

  create(data: any): Observable<Repair> {
    return this.http.post<Repair>(this.url, data);
  }

  update(id: string, data: any): Observable<Repair> {
    return this.http.put<Repair>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class ReceiptsService {
  private url = `${environment.apiUrl}/receipts`;
  constructor(private http: HttpClient) {}

  getAll(unitId?: string): Observable<PaymentReceipt[]> {
    let params = new HttpParams();
    if (unitId) params = params.set('unitId', unitId);
    return this.http.get<PaymentReceipt[]>(this.url, { params });
  }

  getById(id: string): Observable<PaymentReceipt> {
    return this.http.get<PaymentReceipt>(`${this.url}/${id}`);
  }

  preview(data: any): Observable<ReceiptPreview> {
    return this.http.post<ReceiptPreview>(`${this.url}/preview`, data);
  }

  generate(data: any): Observable<PaymentReceipt> {
    return this.http.post<PaymentReceipt>(`${this.url}/generate`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class IndicesService {
  private url = `${environment.apiUrl}/indices`;
  constructor(private http: HttpClient) {}

  getAll(type?: AdjustmentIndexType): Observable<HistoricalIndex[]> {
    let params = new HttpParams();
    if (type) params = params.set('type', type);
    return this.http.get<HistoricalIndex[]>(this.url, { params });
  }

  create(data: any): Observable<HistoricalIndex> {
    return this.http.post<HistoricalIndex>(this.url, data);
  }

  update(id: string, data: any): Observable<HistoricalIndex> {
    return this.http.put<HistoricalIndex>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class SettingsService {
  private url = `${environment.apiUrl}/settings`;
  constructor(private http: HttpClient) {}

  getSettings(): Observable<AgencySettings> {
    return this.http.get<AgencySettings>(this.url);
  }

  updateSettings(data: Partial<AgencySettings>): Observable<AgencySettings> {
    return this.http.put<AgencySettings>(this.url, data);
  }
}

@Injectable({ providedIn: 'root' })
export class AlertsService {
  private url = `${environment.apiUrl}/alerts`;
  constructor(private http: HttpClient) {}

  getAlerts(): Observable<AlertsResponse> {
    return this.http.get<AlertsResponse>(this.url);
  }

  sendDigest(): Observable<any> {
    return this.http.post(`${this.url}/send-digest`, {});
  }
}

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private url = `${environment.apiUrl}/dashboard`;
  constructor(private http: HttpClient) {}

  getMetrics(): Observable<DashboardMetrics> {
    return this.http.get<DashboardMetrics>(this.url);
  }
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private url = `${environment.apiUrl}/users`;
  constructor(private http: HttpClient) {}

  getAll(): Observable<User[]> {
    return this.http.get<User[]>(this.url);
  }

  getById(id: string): Observable<User> {
    return this.http.get<User>(`${this.url}/${id}`);
  }

  invite(data: any): Observable<any> {
    return this.http.post(`${this.url}/invite`, data);
  }

  update(id: string, data: any): Observable<User> {
    return this.http.put<User>(`${this.url}/${id}`, data);
  }

  delete(id: string): Observable<any> {
    return this.http.delete(`${this.url}/${id}`);
  }
}

@Injectable({ providedIn: 'root' })
export class UploadsService {
  private url = `${environment.apiUrl}/uploads`;
  constructor(private http: HttpClient) {}

  uploadFile(file: File): Observable<{ filename: string; originalName: string; mimetype: string; size: number; url: string }> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(this.url, formData);
  }
}
