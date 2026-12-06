
import { Component, ChangeDetectorRef, ElementRef, ViewChild } from '@angular/core';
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
  @ViewChild('scoreArea') scoreArea?: ElementRef<HTMLElement>;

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

  matchEvents: any[] = [];
  originalPlayerNames: string[] = [];
  historySaved = false;

  turnUndoHistory: any[] = [];
  pendingTurnSnapshot: any = null;

  constructor(
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {}

  get orderedPlayers() {
    return this.players;
  }

  get currentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  get dartTotal(): number {
    return this.dartEntries.reduce((total, dart) => total + dart.value, 0);
  }

  get canUndo(): boolean {
    return this.dartEntries.length > 0 || this.turnUndoHistory.length > 0;
  }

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

    this.originalPlayerNames = [...settings.playerNames];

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

    this.matchEvents = [];
    this.historySaved = false;
    this.turnUndoHistory = [];
    this.pendingTurnSnapshot = null;

    this.scrollPlayersToTop();
  }

  getAverage(player: { dartsThrown: number; pointsScored: number }): string {
    if (player.dartsThrown === 0) return '0.00';

    return ((player.pointsScored / player.dartsThrown) * 3).toFixed(2);
  }

  scrollPlayersToTop() {
    if (this.scoreArea) {
      this.scoreArea.nativeElement.scrollTop = 0;
    }
  }

  openSettings() {
    this.router.navigate(['/settings'], {
      queryParams: { returnTo: '/play' }
    });
  }

  beginTurnSnapshot() {
    if (this.pendingTurnSnapshot) return;

    this.pendingTurnSnapshot = {
      players: JSON.parse(JSON.stringify(this.players)),
      currentPlayerIndex: this.currentPlayerIndex,
      matchEvents: JSON.parse(JSON.stringify(this.matchEvents)),
      gameFinished: this.gameFinished,
      showFinalResults: this.showFinalResults,
      winner: this.winner,
      placements: JSON.parse(JSON.stringify(this.placements)),
      historySaved: this.historySaved,
      lastScore: this.lastScore,
      lastDartCombination: this.lastDartCombination
    };
  }

  commitTurnSnapshot() {
    if (!this.pendingTurnSnapshot) return;

    this.turnUndoHistory.push(this.pendingTurnSnapshot);
    this.pendingTurnSnapshot = null;
  }

  undoPreviousTurn() {
    if (this.turnUndoHistory.length === 0) {
      alert('Nie je sa kam vratit.');
      return;
    }

    const snapshot = this.turnUndoHistory.pop();

    this.players = snapshot.players;
    this.currentPlayerIndex = snapshot.currentPlayerIndex;
    this.matchEvents = snapshot.matchEvents;
    this.gameFinished = snapshot.gameFinished;
    this.showFinalResults = snapshot.showFinalResults;
    this.winner = snapshot.winner;
    this.placements = snapshot.placements;
    this.historySaved = snapshot.historySaved;
    this.lastScore = snapshot.lastScore;
    this.lastDartCombination = snapshot.lastDartCombination;

    this.pendingTurnSnapshot = null;
    this.clearTurnInput();
    this.scrollPlayersToTop();
    this.changeDetector.detectChanges();
  }

  addNumber(number: number) {
    this.manualInput += number.toString();
  }

  deleteNumber() {
    this.manualInput = this.manualInput.slice(0, -1);
  }

  manualBack() {
    if (this.manualInput.length > 0) {
      this.deleteNumber();
    } else {
      this.undoPreviousTurn();
    }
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

    this.beginTurnSnapshot();

    this.currentPlayer.lastScore = score;
    this.currentPlayer.lastDartCombination = '';
    this.currentPlayer.dartsThrown += 3;

    this.lastDartCombination = '';
    this.processTurn(score);
  }

  setMultiplier(multiplier: 'S' | 'D' | 'T') {
    this.dartMultiplier = multiplier;
  }

  lastDartIsDouble(): boolean {
    if (this.dartEntries.length === 0) return false;

    return this.dartEntries[this.dartEntries.length - 1].label.startsWith('D');
  }

  selectDartNumber(number: number) {
    if (this.dartEntries.length >= 3 || this.gameFinished || !this.currentPlayer) return;
    if (number === 25 && this.dartMultiplier === 'T') return;

    if (this.dartEntries.length === 0) {
      this.beginTurnSnapshot();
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

    const newScore = this.turnStartScore - this.dartTotal;
    const invalidCheckout = newScore === 0 && !this.lastDartIsDouble();

    if (this.scoreUpdateMode === 'afterDart') {
      if (newScore < 0 || newScore === 1 || invalidCheckout) {
        this.currentPlayer.score = this.turnStartScore;
        this.currentPlayer.pointsScored -= this.dartTotal;
        this.currentPlayer.dartsThrown -= this.dartEntries.length;

        this.commitTurnSnapshot();
        this.recordTurn(this.dartTotal, this.turnStartScore, this.turnStartScore, true);

        alert(
          invalidCheckout
            ? 'Na ukoncenie legu musis hodit double. Prehod.'
            : 'Prehod. Skore sa vracia na povodnu hodnotu.'
        );

        this.nextPlayer();
        return;
      }

      this.currentPlayer.score = newScore;
      this.currentPlayer.pointsScored += value;

      if (newScore === 0) {
        this.commitTurnSnapshot();
        this.recordTurn(this.dartTotal, this.turnStartScore, 0, false);
        this.awardLeg();
        return;
      }
    }

    if (this.scoreUpdateMode === 'afterTurn' && newScore === 0) {
      this.processTurn(this.dartTotal);
      return;
    }

    if (this.dartEntries.length === 3) {
      if (this.scoreUpdateMode === 'afterTurn') {
        this.processTurn(this.dartTotal);
      } else {
        this.commitTurnSnapshot();
        this.recordTurn(
          this.dartTotal,
          this.turnStartScore,
          this.currentPlayer.score,
          false
        );
        this.nextPlayer();
      }
    }
  }

  removeLastDart() {
    if (this.dartEntries.length === 0) {
      this.undoPreviousTurn();
      return;
    }

    if (!this.currentPlayer) return;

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

    if (this.dartEntries.length === 0) {
      this.pendingTurnSnapshot = null;
    }
  }

  recordTurn(score: number, scoreBefore: number, scoreAfter: number, bust: boolean) {
    if (!this.currentPlayer) return;

    const throws = this.dartEntries.map(dart => ({
      label: dart.label,
      value: dart.value
    }));

    this.matchEvents.push({
      type: 'turn',
      player: this.currentPlayer.name,
      score,
      scoreBefore,
      scoreAfter,
      bust,
      manual: this.gameMode === 'manual',
      throws
    });
  }

  processTurn(score: number) {
    if (!this.currentPlayer) return;

    this.commitTurnSnapshot();
    this.lastScore = score;

    const beforeScore = this.currentPlayer.score;
    const newScore = beforeScore - score;
    const invalidCheckout =
      newScore === 0 &&
      this.gameMode === 'dart' &&
      !this.lastDartIsDouble();

    if (newScore < 0 || newScore === 1 || invalidCheckout) {
      this.recordTurn(score, beforeScore, beforeScore, true);

      alert(
        invalidCheckout
          ? 'Na ukoncenie legu musis hodit double. Prehod.'
          : 'Prehod. Skore sa nemeni.'
      );

      this.nextPlayer();
    } else if (newScore === 0) {
      this.currentPlayer.pointsScored += score;
      this.currentPlayer.score = 0;

      this.recordTurn(score, beforeScore, 0, false);
      this.awardLeg();
    } else {
      this.currentPlayer.pointsScored += score;
      this.currentPlayer.score = newScore;

      this.recordTurn(score, beforeScore, newScore, false);
      this.nextPlayer();
    }
  }

  awardLeg() {
    if (!this.currentPlayer) return;

    const player = this.currentPlayer;
    const winnerIndex = this.currentPlayerIndex;

    player.legs += 1;

    this.matchEvents.push({
      type: 'leg',
      player: player.name,
      legs: player.legs,
      sets: player.sets
    });

    if (this.setsToWin === 0) {
      if (player.legs >= this.legsToWin) {
        this.finishGame();
        return;
      }
    } else if (player.legs >= this.legsPerSet) {
      player.sets += 1;

      this.matchEvents.push({
        type: 'set',
        player: player.name,
        sets: player.sets
      });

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

    this.currentPlayerIndex = (winnerIndex + 1) % this.players.length;

    this.lastScore = 0;
    this.lastDartCombination = '';
    this.gameFinished = false;
    this.showFinalResults = false;

    this.clearTurnInput();
    this.scrollPlayersToTop();
  }

  nextPlayer() {
    if (this.players.length === 0) return;

    this.currentPlayerIndex = (this.currentPlayerIndex + 1) % this.players.length;
    this.clearTurnInput();
    this.scrollPlayersToTop();
  }

  finishGame() {
    this.winner = this.currentPlayer.name;
    this.gameFinished = true;
    this.showFinalResults = false;

    if (this.originalPlayerNames.length === 1) {
      this.placements = [{ name: this.winner, place: 1 }];
      this.saveMatchToHistory();
    }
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
      this.saveMatchToHistory();
      return;
    }

    this.currentPlayerIndex = 0;
    this.lastScore = 0;
    this.lastDartCombination = '';

    this.gameFinished = false;
    this.showFinalResults = false;
    this.clearTurnInput();
    this.scrollPlayersToTop();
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
    this.saveMatchToHistory();
  }

  saveMatchToHistory() {
    if (this.historySaved) return;

    const savedHistory = localStorage.getItem('matchHistory');
    const history = savedHistory ? JSON.parse(savedHistory) : [];

    const match = {
      id: this.loadedGameId || 'match-' + Date.now(),
      startingScore: this.startingScore,
      gameMode: this.gameMode,
      legsToWin: this.legsToWin,
      setsToWin: this.setsToWin,
      legsPerSet: this.legsPerSet,
      players: this.originalPlayerNames,
      placements: this.placements,
      events: this.matchEvents
    };

    history.unshift(match);
    localStorage.setItem('matchHistory', JSON.stringify(history));

    this.historySaved = true;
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
    this.pendingTurnSnapshot = null;

    if (this.currentPlayer) {
      this.turnStartScore = this.currentPlayer.score;
    }
  }

  backToMenu() {
    this.router.navigate(['/home']);
  }
}
