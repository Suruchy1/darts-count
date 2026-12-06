
import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonBackButton,
  IonButton,
  IonItem,
  IonInput,
  IonSelect,
  IonSelectOption
} from '@ionic/angular';

@Component({
  selector: 'app-game',
  templateUrl: './game.page.html',
  styleUrls: ['./game.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonBackButton,
    IonButton,
    IonItem,
    IonInput,
    IonSelect,
    IonSelectOption
  ]
})
export class GamePage {
  playerCount = 1;
  playerOptions = [1, 2, 3, 4];
  playerNames = ['Hráč 1'];
  startingScore = 501;

  countOptions = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  setOptions = [1, 2, 3, 4, 5];
  legsToWin = 3;
  setsToWin = 0;
  legsPerSet = 3;

  constructor(private router: Router) {}

  trackByIndex(index: number): number {
    return index;
  }

  updatePlayers() {
    this.playerCount = Math.max(1, Math.min(4, this.playerCount));

    while (this.playerNames.length < this.playerCount) {
      this.playerNames.push('Hráč ' + (this.playerNames.length + 1));
    }

    while (this.playerNames.length > this.playerCount) {
      this.playerNames.pop();
    }
  }

  startGame() {
    this.updatePlayers();

    const settings = {
      gameId: Date.now().toString(),
      playerCount: this.playerCount,
      playerNames: this.playerNames.map((name, index) =>
        name.trim() || 'Hráč ' + (index + 1)
      ),
      startingScore: this.startingScore,
      legsToWin: this.legsToWin,
      setsToWin: this.setsToWin,
      legsPerSet: this.legsPerSet
    };

    localStorage.setItem('currentGame', JSON.stringify(settings));
    this.router.navigate(['/play']);
  }
}
