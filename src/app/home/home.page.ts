import { NgFor, NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { IonAvatar, IonContent, IonHeader, IonItem, IonLabel, IonList, IonRefresher, IonRefresherContent, IonSearchbar, IonSpinner, IonText, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { finalize } from 'rxjs';

import { DataRecord, DataService } from '../services/data.service';

@Component({
  selector: 'app-home',
  templateUrl: 'home.page.html',
  styleUrls: ['home.page.scss'],
  imports: [NgIf, NgFor, RouterLink, IonHeader, IonToolbar, IonTitle, IonContent, IonSpinner, IonText, IonList, IonItem, IonLabel, IonSearchbar, IonAvatar, IonRefresher, IonRefresherContent],
})
export class HomePage implements OnInit {
  private readonly dataService = inject(DataService);

  items: DataRecord[] = [];
  filteredItems: DataRecord[] = [];
  loading = true;
  errorMessage = '';
  searchTerm = '';

  ngOnInit(): void {
    this.loadItems();
  }

  private loadItems(onDone?: () => void): void {
    this.loading = true;
    this.errorMessage = '';

    this.dataService
      .getItems()
      .pipe(
        finalize(() => {
          this.loading = false;
          onDone?.();
        }),
      )
      .subscribe({
        next: (items) => {
          this.items = items;
          this.applyFilter();
        },
        error: () => {
          this.errorMessage = 'No fue posible cargar los datos desde la API.';
        },
      });
  }

  onRefresh(event: CustomEvent): void {
    this.loadItems(() => {
      event.detail.complete();
    });
  }

  onSearch(event: Event): void {
    const input = event.target as HTMLIonSearchbarElement;
    const query = (input.value ?? '').toString().trim().toLowerCase();

    this.searchTerm = query;
    this.applyFilter();
  }

  private applyFilter(): void {
    const query = this.searchTerm.trim().toLowerCase();
    this.filteredItems = this.items.filter((item) => String(item.name ?? '').toLowerCase().includes(query));
  }

  getItemName(item: DataRecord): string {
    return String(item.name ?? `Elemento ${item.id ?? ''}`).trim();
  }

  getItemLevel(item: DataRecord): string {
    return item.level ? `Level ${item.level}` : 'Level desconocido';
  }

  getItemImage(item: DataRecord): string {
    return String(item.image ?? 'https://ionicframework.com/docs/img/demos/avatar.svg');
  }
}
