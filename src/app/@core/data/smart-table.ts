export abstract class SmartTableData {
  abstract getData(): any[];
  abstract getPagedData(page: number, limit: number): { data: any[]; total: number };
}
