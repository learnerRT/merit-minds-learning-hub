import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  RESULTS_WALL,
  TESTIMONIALS,
  type ResultHighlight,
  type TestimonialItem,
} from '../data/content';
import { apiRequest, DEFAULT_WHATSAPP } from '../lib/api';

export interface EnquiryDraft {
  board: 'CBSE' | 'SSC';
  grade: string;
  subjects: string;
  message: string;
  diagnostic?: boolean;
}

interface BrandingState {
  logoDataUrl: string | null;
  whatsappNumber: string;
  serviceAreas: string;
  updatedAt: string | null;
}

interface BrandContextValue extends BrandingState {
  results: ResultHighlight[];
  testimonials: TestimonialItem[];
  enquiryDraft: EnquiryDraft | null;
  setEnquiryDraft: (draft: EnquiryDraft | null) => void;
  setResults: (items: ResultHighlight[]) => void;
  setTestimonials: (items: TestimonialItem[]) => void;
  refreshBranding: () => Promise<void>;
  refreshContent: () => Promise<void>;
  applyBranding: (next: Partial<BrandingState>) => void;
}

const DEFAULT_AREAS =
  'Home visits across Mumbai & Thane · Live online classes across India';

const BrandContext = createContext<BrandContextValue | null>(null);

function syncDocumentFavicon(logoDataUrl: string | null): void {
  const link = document.getElementById('academy-favicon') as HTMLLinkElement | null;
  if (!link) return;
  if (logoDataUrl) {
    link.type = logoDataUrl.startsWith('data:image/svg+xml') ? 'image/svg+xml' : 'image/png';
    link.href = logoDataUrl;
  } else {
    link.type = 'image/svg+xml';
    link.href = '/favicon.svg';
  }
}

export function BrandProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<BrandingState>({
    logoDataUrl: null,
    whatsappNumber: DEFAULT_WHATSAPP,
    serviceAreas: DEFAULT_AREAS,
    updatedAt: null,
  });
  const [results, setResults] = useState<ResultHighlight[]>(RESULTS_WALL);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(TESTIMONIALS);
  const [enquiryDraft, setEnquiryDraft] = useState<EnquiryDraft | null>(null);

  const applyBranding = useCallback((next: Partial<BrandingState>) => {
    setState((prev) => {
      const merged: BrandingState = {
        logoDataUrl: next.logoDataUrl !== undefined ? next.logoDataUrl : prev.logoDataUrl,
        whatsappNumber: next.whatsappNumber || prev.whatsappNumber,
        serviceAreas: next.serviceAreas || prev.serviceAreas,
        updatedAt: next.updatedAt !== undefined ? next.updatedAt : prev.updatedAt,
      };
      syncDocumentFavicon(merged.logoDataUrl);
      return merged;
    });
  }, []);

  const refreshBranding = useCallback(async () => {
    try {
      const data = await apiRequest<BrandingState>('/branding');
      applyBranding(data);
    } catch {
      // Keep defaults if offline
    }
  }, [applyBranding]);

  const refreshContent = useCallback(async () => {
    try {
      const data = await apiRequest<{
        results?: ResultHighlight[];
        testimonials?: TestimonialItem[];
      }>('/content');
      if (Array.isArray(data.results)) setResults(data.results);
      if (Array.isArray(data.testimonials)) setTestimonials(data.testimonials);
    } catch {
      // Keep defaults if offline
    }
  }, []);

  useEffect(() => {
    void refreshBranding();
    void refreshContent();
  }, [refreshBranding, refreshContent]);

  return (
    <BrandContext.Provider
      value={{
        ...state,
        results,
        testimonials,
        enquiryDraft,
        setEnquiryDraft,
        setResults,
        setTestimonials,
        refreshBranding,
        refreshContent,
        applyBranding,
      }}
    >
      {children}
    </BrandContext.Provider>
  );
}

export function useBranding(): BrandContextValue {
  const ctx = useContext(BrandContext);
  if (!ctx) {
    throw new Error('useBranding must be used within BrandProvider');
  }
  return ctx;
}
