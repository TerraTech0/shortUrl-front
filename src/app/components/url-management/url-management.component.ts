import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { UrlShortenerService, ShortUrl } from '../../services/url-shortener.service';

@Component({
  selector: 'app-url-management',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './url-management.component.html',
  styleUrl: './url-management.component.css'
})
export class UrlManagementComponent implements OnInit {
  urls = signal<ShortUrl[]>([]);
  isLoading = signal(false);
  errorMessage = signal('');
  searchTerm = signal('');
  sortBy = signal<'createdAt' | 'clickCount' | 'originalUrl'>('createdAt');
  sortOrder = signal<'asc' | 'desc'>('desc');
  selectedUrls = signal<Set<string>>(new Set());
  showDeleteConfirm = signal(false);
  urlToDelete = signal<ShortUrl | null>(null);

  constructor(private urlShortenerService: UrlShortenerService) {}

  ngOnInit(): void {
    this.loadUrls();
  }

  loadUrls(): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    this.urlShortenerService.getUrls().subscribe({
      next: (urls) => {
        this.urls.set(urls);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load URLs');
        this.isLoading.set(false);
        console.error('Error loading URLs:', error);
      }
    });
  }

  get filteredUrls(): ShortUrl[] {
    let filtered = this.urls().filter(url => 
      url.originalUrl.toLowerCase().includes(this.searchTerm().toLowerCase()) ||
      url.shortCode.toLowerCase().includes(this.searchTerm().toLowerCase())
    );

    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (this.sortBy()) {
        case 'createdAt':
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case 'clickCount':
          aValue = a.clickCount;
          bValue = b.clickCount;
          break;
        case 'originalUrl':
          aValue = a.originalUrl.toLowerCase();
          bValue = b.originalUrl.toLowerCase();
          break;
      }

      if (this.sortOrder() === 'asc') {
        return aValue > bValue ? 1 : -1;
      } else {
        return aValue < bValue ? 1 : -1;
      }
    });

    return filtered;
  }

  copyToClipboard(text: string): void {
    navigator.clipboard.writeText(text).then(() => {
      // Could show a toast notification here
    }).catch(() => {
      this.errorMessage.set('Failed to copy to clipboard');
    });
  }

  toggleUrlSelection(urlId: string): void {
    const selected = new Set(this.selectedUrls());
    if (selected.has(urlId)) {
      selected.delete(urlId);
    } else {
      selected.add(urlId);
    }
    this.selectedUrls.set(selected);
  }

  selectAll(): void {
    const allIds = this.filteredUrls.map(url => url.id);
    this.selectedUrls.set(new Set(allIds));
  }

  deselectAll(): void {
    this.selectedUrls.set(new Set());
  }

  deleteUrl(url: ShortUrl): void {
    this.urlToDelete.set(url);
    this.showDeleteConfirm.set(true);
  }

  confirmDelete(): void {
    const url = this.urlToDelete();
    if (!url) return;

    this.urlShortenerService.deleteUrl(url.id).subscribe({
      next: (response) => {
        if (response.success) {
          this.showDeleteConfirm.set(false);
          this.urlToDelete.set(null);
          this.loadUrls(); // Refresh the list
        } else {
          this.errorMessage.set(response.error || 'Failed to delete URL');
        }
      },
      error: (error) => {
        this.errorMessage.set('Failed to delete URL');
        console.error('Error deleting URL:', error);
      }
    });
  }

  cancelDelete(): void {
    this.showDeleteConfirm.set(false);
    this.urlToDelete.set(null);
  }

  toggleUrlStatus(url: ShortUrl): void {
    const updates = { isActive: !url.isActive };
    
    this.urlShortenerService.updateUrl(url.id, updates).subscribe({
      next: (response) => {
        if (response.success) {
          this.loadUrls(); // Refresh the list
        } else {
          this.errorMessage.set(response.error || 'Failed to update URL');
        }
      },
      error: (error) => {
        this.errorMessage.set('Failed to update URL');
        console.error('Error updating URL:', error);
      }
    });
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  getStatusClass(isActive: boolean): string {
    return isActive ? 'status-active' : 'status-inactive';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }
}