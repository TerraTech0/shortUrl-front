import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute } from '@angular/router';
import { UrlShortenerService, ShortUrl, UrlAnalytics } from '../../services/url-shortener.service';

@Component({
  selector: 'app-url-analytics',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './url-analytics.component.html',
  styleUrl: './url-analytics.component.css'
})
export class UrlAnalyticsComponent implements OnInit {
  url = signal<ShortUrl | null>(null);
  analytics = signal<UrlAnalytics | null>(null);
  isLoading = signal(false);
  errorMessage = signal('');
  selectedTimeRange = signal<'7d' | '30d' | '90d' | '1y'>('30d');

  constructor(
    private urlShortenerService: UrlShortenerService,
    private route: ActivatedRoute
  ) {}

  ngOnInit(): void {
    const urlId = this.route.snapshot.paramMap.get('id');
    if (urlId) {
      this.loadUrlAndAnalytics(urlId);
    }
  }

  loadUrlAndAnalytics(urlId: string): void {
    this.isLoading.set(true);
    this.errorMessage.set('');

    // Load URL details
    this.urlShortenerService.getUrlById(urlId).subscribe({
      next: (url) => {
        if (url) {
          this.url.set(url);
          this.loadAnalytics(urlId);
        } else {
          this.errorMessage.set('URL not found');
          this.isLoading.set(false);
        }
      },
      error: (error) => {
        this.errorMessage.set('Failed to load URL');
        this.isLoading.set(false);
        console.error('Error loading URL:', error);
      }
    });
  }

  loadAnalytics(urlId: string): void {
    this.urlShortenerService.getUrlAnalytics(urlId).subscribe({
      next: (analytics) => {
        this.analytics.set(analytics);
        this.isLoading.set(false);
      },
      error: (error) => {
        this.errorMessage.set('Failed to load analytics');
        this.isLoading.set(false);
        console.error('Error loading analytics:', error);
      }
    });
  }

  onTimeRangeChange(timeRange: '7d' | '30d' | '90d' | '1y'): void {
    this.selectedTimeRange.set(timeRange);
    const url = this.url();
    if (url) {
      this.loadAnalytics(url.id);
    }
  }

  formatDate(date: Date | string): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatNumber(num: number): string {
    return new Intl.NumberFormat('en-US').format(num);
  }

  getTotalClicks(): number {
    const analytics = this.analytics();
    return analytics?.totalClicks || 0;
  }

  getClicksByDate(): { date: string; clicks: number }[] {
    const analytics = this.analytics();
    return analytics?.clicksByDate || [];
  }

  getClicksByCountry(): { country: string; clicks: number }[] {
    const analytics = this.analytics();
    return analytics?.clicksByCountry || [];
  }

  getClicksByReferrer(): { referrer: string; clicks: number }[] {
    const analytics = this.analytics();
    return analytics?.clicksByReferrer || [];
  }

  getLastClickedAt(): Date | null {
    const analytics = this.analytics();
    return analytics?.lastClickedAt || null;
  }

  getTopCountry(): string {
    const countries = this.getClicksByCountry();
    if (countries.length === 0) return 'N/A';
    return countries[0].country;
  }

  getTopReferrer(): string {
    const referrers = this.getClicksByReferrer();
    if (referrers.length === 0) return 'Direct';
    return referrers[0].referrer;
  }

  getAverageClicksPerDay(): number {
    const clicksByDate = this.getClicksByDate();
    if (clicksByDate.length === 0) return 0;
    
    const totalClicks = clicksByDate.reduce((sum, item) => sum + item.clicks, 0);
    return Math.round(totalClicks / clicksByDate.length);
  }

  getPeakDay(): { date: string; clicks: number } | null {
    const clicksByDate = this.getClicksByDate();
    if (clicksByDate.length === 0) return null;
    
    return clicksByDate.reduce((peak, current) => 
      current.clicks > peak.clicks ? current : peak
    );
  }

  getBarHeight(clicks: number): number {
    const maxClicks = Math.max(...this.getClicksByDate().map(item => item.clicks));
    return maxClicks > 0 ? (clicks / maxClicks) * 100 : 0;
  }

  getCountryBarWidth(clicks: number): number {
    const maxClicks = Math.max(...this.getClicksByCountry().map(item => item.clicks));
    return maxClicks > 0 ? (clicks / maxClicks) * 100 : 0;
  }

  getReferrerBarWidth(clicks: number): number {
    const maxClicks = Math.max(...this.getClicksByReferrer().map(item => item.clicks));
    return maxClicks > 0 ? (clicks / maxClicks) * 100 : 0;
  }
}