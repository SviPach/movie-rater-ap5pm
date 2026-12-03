import { Component, ChangeDetectorRef, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Preferences } from '@capacitor/preferences';
import { RouterLink } from '@angular/router';
import { IonContent, IonHeader, IonTitle, IonToolbar } from '@ionic/angular';

@Component({
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
  imports: [
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule,
    RouterLink,
  ]
})
export class HistoryPage {

  events: any[] = [];

  private historyKey = 'history';

  private changeDetector = inject(ChangeDetectorRef);

  async ionViewWillEnter() {
    const result = await Preferences.get({
      key: this.historyKey,
    });

    if (result.value) {
      this.events = JSON.parse(result.value).reverse();
    } else {
      this.events = [];
    }

    this.changeDetector.detectChanges();
  }
  
}
