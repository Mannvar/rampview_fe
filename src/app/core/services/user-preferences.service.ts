import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface QuickAccessCard {
  id: string;
  title: string;
  description: string;
  icon: string;
  route: string;
  position: number;
  category: string;
  isVisible: boolean;
}

export interface UserPreferences {
  quickAccessCards: QuickAccessCard[];
  lastUpdated: Date;
}

@Injectable({
  providedIn: 'root'
})
export class UserPreferencesService {
  private readonly STORAGE_KEY = 'rampview_user_preferences';
  private readonly MAX_CARDS = 12;
  
  private preferencesSubject = new BehaviorSubject<UserPreferences | null>(null);
  public preferences$: Observable<UserPreferences | null> = this.preferencesSubject.asObservable();

  constructor() {
    this.loadPreferences();
  }

  /**
   * Load user preferences from localStorage
   */
  private loadPreferences(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const preferences = JSON.parse(stored);
        preferences.lastUpdated = new Date(preferences.lastUpdated);
        this.preferencesSubject.next(preferences);
      }
    } catch (error) {
      console.error('Error loading user preferences:', error);
      this.preferencesSubject.next(null);
    }
  }

  /**
   * Get current user preferences
   */
  getPreferences(): UserPreferences | null {
    return this.preferencesSubject.value;
  }

  /**
   * Get quick access cards (max 12)
   */
  getQuickAccessCards(): QuickAccessCard[] {
    const preferences = this.getPreferences();
    if (!preferences || !preferences.quickAccessCards) {
      return [];
    }
    
    return preferences.quickAccessCards
      .filter(card => card.isVisible)
      .sort((a, b) => a.position - b.position)
      .slice(0, this.MAX_CARDS);
  }

  /**
   * Save quick access card configuration
   */
  saveQuickAccessCards(cards: QuickAccessCard[]): void {
    const preferences: UserPreferences = {
      quickAccessCards: cards.slice(0, this.MAX_CARDS),
      lastUpdated: new Date()
    };

    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(preferences));
      this.preferencesSubject.next(preferences);
    } catch (error) {
      console.error('Error saving user preferences:', error);
    }
  }

  /**
   * Update a single card
   */
  updateCard(cardId: string, updates: Partial<QuickAccessCard>): void {
    const preferences = this.getPreferences();
    if (!preferences) return;

    const cardIndex = preferences.quickAccessCards.findIndex(c => c.id === cardId);
    if (cardIndex >= 0) {
      preferences.quickAccessCards[cardIndex] = {
        ...preferences.quickAccessCards[cardIndex],
        ...updates
      };
      this.saveQuickAccessCards(preferences.quickAccessCards);
    }
  }

  /**
   * Reorder cards based on new positions
   */
  reorderCards(cardIds: string[]): void {
    const preferences = this.getPreferences();
    if (!preferences) return;

    const reorderedCards = cardIds.map((id, index) => {
      const card = preferences.quickAccessCards.find(c => c.id === id);
      return card ? { ...card, position: index } : null;
    }).filter((card): card is QuickAccessCard => card !== null);

    this.saveQuickAccessCards(reorderedCards);
  }

  /**
   * Add a new card to quick access
   */
  addCard(card: Omit<QuickAccessCard, 'position'>): void {
    const preferences = this.getPreferences();
    const currentCards = preferences?.quickAccessCards || [];

    if (currentCards.length >= this.MAX_CARDS) {
      console.warn('Maximum number of quick access cards reached');
      return;
    }

    const newCard: QuickAccessCard = {
      ...card,
      position: currentCards.length
    };

    this.saveQuickAccessCards([...currentCards, newCard]);
  }

  /**
   * Remove a card from quick access
   */
  removeCard(cardId: string): void {
    const preferences = this.getPreferences();
    if (!preferences) return;

    const updatedCards = preferences.quickAccessCards
      .filter(c => c.id !== cardId)
      .map((card, index) => ({ ...card, position: index }));

    this.saveQuickAccessCards(updatedCards);
  }

  /**
   * Toggle card visibility
   */
  toggleCardVisibility(cardId: string): void {
    const preferences = this.getPreferences();
    if (!preferences) return;

    const card = preferences.quickAccessCards.find(c => c.id === cardId);
    if (card) {
      this.updateCard(cardId, { isVisible: !card.isVisible });
    }
  }

  /**
   * Reset to default configuration
   */
  resetToDefaults(defaultCards: QuickAccessCard[]): void {
    this.saveQuickAccessCards(defaultCards);
  }

  /**
   * Clear all preferences
   */
  clearPreferences(): void {
    try {
      localStorage.removeItem(this.STORAGE_KEY);
      this.preferencesSubject.next(null);
    } catch (error) {
      console.error('Error clearing user preferences:', error);
    }
  }

  /**
   * Get maximum number of allowed cards
   */
  getMaxCards(): number {
    return this.MAX_CARDS;
  }
}
