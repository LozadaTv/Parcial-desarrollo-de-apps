import { NgIf } from '@angular/common';
import { Component, OnInit, inject } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { IonBackButton, IonButtons, IonCard, IonCardContent, IonContent, IonHeader, IonSpinner, IonText, IonTitle, IonToolbar } from '@ionic/angular/standalone';
import { finalize } from 'rxjs';

import { DataRecord, DataService } from '../services/data.service';

@Component({
  selector: 'app-detail',
  templateUrl: 'detail.page.html',
  styleUrls: ['detail.page.scss'],
  imports: [NgIf, IonHeader, IonToolbar, IonTitle, IonButtons, IonBackButton, IonContent, IonCard, IonCardContent, IonSpinner, IonText],
})
export class DetailPage implements OnInit {
  private readonly route = inject(ActivatedRoute);
  private readonly dataService = inject(DataService);

  item: DataRecord | null = null;
  routeName = '';
  loading = true;
  errorMessage = '';

  ngOnInit(): void {
    this.loadDetail();
  }

  private loadDetail(): void {
    const id = this.route.snapshot.paramMap.get('id');
    this.routeName = this.route.snapshot.paramMap.get('name') ?? '';

    if (!id) {
      this.loading = false;
      this.errorMessage = 'No se recibió un identificador válido para el detalle.';
      return;
    }

    this.loading = true;
    this.errorMessage = '';

    this.dataService
      .getItemById(id)
      .pipe(finalize(() => (this.loading = false)))
      .subscribe({
        next: (item) => {
          this.item = item;
        },
        error: () => {
          this.errorMessage = 'No fue posible cargar el detalle del Digimon.';
        },
      });
  }

  getItemName(): string {
    return String(this.item?.name ?? this.routeName ?? 'Digimon').trim();
  }

  getItemId(): string {
    return String(this.item?.id ?? 'N/A');
  }

  getItemLevel(): string {
    return this.item?.level ? `Level ${this.item.level}` : 'Level desconocido';
  }

  getItemImage(): string {
    return String(this.item?.image ?? 'https://ionicframework.com/docs/img/demos/avatar.svg');
  }
}
