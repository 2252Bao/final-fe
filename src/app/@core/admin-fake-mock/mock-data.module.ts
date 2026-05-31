import { NgModule, ModuleWithProviders } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RoomTypeTableService } from './room-type-table.service';



const SERVICES = [
  RoomTypeTableService
];

@NgModule({
  imports: [
    CommonModule,
  ],
  providers: [
    ...SERVICES,
  ],
})
export class MockDataModule2 {
  static forRoot(): ModuleWithProviders<MockDataModule2> {
    return {
      ngModule: MockDataModule2,
      providers: [
        ...SERVICES,
      ],
    };
  }
}
