
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButton,
  IonItem,
  IonSelect,
  IonSelectOption
} from '@ionic/angular';

@Component({
  selector: 'app-settings',
  templateUrl: './settings.page.html',
  styleUrls: ['./settings.page.scss'],
  standalone: true,
  imports: [
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButton,
    IonItem,
    IonSelect,
    IonSelectOption
  ]
})
export class SettingsPage {
  gameMode = localStorage.getItem('defaultGameMode') || 'manual';

  scoreUpdateMode =
    localStorage.getItem('scoreUpdateMode') || 'afterTurn';

  calculatorPosition =
    localStorage.getItem('calculatorPosition') || 'left';

  returnTo = '/home';

  constructor(
    private router: Router,
    private route: ActivatedRoute
  ) {
    this.returnTo =
      this.route.snapshot.queryParamMap.get('returnTo') || '/home';
  }

  saveGameMode() {
    localStorage.setItem('defaultGameMode', this.gameMode);
  }

  saveScoreUpdateMode() {
    localStorage.setItem('scoreUpdateMode', this.scoreUpdateMode);
  }

  saveCalculatorPosition() {
    localStorage.setItem('calculatorPosition', this.calculatorPosition);
  }

  goBack() {
    this.router.navigate([this.returnTo]);
  }
}
