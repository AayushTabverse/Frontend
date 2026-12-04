import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ReviewService } from '../../services/review.service';
import {
  GoogleLocation,
  GoogleReview,
  GoogleReviewSettings,
  GoogleStatus,
  PaginatedReviewsResponse,
  ReviewAnalytics
} from '../../models/api.models';
import { apiError } from '../../shared/api-error';

/**
 * Google reviews: synced from the restaurant's Google Business Profile, tagged by AI, answered with
 * AI-suggested replies that are posted back to Google. The Setup tab walks through connecting.
 */
@Component({
  selector: 'app-reviews',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './reviews.component.html',
  styleUrl: './reviews.component.scss'
})
export class ReviewsComponent implements OnInit {

  // Tabs
  activeTab: 'reviews' | 'analytics' | 'setup' = 'reviews';

  // Reviews List
  reviewsData?: PaginatedReviewsResponse;
  reviewPage = 1;
  sentimentFilter = '';
  unrepliedOnly = false;
  reviewsLoading = false;

  // Reply
  activeReplyId: string | null = null;
  generatingReply = false;
  generatedReply = '';
  editedReply = '';
  postingReply = false;
  replyError = '';

  // Analytics
  analytics?: ReviewAnalytics;
  analyticsLoading = false;

  // Google connection
  status?: GoogleStatus;
  locations: GoogleLocation[] | null = null;
  locationsLoading = false;
  /** Google refused the business lookup (e.g. API access not approved yet). */
  locationsError = '';
  selectedLocationId = '';
  settings: GoogleReviewSettings = { autoSync: true, alertAtOrBelow: 2 };
  busy = '';
  setupError = '';
  setupMessage = '';
  showAdminSteps = false;
  copiedUri = false;

  constructor(
    private reviewService: ReviewService,
    private route: ActivatedRoute,
    private router: Router
  ) {}

  ngOnInit(): void {
    const params = this.route.snapshot.queryParamMap;
    if (params.get('oauth') === 'google') {
      // Back from Google's sign-in page
      this.activeTab = 'setup';
      const code = params.get('code');
      this.router.navigate([], { queryParams: {}, replaceUrl: true });
      if (code) this.finishConnect(code, params.get('state'));
      else this.setupError = 'Google sign-in was cancelled.';
    }
    this.loadStatus(!params.get('oauth'));
    this.loadReviews();
    this.loadAnalytics();
  }

  /** Ready to show reviews: connected and a business picked. */
  get ready(): boolean {
    return !!this.status?.connected && !!this.status.locationId;
  }

  loadStatus(openSetupIfNeeded = false): void {
    this.reviewService.getGoogleStatus().subscribe({
      next: s => {
        this.status = s;
        this.settings = { ...s.settings };
        if (openSetupIfNeeded && !this.ready && !this.reviewsData?.totalCount) this.activeTab = 'setup';
        if (s.connected && !s.locationId && this.locations === null) this.loadLocations();
      },
      error: () => {}
    });
  }

  // ── Google setup ──

  connect(): void {
    this.busy = 'connect';
    this.setupError = '';
    this.reviewService.getGoogleAuthUrl().subscribe({
      // Same tab (a popup would start without this tab's sign-in)
      next: url => window.location.href = url,
      error: err => { this.busy = ''; this.setupError = apiError(err, 'Could not start Google sign-in.'); }
    });
  }

  private finishConnect(code: string, state: string | null): void {
    this.busy = 'connect';
    this.reviewService.connectGoogle(code, state).subscribe({
      next: s => {
        this.busy = '';
        this.status = s;
        this.settings = { ...s.settings };
        this.setupMessage = 'Google connected. Now pick your business.';
        this.loadLocations();
      },
      error: err => { this.busy = ''; this.setupError = apiError(err, 'Could not connect Google.'); }
    });
  }

  loadLocations(): void {
    this.locationsLoading = true;
    this.locationsError = '';
    this.setupError = '';
    this.reviewService.getLocations().subscribe({
      next: list => {
        this.locations = list;
        this.locationsLoading = false;
        this.selectedLocationId = this.status?.locationId ?? (list.length === 1 ? list[0].id : '');
      },
      error: err => {
        // Not "no businesses": Google refused, so say why (shown in step 3)
        this.locations = [];
        this.locationsLoading = false;
        this.locationsError = apiError(err, 'Could not load your businesses from Google.');
        this.loadStatus();
      }
    });
  }

  saveLocation(): void {
    const location = this.locations?.find(l => l.id === this.selectedLocationId);
    if (!location) return;
    this.busy = 'location';
    this.setupError = '';
    this.reviewService.selectLocation(location).subscribe({
      next: s => {
        this.busy = '';
        this.status = s;
        this.locations = null;
        this.setupMessage = `Connected to ${location.name}. Reviews are synced.`;
        this.reloadData();
      },
      error: err => { this.busy = ''; this.setupError = apiError(err, 'Could not use this business.'); this.loadStatus(); }
    });
  }

  saveSettings(): void {
    this.busy = 'settings';
    this.reviewService.updateSettings(this.settings).subscribe({
      next: s => { this.busy = ''; this.status = s; this.setupMessage = 'Settings saved.'; },
      error: err => { this.busy = ''; this.setupError = apiError(err, 'Could not save settings.'); }
    });
  }

  syncNow(): void {
    this.busy = 'sync';
    this.setupError = '';
    this.reviewService.sync().subscribe({
      next: r => {
        this.busy = '';
        this.setupMessage = r.added ? `${r.added} new review${r.added === 1 ? '' : 's'} synced.` : 'Up to date: no new reviews.';
        setTimeout(() => this.setupMessage = '', 4000);
        this.loadStatus();
        this.reloadData();
      },
      error: err => { this.busy = ''; this.setupError = apiError(err, 'Sync failed.'); this.loadStatus(); }
    });
  }

  disconnect(): void {
    if (!confirm('Disconnect Google? Synced reviews stay here, but new ones stop coming in and replies won\'t reach Google.')) return;
    this.busy = 'disconnect';
    this.reviewService.disconnect().subscribe({
      next: () => { this.busy = ''; this.locations = null; this.loadStatus(); },
      error: () => this.busy = ''
    });
  }

  changeBusiness(): void {
    this.loadLocations();
  }

  async copyRedirectUri(): Promise<void> {
    try {
      await navigator.clipboard.writeText(this.status?.redirectUri ?? '');
      this.copiedUri = true;
      setTimeout(() => this.copiedUri = false, 2000);
    } catch { /* clipboard blocked */ }
  }

  private reloadData(): void {
    this.reviewPage = 1;
    this.loadReviews();
    this.loadAnalytics();
  }

  // ── Reviews ──
  loadReviews(): void {
    this.reviewsLoading = true;
    this.reviewService.getReviews(this.reviewPage, 15, { sentiment: this.sentimentFilter || undefined, unreplied: this.unrepliedOnly }).subscribe({
      next: (data) => {
        this.reviewsData = data;
        this.reviewsLoading = false;
      },
      error: () => this.reviewsLoading = false
    });
  }

  filterBySentiment(sentiment: string, unreplied = false): void {
    this.sentimentFilter = sentiment;
    this.unrepliedOnly = unreplied;
    this.reviewPage = 1;
    this.loadReviews();
  }

  pageChange(page: number): void {
    this.reviewPage = page;
    this.loadReviews();
  }

  // ── Reply ──
  openReply(review: GoogleReview): void {
    this.activeReplyId = review.id;
    this.replyError = '';
    this.generatedReply = '';
    this.editedReply = review.replyText || '';
  }

  cancelReply(): void {
    this.activeReplyId = null;
    this.generatedReply = '';
    this.editedReply = '';
  }

  generateReply(reviewId: string): void {
    this.generatingReply = true;
    this.replyError = '';
    this.reviewService.generateReply(reviewId).subscribe({
      next: (reply) => {
        this.generatedReply = reply;
        this.editedReply = reply;
        this.generatingReply = false;
      },
      error: err => { this.generatingReply = false; this.replyError = apiError(err, 'Could not suggest a reply.'); }
    });
  }

  postReply(reviewId: string): void {
    if (!this.editedReply.trim()) return;
    this.postingReply = true;
    this.reviewService.postReply(reviewId, this.editedReply).subscribe({
      next: (updated) => {
        // Update the review in the list
        if (this.reviewsData) {
          const idx = this.reviewsData.reviews.findIndex(r => r.id === reviewId);
          if (idx >= 0) this.reviewsData.reviews[idx] = updated;
        }
        this.postingReply = false;
        // Keep the editor open if Google refused it, so the owner sees why
        if (updated.replyOnGoogle || !this.ready) this.activeReplyId = null;
        else this.replyError = updated.replyError ?? 'Saved here, but Google did not accept the reply.';
      },
      error: err => { this.postingReply = false; this.replyError = apiError(err, 'Could not save the reply.'); }
    });
  }

  // ── Analytics ──
  loadAnalytics(): void {
    this.analyticsLoading = true;
    this.reviewService.getReviewAnalytics().subscribe({
      next: (data) => {
        this.analytics = data;
        this.analyticsLoading = false;
      },
      error: () => this.analyticsLoading = false
    });
  }

  // ── Helpers ──
  getStars(rating: number): string {
    return '⭐'.repeat(rating) + '☆'.repeat(5 - rating);
  }

  getSentimentIcon(sentiment: string | undefined): string {
    switch (sentiment) {
      case 'Positive': return '😊';
      case 'Neutral': return '😐';
      case 'Negative': return '😞';
      default: return '❓';
    }
  }

  getSentimentClass(sentiment: string | undefined): string {
    switch (sentiment) {
      case 'Positive': return 'sentiment-positive';
      case 'Neutral': return 'sentiment-neutral';
      case 'Negative': return 'sentiment-negative';
      default: return '';
    }
  }

  getRatingBarWidth(rating: number): number {
    if (!this.analytics || this.analytics.totalReviews === 0) return 0;
    return ((this.analytics.ratingDistribution[rating] || 0) / this.analytics.totalReviews) * 100;
  }

  switchTab(tab: 'reviews' | 'analytics' | 'setup'): void {
    this.activeTab = tab;
  }
}
