import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AiService } from '../../services/ai.service';
import { MenuService } from '../../services/menu.service';
import {
  GeneratePostRequest,
  MarketingPost,
  MarketingStatus,
  MenuItem,
  PaginatedPostsResponse,
  PostContentType,
  PostImageMode,
  PostPlatform
} from '../../models/api.models';
import { apiError } from '../../shared/api-error';

/**
 * AI Post Writer: the owner picks what the post is about (a real dish, an occasion, an offer they type,
 * a real Google review) and the AI writes it. Nothing is published automatically: the owner copies or
 * shares the post from their phone.
 */
@Component({
  selector: 'app-ai-marketing',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './ai-marketing.component.html',
  styleUrl: './ai-marketing.component.scss'
})
export class AiMarketingComponent implements OnInit {
  readonly contentTypes: { key: PostContentType; icon: string; label: string; hint: string }[] = [
    { key: 'dish', icon: '🍛', label: 'A dish', hint: 'Show off one of your dishes' },
    { key: 'festival', icon: '🎉', label: 'Festival / occasion', hint: 'Wishes for Diwali, Eid, weekends…' },
    { key: 'offer', icon: '🏷️', label: 'An offer', hint: 'You type the offer, AI writes the post' },
    { key: 'review', icon: '⭐', label: 'A customer review', hint: 'Quote a real 4–5★ Google review' },
    { key: 'general', icon: '👋', label: 'General', hint: 'Invite people to visit' }
  ];
  readonly platforms: { key: PostPlatform; label: string }[] = [
    { key: 'instagram', label: '📸 Instagram' },
    { key: 'facebook', label: '📘 Facebook' },
    { key: 'whatsapp', label: '💬 WhatsApp' }
  ];
  readonly languages: { key: 'en' | 'hi' | 'gu'; label: string }[] = [
    { key: 'en', label: 'English' },
    { key: 'hi', label: 'हिंदी' },
    { key: 'gu', label: 'ગુજરાતી' }
  ];
  readonly festivalIdeas = ['Diwali', 'Navratri', 'Holi', 'Eid', 'Christmas', 'New Year', 'Raksha Bandhan', 'Weekend'];

  activeTab: 'write' | 'posts' = 'write';
  status?: MarketingStatus;
  dishes: MenuItem[] = [];

  // Form
  form: GeneratePostRequest = { contentType: 'dish', platform: 'instagram', language: 'en', imageMode: 'none' };
  generating = false;
  error = '';

  // Result
  post?: MarketingPost;
  editedText = '';
  copied = false;

  // My posts
  history?: PaginatedPostsResponse;
  historyPage = 1;
  historyLoading = false;
  copiedId = '';

  constructor(private aiService: AiService, private menuService: MenuService) {}

  ngOnInit(): void {
    this.loadStatus();
    this.menuService.getCategories().subscribe({
      next: cats => this.dishes = cats.flatMap(c => c.items ?? []).filter(i => i.isAvailable)
        .sort((a, b) => a.name.localeCompare(b.name)),
      error: () => {}
    });
  }

  loadStatus(): void {
    this.aiService.getStatus().subscribe({ next: s => this.status = s, error: () => {} });
  }

  get selectedDish(): MenuItem | undefined {
    return this.dishes.find(d => d.id === this.form.menuItemId);
  }

  get imagesLeft(): number {
    return this.status ? Math.max(0, this.status.imageLimit - this.status.imagesToday) : 0;
  }

  /** What's still missing before Write can be pressed. */
  get missing(): string {
    switch (this.form.contentType) {
      case 'dish': return this.form.menuItemId ? '' : 'Pick a dish';
      case 'festival': return this.form.festival?.trim() ? '' : 'Type the occasion';
      case 'offer': return this.form.offerDetails?.trim() ? '' : 'Type your offer';
      case 'review': return this.form.reviewId ? '' : 'Pick a review';
      default: return '';
    }
  }

  setType(type: PostContentType): void {
    this.form.contentType = type;
    if (type !== 'dish' && this.form.imageMode === 'dish-photo') this.form.imageMode = 'none';
    this.error = '';
  }

  write(): void {
    if (this.generating || this.missing) return;
    this.generating = true;
    this.error = '';
    const f = this.form;
    const request: GeneratePostRequest = {
      contentType: f.contentType,
      platform: f.platform,
      language: f.language,
      imageMode: f.imageMode === 'dish-photo' && !this.selectedDish?.imageUrl ? 'none' : f.imageMode,
      customPrompt: f.customPrompt?.trim() || undefined,
      menuItemId: f.contentType === 'dish' ? f.menuItemId : undefined,
      festival: f.contentType === 'festival' ? f.festival?.trim() : undefined,
      offerDetails: f.contentType === 'offer' ? f.offerDetails?.trim() : undefined,
      reviewId: f.contentType === 'review' ? f.reviewId : undefined
    };
    this.aiService.generatePost(request).subscribe({
      next: post => {
        this.post = post;
        this.editedText = post.contentText;
        this.generating = false;
        this.loadStatus();
      },
      error: err => {
        this.error = apiError(err, 'Could not write the post. Please try again.');
        this.generating = false;
      }
    });
  }

  /** The text as it will be shared: post + hashtags. */
  fullText(text: string, hashtags: string[]): string {
    return hashtags.length ? `${text}\n\n${hashtags.join(' ')}` : text;
  }

  saveEdit(): void {
    if (!this.post || this.editedText.trim() === this.post.contentText) return;
    this.aiService.updatePost(this.post.id, { contentText: this.editedText }).subscribe({
      next: p => this.post = p,
      error: () => {}
    });
  }

  async copy(text: string, id?: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      if (id) { this.copiedId = id; setTimeout(() => this.copiedId = '', 2000); }
      else { this.copied = true; setTimeout(() => this.copied = false, 2000); }
    } catch { /* clipboard blocked */ }
  }

  /** Phone: the share sheet (with the picture when possible). Desktop: WhatsApp Web. */
  async share(p: MarketingPost, text: string): Promise<void> {
    const full = this.fullText(text, p.hashtags);
    if (navigator.share) {
      try {
        const files = p.imageUrl ? await this.imageFile(p.imageUrl) : [];
        if (files.length && navigator.canShare?.({ files })) await navigator.share({ text: full, files });
        else await navigator.share({ text: full });
        return;
      } catch (e) {
        if ((e as DOMException)?.name === 'AbortError') return;
      }
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(full)}`, '_blank');
  }

  markPosted(p: MarketingPost, posted = true): void {
    this.aiService.updatePost(p.id, { posted }).subscribe({
      next: updated => {
        if (this.post?.id === p.id) this.post = updated;
        if (this.history) this.history.posts = this.history.posts.map(x => x.id === p.id ? updated : x);
      },
      error: () => {}
    });
  }

  // ── My posts ──

  switchTab(tab: 'write' | 'posts'): void {
    this.activeTab = tab;
    if (tab === 'posts') this.loadHistory();
  }

  loadHistory(): void {
    this.historyLoading = true;
    this.aiService.getPostHistory(this.historyPage, 12).subscribe({
      next: h => { this.history = h; this.historyLoading = false; },
      error: () => this.historyLoading = false
    });
  }

  pageChange(page: number): void {
    this.historyPage = page;
    this.loadHistory();
  }

  deletePost(p: MarketingPost): void {
    if (!confirm('Delete this post?')) return;
    this.aiService.deletePost(p.id).subscribe({
      next: () => {
        if (this.post?.id === p.id) this.post = undefined;
        this.loadHistory();
      },
      error: () => {}
    });
  }

  typeLabel(type: string): string {
    return this.contentTypes.find(t => t.key === type)?.label ?? type;
  }

  platformLabel(platform: string): string {
    return this.platforms.find(p => p.key === platform)?.label ?? platform;
  }

  imageModeLabel(mode: PostImageMode): string {
    return mode === 'ai' ? `AI picture (${this.imagesLeft} left today)` : mode === 'dish-photo' ? 'Dish photo' : 'No picture';
  }

  private async imageFile(url: string): Promise<File[]> {
    try {
      const blob = await (await fetch(url)).blob();
      return [new File([blob], 'post.png', { type: blob.type || 'image/png' })];
    } catch {
      return [];
    }
  }
}
