import { AfterViewChecked, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { TranslocoDirective, TranslocoService } from '@jsverse/transloco';
import { AssistantService } from '../../services/assistant.service';
import { SettingsService } from '../../services/settings.service';
import { AssistantMessage } from '../../models/api.models';
import { apiError } from '../../shared/api-error';

interface ChatEntry extends AssistantMessage {
  /** Data the answer used, e.g. ["sales", "inventory"]. */
  sources?: string[];
  error?: boolean;
}

const STORAGE_KEY = 'tv.assistant.chat';

/**
 * "Ask AI": a chat about the restaurant's own data. The conversation lives in this tab only
 * (sessionStorage), and the last few turns are sent along so follow-up questions work.
 */
@Component({
  selector: 'app-assistant',
  standalone: true,
  imports: [CommonModule, FormsModule, TranslocoDirective],
  templateUrl: './assistant.component.html',
  styleUrl: './assistant.component.scss'
})
export class AssistantComponent implements OnInit, OnDestroy, AfterViewChecked {
  @ViewChild('scroller') scroller?: ElementRef<HTMLDivElement>;
  @ViewChild('input') input?: ElementRef<HTMLTextAreaElement>;

  messages: ChatEntry[] = [];
  question = '';
  asking = false;
  questionsLeft: number | null = null;
  restaurantName = '';
  suggestions: string[] = [];

  private scrollPending = false;
  private sub?: Subscription;

  constructor(
    private assistant: AssistantService,
    private settings: SettingsService,
    private transloco: TranslocoService
  ) {}

  ngOnInit(): void {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEY);
      if (saved) this.messages = JSON.parse(saved);
    } catch { /* storage blocked or corrupt: start fresh */ }
    this.scrollPending = true;

    this.settings.getSettings().subscribe({ next: s => this.restaurantName = s.name, error: () => {} });
    this.sub = this.transloco.selectTranslateObject('assistant.suggestions').subscribe(list => {
      this.suggestions = Array.isArray(list) ? list : Object.values(list ?? {});
    });
  }

  ngOnDestroy(): void {
    this.sub?.unsubscribe();
  }

  ngAfterViewChecked(): void {
    if (!this.scrollPending || !this.scroller) return;
    this.scrollPending = false;
    const el = this.scroller.nativeElement;
    el.scrollTop = el.scrollHeight;
  }

  ask(text?: string): void {
    const question = (text ?? this.question).trim();
    if (!question || this.asking) return;
    this.question = '';
    this.messages.push({ role: 'user', content: question });
    this.asking = true;
    this.scrollPending = true;

    // Earlier turns give context for follow-ups ("and yesterday?"); failed answers are left out
    const history = this.messages.filter(m => !m.error).slice(-12).map(m => ({ role: m.role, content: m.content }));
    this.assistant.ask(history, this.transloco.getActiveLang()).subscribe({
      next: res => {
        this.messages.push({ role: 'assistant', content: res.answer, sources: res.sources });
        this.questionsLeft = res.questionsLeftToday;
        this.done();
      },
      error: err => {
        this.messages.push({ role: 'assistant', content: apiError(err, this.transloco.translate('assistant.error')), error: true });
        this.done();
      }
    });
  }

  onKeydown(event: KeyboardEvent): void {
    // Enter sends, Shift+Enter adds a line
    if (event.key === 'Enter' && !event.shiftKey && !event.isComposing) {
      event.preventDefault();
      this.ask();
    }
  }

  newChat(): void {
    this.messages = [];
    this.save();
    this.input?.nativeElement.focus();
  }

  /** Safe HTML for an answer: escaped text with **bold**, "- " bullets and "1. " numbered lists. */
  format(text: string): string {
    const escape = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const inline = (s: string) => escape(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    const out: string[] = [];
    let list: 'ul' | 'ol' | null = null;
    const close = () => { if (list) { out.push(`</${list}>`); list = null; } };

    for (const raw of text.split('\n')) {
      const line = raw.trim();
      const bullet = /^[-•*]\s+(.*)$/.exec(line);
      const numbered = /^\d+[.)]\s+(.*)$/.exec(line);
      if (bullet || numbered) {
        const kind = bullet ? 'ul' : 'ol';
        if (list !== kind) { close(); out.push(`<${kind}>`); list = kind; }
        out.push(`<li>${inline((bullet ?? numbered)![1])}</li>`);
      } else {
        close();
        if (line) out.push(`<p>${inline(line.replace(/^#+\s*/, ''))}</p>`);
      }
    }
    close();
    return out.join('');
  }

  private done(): void {
    this.asking = false;
    this.scrollPending = true;
    this.save();
    setTimeout(() => this.input?.nativeElement.focus());
  }

  private save(): void {
    try { sessionStorage.setItem(STORAGE_KEY, JSON.stringify(this.messages.slice(-40))); } catch { /* storage blocked */ }
  }
}
