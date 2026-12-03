
import { Component, ChangeDetectorRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import {
  IonContent,
  IonHeader,
  IonToolbar,
  IonTitle,
  IonButtons,
  IonButton
} from '@ionic/angular';

@Component({
  selector: 'app-play',
  templateUrl: './play.page.html',
  styleUrls: ['./play.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    IonContent,
    IonHeader,
    IonToolbar,
    IonTitle,
    IonButtons,
    IonButton
  ]
})
export class PlayPage {
  players: {
    name: string;
    score: number;
    lastScore: number;
    lastDartCombination: string;
    dartsThrown: number;
    pointsScored: number;
    sets: number;
    legs: number;
  }[] = [];

  startingScore = 501;
  currentPlayerIndex = 0;

  legsToWin = 3;
  setsToWin = 0;
  legsPerSet = 3;

  gameMode = localStorage.getItem('defaultGameMode') || 'manual';
  scoreUpdateMode = localStorage.getItem('scoreUpdateMode') || 'afterTurn';
  calculatorPosition = localStorage.getItem('calculatorPosition') || 'left';

  manualInput = '';
  dartMultiplier: 'S' | 'D' | 'T' = 'S';
  dartEntries: { label: string; value: number }[] = [];

  turnStartScore = 0;
  lastScore = 0;
  lastDartCombination = '';

  gameFinished = false;
  showFinalResults = false;
  winner = '';

  placements: { name: string; place: number }[] = [];
  loadedGameId = '';

  constructor(
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {}

  ionViewWillEnter() {
    const savedGame = localStorage.getItem('currentGame');

    if (!savedGame) {
      this.router.navigate(['/game']);
      return;
    }

    const settings = JSON.parse(savedGame);

    if (settings.gameId !== this.loadedGameId) {
      this.initializeGame(settings);
    }

    const newGameMode = localStorage.getItem('defaultGameMode') || 'manual';
    const newScoreUpdateMode = localStorage.getItem('scoreUpdateMode') || 'afterTurn';
    const newCalculatorPosition = localStorage.getItem('calculatorPosition') || 'left';

    if (
      newGameMode !== this.gameMode ||
      newScoreUpdateMode !== this.scoreUpdateMode
    ) {
      if (
        this.scoreUpdateMode === 'afterDart' &&
        this.dartEntries.length > 0 &&
        this.currentPlayer
      ) {
        this.currentPlayer.score = this.turnStartScore;
        this.currentPlayer.pointsScored -= this.dartTotal;
        this.currentPlayer.dartsThrown -= this.dartEntries.length;
      }

      this.gameMode = newGameMode;
      this.scoreUpdateMode = newScoreUpdateMode;
      this.clearTurnInput();
    }

    this.calculatorPosition = newCalculatorPosition;

    this.changeDetector.markForCheck();
  }

  initializeGame(settings: any) {
    this.loadedGameId = settings.gameId;
    this.startingScore = settings.startingScore;

    this.legsToWin = settings.legsToWin ?? 3;
    this.setsToWin = settings.setsToWin ?? 0;
    this.legsPerSet = settings.legsPerSet ?? 3;

    this.players = settings.playerNames.map((name: string) => ({
      name,
      score: this.startingScore,
      lastScore: 0,
      lastDartCombination: '',
      dartsThrown: 0,
      pointsScored: 0,
      sets: 0,
      legs: 0
    }));

    this.currentPlayerIndex = 0;
    this.manualInput = '';
    this.dartEntries = [];
    this.dartMultiplier = 'S';

    this.turnStartScore = this.startingScore;
    this.lastScore = 0;
    this.lastDartCombination = '';

    this.gameFinished = false;
    this.showFinalResults = false;
    this.winner = '';
    this.placements = [];
  }

  get currentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  get dartTotal(): number {
    return this.dartEntries.reduce((total, dart) => total + dart.value, 0);
  }

  getAverage(player: { dartsThrown: number; pointsScored: number }): string {
    if (player.dartsThrown === 0) {
      return '0.00';
    }

    const average = (player.pointsScored / player.dartsThrown) * 3;

    return average.toFixed(2);
  }

  openSettings() {
    this.router.navigate(['/settings'], {
      queryParams: { returnTo: '/play' }
    });
  }

  addNumber(number: number) {
    this.manualInput += number.toString();
  }

  deleteNumber() {
    this.manualInput = this.manualInput.slice(0, -1);
  }

  clearInput() {
    this.manualInput = '';
  }

  confirmManualScore() {
    if (this.manualInput === '') {
      alert('Zadaj pocet bodov.');
      return;
    }

    const score = Number(this.manualInput);

    if (!Number.isInteger(score) || score < 0) {
      alert('Zadaj platny pocet bodov.');
      return;
    }

    if (!this.currentPlayer) return;

    this.currentPlayer.lastScore = score;
    this.currentPlayer.lastDartCombination = '';
    this.currentPlayer.dartsThrown += 3;

    this.lastDartCombination = '';
    this.processTurn(score);
  }

  setMultiplier(multiplier: 'S' | 'D' | 'T') {
    this.dartMultiplier = multiplier;
  }

  selectDartNumber(number: number) {
    if (this.dartEntries.length >= 3 || this.gameFinished || !this.currentPlayer) return;

    if (number === 25 && this.dartMultiplier === 'T') return;

    if (this.dartEntries.length === 0) {
      this.turnStartScore = this.currentPlayer.score;
    }

    const multiplierValue =
      this.dartMultiplier === 'D' ? 2 :
      this.dartMultiplier === 'T' ? 3 : 1;

    const value = number * multiplierValue;
    const label = number === 0 ? '0' : this.dartMultiplier + number;

    this.dartEntries.push({ label, value });
    this.currentPlayer.dartsThrown += 1;

    this.lastDartCombination = this.dartEntries
      .map(dart => dart.label)
      .join(' ');

    this.dartMultiplier = 'S';
    this.lastScore = this.dartTotal;

    this.currentPlayer.lastScore = this.dartTotal;
    this.currentPlayer.lastDartCombination = this.lastDartCombination;

    if (this.scoreUpdateMode === 'afterDart') {
      const newScore = this.currentPlayer.score - value;

      if (newScore < 0 || newScore === 1) {
        this.currentPlayer.score = this.turnStartScore;
        this.currentPlayer.dartsThrown -= this.dartEntries.length;
        alert('Prehod. Skore sa vracia na povodnu hodnotu.');
        this.nextPlayer();
        return;
      }

      this.currentPlayer.score = newScore;
      this.currentPlayer.pointsScored += value;

      if (newScore === 0) {
        this.awardLeg();
        return;
      }
    }

    if (this.dartEntries.length === 3) {
      if (this.scoreUpdateMode === 'afterTurn') {
        this.processTurn(this.dartTotal);
      } else {
        this.nextPlayer();
      }
    }
  }

  removeLastDart() {
    if (this.dartEntries.length === 0 || !this.currentPlayer) return;

    const removedDart = this.dartEntries.pop();

    if (!removedDart) return;

    this.currentPlayer.dartsThrown -= 1;
    this.dartMultiplier = 'S';

    this.lastDartCombination = this.dartEntries
      .map(dart => dart.label)
      .join(' ');

    if (this.scoreUpdateMode === 'afterDart') {
      this.currentPlayer.score = this.turnStartScore;
      this.currentPlayer.pointsScored -= removedDart.value;

      for (const dart of this.dartEntries) {
        this.currentPlayer.score -= dart.value;
      }
    }

    this.lastScore = this.dartTotal;
    this.currentPlayer.lastScore = this.dartTotal;
    this.currentPlayer.lastDartCombination = this.lastDartCombination;
  }

  processTurn(score: number) {
    if (!this.currentPlayer) return;

    this.lastScore = score;
    const newScore = this.currentPlayer.score - score;

    if (newScore < 0 || newScore === 1) {
      alert('Prehod. Skore sa nemeni.');
      this.nextPlayer();
    } else if (newScore === 0) {
      this.currentPlayer.pointsScored += score;
      this.currentPlayer.score = 0;
      this.awardLeg();
    } else {
      this.currentPlayer.pointsScored += score;
      this.currentPlayer.score = newScore;
      this.nextPlayer();
    }
  }

  awardLeg() {
    if (!this.currentPlayer) return;

    const player = this.currentPlayer;
    player.legs += 1;

    if (this.setsToWin === 0) {
      if (player.legs >= this.legsToWin) {
        this.finishGame();
        return;
      }
    } else if (player.legs >= this.legsPerSet) {
      player.sets += 1;

      for (const currentPlayer of this.players) {
        currentPlayer.legs = 0;
      }

      if (player.sets >= this.setsToWin) {
        this.finishGame();
        return;
      }
    }

    for (const currentPlayer of this.players) {
      currentPlayer.score = this.startingScore;
    }

    this.lastScore = 0;
    this.lastDartCombination = '';
    this.gameFinished = false;
    this.showFinalResults = false;
    this.clearTurnInput();
  }

  nextPlayer() {
    if (this.players.length === 0) return;

    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    this.clearTurnInput();
  }

  finishGame() {
    this.winner = this.currentPlayer.name;
    this.gameFinished = true;
    this.showFinalResults = false;
  }

  continueGame() {
    this.placements.push({
      name: this.winner,
      place: this.placements.length + 1
    });

    this.players.splice(this.currentPlayerIndex, 1);

    if (this.players.length === 1) {
      this.placements.push({
        name: this.players[0].name,
        place: this.placements.length + 1
      });

      this.showFinalResults = true;
      return;
    }

    this.currentPlayerIndex = 0;
    this.lastScore = 0;
    this.lastDartCombination = '';

    this.gameFinished = false;
    this.showFinalResults = false;
    this.clearTurnInput();
  }

  endGame() {
    this.placements.push({
      name: this.winner,
      place: this.placements.length + 1
    });

    const remainingPlayers = [...this.players]
      .filter(player => player.name !== this.winner)
      .sort((a, b) => a.score - b.score);

    remainingPlayers.forEach(player => {
      this.placements.push({
        name: player.name,
        place: this.placements.length + 1
      });
    });

    this.showFinalResults = true;
  }

  replayGame() {
    const savedGame = localStorage.getItem('currentGame');

    if (savedGame) {
      const settings = JSON.parse(savedGame);
      this.initializeGame(settings);
    }
  }

  clearTurnInput() {
    this.manualInput = '';
    this.dartEntries = [];
    this.dartMultiplier = 'S';

    if (this.currentPlayer) {
      this.turnStartScore = this.currentPlayer.score;
    }
  }

  backToMenu() {
    this.router.navigate(['/home']);
  }
}
