import { Component, OnDestroy, OnInit } from '@angular/core';
import { NbThemeService, NbToastrService } from '@nebular/theme';
import { HttpClient } from '@angular/common/http';
import { takeWhile } from 'rxjs/operators';
import { SolarData } from '../../@core/data/solar';

interface CardSettings { title: string; iconClass: string; type: string; }

@Component({
  selector: 'ngx-dashboard',
  styleUrls: ['./dashboard.component.scss'],
  templateUrl: './dashboard.component.html',
})
export class DashboardComponent implements OnDestroy, OnInit {
  private alive = true;

  // AI State
  isR2Low: boolean = false;
  currentR2: number = 0;

  solarValue: number;
  lightCard: CardSettings = { title: 'Light', iconClass: 'nb-lightbulb', type: 'primary' };
  rollerShadesCard: CardSettings = { title: 'Roller Shades', iconClass: 'nb-roller-shades', type: 'success' };
  wirelessAudioCard: CardSettings = { title: 'Wireless Audio', iconClass: 'nb-audio', type: 'info' };
  coffeeMakerCard: CardSettings = { title: 'Coffee Maker', iconClass: 'nb-coffee-maker', type: 'warning' };

  statusCards: any;
  commonStatusCardsSet: CardSettings[] = [this.lightCard, this.rollerShadesCard, this.wirelessAudioCard, this.coffeeMakerCard];

  statusCardsByThemes: any = {
    default: this.commonStatusCardsSet, cosmic: this.commonStatusCardsSet, dark: this.commonStatusCardsSet,
    corporate: [{ ...this.lightCard, type: 'warning' }, { ...this.rollerShadesCard, type: 'primary' }, { ...this.wirelessAudioCard, type: 'danger' }, { ...this.coffeeMakerCard, type: 'info' }],
  };

  constructor(private themeService: NbThemeService,
    private solarService: SolarData,
    private http: HttpClient,
    private toastrService: NbToastrService) {
    this.themeService.getJsTheme().pipe(takeWhile(() => this.alive)).subscribe(theme => { this.statusCards = this.statusCardsByThemes[theme.name]; });
    this.solarService.getSolarData().pipe(takeWhile(() => this.alive)).subscribe((data) => { this.solarValue = data; });
  }

  ngOnInit() {
    this.checkModelStatus();
  }

  checkModelStatus() {
    this.http.get<any>('https://localhost:7160/api/ai/occupancy/model-status')
      .pipe(takeWhile(() => this.alive))
      .subscribe({
        next: (res) => {
          this.currentR2 = res.rSquared;
          this.isR2Low = res.needsRetraining;
          if (this.isR2Low) {
            this.toastrService.warning('Cảnh báo AI', `Độ chính xác mô hình: ${this.currentR2}`, { duration: 5000 });
          }
        },
        error: () => console.error('Không kết nối được API AI')
      });
  }

  ngOnDestroy() { this.alive = false; }
}
