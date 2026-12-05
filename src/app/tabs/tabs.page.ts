
import { Component, EnvironmentInjector, inject } from '@angular/core';
import {
  IonIcon,
  IonLabel,
  IonTabBar,
  IonTabButton,
  IonTabs,
} from '@ionic/angular';
import { addIcons } from 'ionicons';
import {
  homeOutline,
  personOutline,
  starOutline,
  statsChartOutline,
  timeOutline,
  bookmarkOutline,
} from 'ionicons/icons';

@Component({
  selector: 'app-tabs',
  templateUrl: 'tabs.page.html',
  styleUrls: ['tabs.page.scss'],
  imports: [IonTabs, IonTabBar, IonTabButton, IonIcon, IonLabel],
})
export class TabsPage {
  public environmentInjector = inject(EnvironmentInjector);

  constructor() {
    addIcons({
      homeOutline,
      personOutline,
      starOutline,
      statsChartOutline,
      timeOutline,
      bookmarkOutline
    });
  }

  onHomeClick() {
    setTimeout(() => {
      const content = document.querySelector(
        'ion-router-outlet ion-content',
      ) as HTMLIonContentElement | null;

      content?.scrollToTop(300);
    }, 100);
  }

}
