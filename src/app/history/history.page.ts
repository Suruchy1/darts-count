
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
  selector: 'app-history',
  templateUrl: './history.page.html',
  styleUrls: ['./history.page.scss'],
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
export class HistoryPage {
  matches: any[] = [];
  selectedMatch: any = null;
  expandedLegs = new Set<number>();

  constructor(
    private router: Router,
    private changeDetector: ChangeDetectorRef
  ) {}

  ionViewWillEnter() {
    this.loadHistory();
    this.selectedMatch = null;
    this.expandedLegs.clear();
    this.changeDetector.detectChanges();
  }

  loadHistory() {
    const savedHistory = localStorage.getItem('matchHistory');
    this.matches = savedHistory ? JSON.parse(savedHistory) : [];
  }

  openMatch(match: any) {
    this.selectedMatch = match;
    this.expandedLegs.clear();
  }

  backToList() {
    this.selectedMatch = null;
    this.expandedLegs.clear();
  }

  backToMenu() {
    this.router.navigate(['/home']);
  }

  toggleLeg(index: number) {
    if (this.expandedLegs.has(index)) {
      this.expandedLegs.delete(index);
    } else {
      this.expandedLegs.add(index);
    }
  }

  isLegExpanded(index: number): boolean {
    return this.expandedLegs.has(index);
  }

  getLegGroups(events: any[]): any[] {
    const groups: any[] = [];

    let currentLeg = {
      number: 1,
      events: [] as any[],
      winner: ''
    };

    for (const event of events || []) {
      if (event.type === 'set') {
        if (groups.length > 0) {
          groups[groups.length - 1].events.push(event);
        } else {
          currentLeg.events.push(event);
        }
        continue;
      }

      currentLeg.events.push(event);

      if (event.type === 'leg') {
        currentLeg.winner = event.player;
        groups.push(currentLeg);

        currentLeg = {
          number: groups.length + 1,
          events: [],
          winner: ''
        };
      }
    }

    if (currentLeg.events.length > 0) {
      groups.push(currentLeg);
    }

    return groups;
  }

  formatThrows(event: any): string {
    if (event.manual) {
      return 'Manuálne zadanie';
    }

    if (!event.throws || event.throws.length === 0) {
      return 'Bez zaznamenaných šípok';
    }

    return event.throws.map((dart: any) => dart.label).join(' · ');
  }
}
