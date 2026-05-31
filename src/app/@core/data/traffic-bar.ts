import { Observable } from 'rxjs';

export interface TrafficBar {
  data: number[];
  labels: string[];
  formatter: string;
}

export abstract class TrafficBarData {
  abstract getTrafficBarData(periodString: string): Observable<TrafficBar>;
  abstract getTrafficBarData2(periodString: string): Observable<TrafficBar>;
}


