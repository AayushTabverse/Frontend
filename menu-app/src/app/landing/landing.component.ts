import { Component, OnInit, OnDestroy, HostListener, ViewChild, ElementRef } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import {
  Bell, BotMessageSquare, Check, ChefHat, CreditCard, Drumstick, FileSpreadsheet, Flame, Gift, Globe, Languages, LucideAngularModule,
  LucideIconData, Mail, Package, Phone, Soup, QrCode, Receipt, ShieldCheck, Smartphone, Sparkles, UtensilsCrossed, Zap
} from 'lucide-angular';

interface FeatureCard { icon: LucideIconData; title: string; text: string; tag: string; isNew?: boolean; }
interface FeatureGroup { title: string; items: { text: string; isNew?: boolean }[]; }

@Component({
  selector: 'app-landing',
  standalone: true,
  imports: [CommonModule, RouterModule, LucideAngularModule],
  templateUrl: './landing.component.html',
  styleUrls: ['./landing.component.scss']
})
export class LandingComponent implements OnInit, OnDestroy {
  scrolled = false;
  activeFeature = 0;
  currentYear = new Date().getFullYear();
  activePolicy: string | null = null;
  billingCycle: 'monthly' | 'yearly' = 'yearly';

  readonly CheckIcon = Check;
  readonly BellIcon = Bell;
  readonly ChefIcon = ChefHat;
  readonly PhoneIcon = Phone;
  readonly MailIcon = Mail;
  /** Dish pictures in the hero phone mock-up. */
  readonly DrumstickIcon = Drumstick;
  readonly FlameIcon = Flame;
  readonly SoupIcon = Soup;

  readonly whyItems = [
    { icon: Zap, text: 'Go live in minutes' },
    { icon: CreditCard, text: 'No credit card needed' },
    { icon: Smartphone, text: 'Works on any phone or tablet' },
    { icon: ShieldCheck, text: 'Secure and reliable' },
    { icon: Globe, text: 'Your own restaurant website' },
    { icon: Sparkles, text: 'AI built in' }
  ];

  /** The headline features (the cards highlight one after another). */
  readonly features: FeatureCard[] = [
    { icon: QrCode, title: 'QR ordering', tag: 'Ordering',
      text: 'Guests scan, order and track from their phone, no app needed. Ordering can follow your opening hours and only work inside the restaurant.' },
    { icon: UtensilsCrossed, title: 'Waiter app', tag: 'Floor', isNew: true,
      text: 'Best sellers first, big buttons, notes and parcel in one tap. Drag one table onto another to merge tables or seat a second party.' },
    { icon: ChefHat, title: 'Kitchen display and auto KOT', tag: 'Kitchen',
      text: 'Orders reach the kitchen the moment they are placed, and KOTs print on their own at the kitchen printer.' },
    { icon: Receipt, title: 'Billing, split bills and udhaar', tag: 'Billing',
      text: 'GST bills, a separate bill for each party at a shared table, cash, UPI, card or a mix, and udhaar you never lose track of.' },
    { icon: Package, title: 'Inventory with recipes', tag: 'Stock',
      text: 'Stock goes down as dishes sell. Low-stock alerts stay on screen until someone restocks.' },
    { icon: Gift, title: 'Loyalty points', tag: 'Customers', isNew: true,
      text: 'Customers earn points on every bill and use them at the counter. You set the earning, value, expiry and birthday bonus.' },
    { icon: BotMessageSquare, title: 'Ask AI about your business', tag: 'AI', isNew: true,
      text: 'Ask "what sold most today?" or "who owes me money?" and get the answer from your own sales, stock and customer data.' },
    { icon: FileSpreadsheet, title: 'Tally export for your CA', tag: 'Accounting', isNew: true,
      text: 'Daily sales, payments and purchase bills go straight into Tally, so your CA has nothing to retype.' },
    { icon: Languages, title: 'Hindi, Gujarati and English', tag: 'Languages', isNew: true,
      text: 'Waiters and the kitchen use the app in their own language, and dish names are translated automatically.' }
  ];

  readonly featureGroups: FeatureGroup[] = [
    { title: 'On the floor', items: [
      { text: 'Merge, transfer and un-merge tables' },
      { text: 'Call-waiter button on the guest menu' },
      { text: 'Waitlist with self check-in' },
      { text: 'Online table reservations' },
      { text: 'Takeaway counter QR with packing charges', isNew: true },
      { text: 'Walkie-talkie voice messages for staff', isNew: true },
      { text: 'Hotel rooms and room service', isNew: true }
    ] },
    { title: 'Money', items: [
      { text: 'Split payments across cash, UPI and card', isNew: true },
      { text: 'UPI QR with the amount on every bill' },
      { text: 'Discounts with limits for staff' },
      { text: 'Bill history, reprints and corrections' },
      { text: 'Purchase bills and expenses', isNew: true },
      { text: 'Print station for KOTs and bills' }
    ] },
    { title: 'Customers and growth', items: [
      { text: 'Customer list with visits and spending' },
      { text: 'Birthday and welcome bonus points', isNew: true },
      { text: 'Your own website and domain' },
      { text: 'AI post writer for Instagram, Facebook and WhatsApp', isNew: true },
      { text: 'Google reviews with AI-suggested replies', isNew: true },
      { text: 'AR previews of dishes' }
    ] },
    { title: 'Running the place', items: [
      { text: 'Staff roles, logins and attendance' },
      { text: 'Salaries and advances' },
      { text: 'Analytics compared with the previous period' },
      { text: 'Alerts for low stock and waiting tables', isNew: true },
      { text: 'Every screen works on phone, tablet and computer' },
      { text: 'Dark mode' }
    ] }
  ];

  /** Screen recordings in public/demos (made with tools/training-videos). */
  readonly demos = [
    { file: 'qr-ordering', icon: Smartphone, title: 'Guests order by QR', desc: 'Scan, order and track from their own phone', length: '0:50', portrait: true },
    { file: 'waiter-order', icon: UtensilsCrossed, title: 'Waiter takes an order', desc: 'Best sellers first, notes in one tap', length: '1:05', portrait: false },
    { file: 'kitchen-display', icon: ChefHat, title: 'Kitchen display', desc: 'Orders appear live; start and mark ready', length: '0:38', portrait: false },
    { file: 'billing', icon: Receipt, title: 'Bill at the counter', desc: 'Customer, discount, payment, table freed', length: '0:51', portrait: false },
    { file: 'inventory', icon: Package, title: 'Inventory', desc: 'Stock levels, low-stock alerts, restocking', length: '1:27', portrait: false }
  ];
  activeDemo = 0;
  @ViewChild('demoVideo') demoVideo?: ElementRef<HTMLVideoElement>;

  private featureInterval: any;

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolled = window.scrollY > 50;
  }

  ngOnInit(): void {
    this.featureInterval = setInterval(() => {
      this.activeFeature = (this.activeFeature + 1) % this.features.length;
    }, 3000);
  }

  ngOnDestroy(): void {
    if (this.featureInterval) clearInterval(this.featureInterval);
  }

  selectFeature(index: number): void {
    this.activeFeature = index;
  }

  /** Switch the demo and start it (videos are silent, so autoplay is allowed). */
  selectDemo(index: number): void {
    this.activeDemo = index;
    setTimeout(() => this.demoVideo?.nativeElement.play().catch(() => {}));
  }

  scrollTo(id: string): void {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  }

  openPolicy(type: string): void {
    this.activePolicy = type;
    document.body.style.overflow = 'hidden';
  }

  closePolicy(): void {
    this.activePolicy = null;
    document.body.style.overflow = '';
  }

  getPolicyTitle(): string {
    switch (this.activePolicy) {
      case 'privacy': return 'Privacy Policy';
      case 'terms': return 'Terms of Service';
      case 'cookies': return 'Cookie Policy';
      default: return '';
    }
  }
}
