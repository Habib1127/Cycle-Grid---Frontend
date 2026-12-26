'use client';

/**
 * Public Home Page
 * ----------------
 * Showcases hero CTA, live active waste categories, platform benefits,
 * 5-step collection workflow, recycling awareness, service coverage, and hubs.
 */

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  CalendarCheck,
  CheckCircle2,
  ClipboardCheck,
  CreditCard,
  MapPin,
  Recycle,
  Scale,
  Truck,
} from 'lucide-react';
import { Link, useRouter } from '../lib/router';
import { useAuth } from '../lib/auth';
import { apiRequest, formatCurrency, formatWeight } from '../lib/api';
import { CategoryArtwork, HeroFacilityIllustration } from '../components/Artwork';
import { Modal } from '../components/UI';
import type { RecyclingCenter, ServiceArea, WasteCategory } from '../types';

interface PublicStats {
  totalCollectedKg: number;
  totalRecycledKg: number;
  completedPickups: number;
  activeCategories: number;
  activeAreas: number;
  recyclingCenters: number;
  diversionRate: number;
}

export function HomePage() {
  const { user } = useAuth();
  const { navigate } = useRouter();
  const [categories, setCategories] = useState<WasteCategory[]>([]);
  const [areas, setAreas] = useState<ServiceArea[]>([]);
  const [centers, setCenters] = useState<RecyclingCenter[]>([]);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<WasteCategory | null>(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiRequest<{ categories: WasteCategory[] }>('/api/categories?activeOnly=true'),
      apiRequest<{ areas: ServiceArea[] }>('/api/areas?activeOnly=true'),
      apiRequest<{ centers: RecyclingCenter[] }>('/api/recycling-centers?activeOnly=true'),
      apiRequest<PublicStats>('/api/public/stats'),
    ])
      .then(([catRes, areaRes, centerRes, statsRes]) => {
        if (!active) return;
        setCategories(catRes.categories);
        setAreas(areaRes.areas);
        setCenters(centerRes.centers);
        setStats(statsRes);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleRequestPickup = () => {
    if (user?.role === 'CUSTOMER') navigate('/dashboard/request-pickup');
    else if (user?.role === 'OPERATOR') navigate('/operator/dashboard');
    else if (user?.role === 'ADMIN') navigate('/admin/dashboard');
    else navigate('/register');
  };

  const workflowSteps = [
    {
      num: '01',
      title: 'Submit a collection request',
      description: 'Pick active waste categories, enter estimated weights, and choose your preferred pickup window.',
      icon: ClipboardCheck,
    },
    {
      num: '02',
      title: 'Admin approves & assigns',
      description: 'Dispatch reviews service area eligibility and assigns an active local operator to your route.',
      icon: CalendarCheck,
    },
    {
      num: '03',
      title: 'Operator collects & weighs',
      description: 'At pickup, your operator verifies actual weight per stream and records the collection.',
      icon: Scale,
    },
    {
      num: '04',
      title: 'Pay the verified invoice',
      description: 'The final fee is calculated strictly from actual weight times your locked category rate.',
      icon: CreditCard,
    },
    {
      num: '05',
      title: 'Sorted & recycled',
      description: 'Operators log recyclable versus non-recyclable weights at certified recovery facilities.',
      icon: Recycle,
    },
  ];

  const benefits = [
    {
      num: '01.',
      title: 'Actual-weight billing',
      body: 'Estimated weights help plan vehicle capacity, while your final invoice reflects exact weighed kilograms recorded on site.',
    },
    {
      num: '02.',
      title: 'Source-separated recovery',
      body: 'Plastic, paper, glass, metal, e-waste, and organics are tracked separately through approved recycling centers.',
    },
    {
      num: '03.',
      title: 'Clear chain of custody',
      body: 'Every request moves through distinct statuses from submission to final recycling summary with full timestamps.',
    },
    {
      num: '04.',
      title: 'Built for homes and teams',
      body: 'Request a single doorstep pickup or coordinate recurring commercial clearouts across active service districts.',
    },
  ];

  return (
    <div className="animate-fade-in">
      {/* Section 1: Hero */}
      <section className="border-b border-border bg-surface">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 lg:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center">
              <p className="text-sm sm:text-base font-bold text-pine mb-3">
                Smart Waste Collection & Recycling
              </p>
              <h1
                className="font-display font-bold text-ink leading-[1.08] tracking-tight"
                style={{ fontSize: 'clamp(2.25rem, 4vw, 3.65rem)' }}
              >
                Reliable pickups with traceable recycling
              </h1>
              <p className="mt-4 text-base sm:text-lg font-medium text-ink-muted leading-relaxed max-w-xl">
                Book doorstep waste collection across Bangladesh. Pay by verified actual weight and track recycling.
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={handleRequestPickup}
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap"
                >
                  Request Waste Pickup
                  <ArrowRight className="w-4 h-4" />
                </button>
                <Link
                  to="/services"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-bold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
                >
                  Explore Services
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[300px] lg:min-h-[380px] rounded-xl overflow-hidden border border-border bg-surface-muted">
                <HeroFacilityIllustration />
              </div>
            </div>
          </div>

          {/* Full-width verified metrics strip below hero */}
          <div className="mt-12 pt-8 border-t border-border grid grid-cols-2 md:grid-cols-4 gap-6">
            <div>
              <p className="text-sm font-bold text-ink-muted">Total waste collected</p>
              <p className="text-3xl font-display font-bold text-ink mt-1 tabular-nums">
                {stats ? formatWeight(stats.totalCollectedKg) : '—'}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-ink-muted">Verified recycled</p>
              <p className="text-3xl font-display font-bold text-pine mt-1 tabular-nums">
                {stats ? formatWeight(stats.totalRecycledKg) : '—'}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-ink-muted">Diversion rate</p>
              <p className="text-3xl font-display font-bold text-ink mt-1 tabular-nums">
                {stats ? `${stats.diversionRate}%` : '—'}
              </p>
            </div>
            <div>
              <p className="text-sm font-bold text-ink-muted">Active service areas</p>
              <p className="text-3xl font-display font-bold text-ink mt-1 tabular-nums">
                {stats ? `${stats.activeAreas} areas` : '—'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Dynamic Waste Categories */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Accepted Materials</p>
            <h2 className="text-3xl font-display font-bold text-ink">Active waste categories</h2>
          </div>
          <Link
            to="/waste-categories"
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-bold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
          >
            View all categories
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="bg-surface border border-border rounded-xl overflow-hidden animate-pulse">
                <div className="h-44 bg-surface-muted" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-surface-muted rounded w-1/2" />
                  <div className="h-4 bg-surface-muted rounded w-full" />
                  <div className="h-4 bg-surface-muted rounded w-2/3" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((cat) => (
              <article
                key={cat.id}
                className="bg-surface border border-border rounded-xl overflow-hidden flex flex-col hover:border-border-strong transition-colors"
              >
                <CategoryArtwork artworkKey={cat.artworkKey} imageUrl={cat.imageUrl} alt={cat.name} className="h-44 w-full border-b border-border" />
                <div className="p-5 flex-1 flex flex-col">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-lg font-display font-bold text-ink">{cat.name}</h3>
                    <span className="text-base font-mono text-pine font-bold whitespace-nowrap tabular-nums">
                      {formatCurrency(cat.pricePerKg)}/kg
                    </span>
                  </div>
                  <p className="text-sm text-ink-muted mt-2 leading-relaxed flex-1">
                    {cat.description}
                  </p>
                  <div className="mt-4 pt-4 border-t border-border flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedCategory(cat)}
                      className="px-3.5 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
                    >
                      Learn More
                    </button>
                    <button
                      type="button"
                      onClick={handleRequestPickup}
                      className="px-3.5 py-2 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover transition-colors whitespace-nowrap"
                    >
                      Schedule pickup
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Why Choose Us */}
      <section className="bg-surface border-y border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="max-w-2xl mb-10">
            <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Why CycleGrid</p>
            <h2 className="text-3xl font-display font-bold text-ink">
              Transparent operations from curb to recovery center
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
            {benefits.map((item) => (
              <div key={item.num} className="pt-5 border-t border-border">
                <span className="text-sm font-bold text-pine">{item.num}</span>
                <h3 className="text-xl font-display font-bold text-ink mt-1.5">{item.title}</h3>
                <p className="text-sm font-medium text-ink-muted mt-2 leading-relaxed">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="max-w-2xl mb-10">
          <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Collection Process</p>
          <h2 className="text-3xl font-display font-bold text-ink">How a pickup works</h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {workflowSteps.map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.num}
                className="bg-surface border border-border rounded-xl p-5 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-sm font-bold text-pine">{step.num}</span>
                    <Icon className="w-5 h-5 text-pine" />
                  </div>
                  <h3 className="text-base font-display font-bold text-ink">{step.title}</h3>
                  <p className="text-sm text-ink-muted mt-2 leading-relaxed">{step.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Section 5: Recycling Awareness */}
      <section className="bg-surface-muted border-y border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-5">
              <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Recycling Awareness</p>
              <h2 className="text-3xl font-display font-bold text-ink">
                Simple habits keep recyclables clean
              </h2>
              <p className="text-sm font-medium text-ink-muted mt-3 leading-relaxed">
                Dry, sorted waste before pickup improves recovery rates.
              </p>
            </div>
            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {[
                {
                  title: 'Rinse food residue',
                  text: 'Rinse jars, tins, and bottles before pickup.',
                },
                {
                  title: 'Keep paper flat and dry',
                  text: 'Flatten cartons and keep cardboard dry.',
                },
                {
                  title: 'Separate e-waste',
                  text: 'Keep electronics and cables in a separate bag.',
                },
                {
                  title: 'Compost pure organics',
                  text: 'Keep plastic bags out of kitchen scraps.',
                },
              ].map((tip) => (
                <div key={tip.title} className="bg-surface border border-border rounded-xl p-5">
                  <div className="flex items-start gap-2.5">
                    <CheckCircle2 className="w-5 h-5 text-pine mt-0.5 shrink-0" />
                    <div>
                      <h3 className="text-base font-bold text-ink">{tip.title}</h3>
                      <p className="text-sm text-ink-muted mt-1 leading-relaxed">{tip.text}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6A: Active Service Areas & Recycling Centers */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <div>
            <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Coverage</p>
            <h2 className="text-2xl font-display font-bold text-ink mb-5">Active service areas</h2>
            <div className="divide-y divide-border border-t border-b border-border">
              {areas.map((area) => (
                <div key={area.id} className="py-4 flex items-start justify-between gap-4">
                  <div>
                    <h3 className="text-base font-bold text-ink">{area.name}</h3>
                    <p className="text-sm text-ink-muted mt-1 leading-relaxed">{area.description}</p>
                  </div>
                  <span className="text-sm font-bold text-ink-muted whitespace-nowrap shrink-0 flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-pine" />
                    {area.city}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <p className="text-sm sm:text-base font-bold text-pine mb-1.5">Processing Network</p>
            <h2 className="text-2xl font-display font-bold text-ink mb-5">Partner recycling centers</h2>
            <div className="space-y-4">
              {centers.map((center) => (
                <div key={center.id} className="bg-surface border border-border rounded-xl p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-ink">{center.name}</h3>
                      <p className="text-sm text-ink-muted mt-0.5">
                        {center.address} · {center.city}
                      </p>
                    </div>
                    <Truck className="w-5 h-5 text-pine shrink-0 mt-0.5" />
                  </div>
                  <p className="text-sm font-medium text-ink-muted mt-3">
                    Accepts: {center.acceptedTypes.join(' · ')}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 6B: Final Action Band */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        <div className="bg-pine text-white rounded-xl p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">
              Ready to schedule your next pickup?
            </h2>
            <p className="text-sm sm:text-base text-white/90 mt-2 leading-relaxed">
              Submit pickup requests, track schedules, and view verified recycling records.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleRequestPickup}
              className="px-5 py-3 text-sm font-semibold bg-white text-pine rounded-lg hover:bg-surface-muted transition-colors whitespace-nowrap"
            >
              Request Waste Pickup
            </button>
            <Link
              to="/about"
              className="px-5 py-3 text-sm font-medium text-white border border-white/35 rounded-lg hover:bg-white/10 transition-colors whitespace-nowrap"
            >
              Learn More
            </Link>
          </div>
        </div>
      </section>

      {/* Category Learn More Modal */}
      <Modal
        open={Boolean(selectedCategory)}
        title={selectedCategory?.name ?? ''}
        description={selectedCategory ? `${formatCurrency(selectedCategory.pricePerKg)} per kg · Active category` : ''}
        onClose={() => setSelectedCategory(null)}
      >
        {selectedCategory && (
          <div className="space-y-4">
            <CategoryArtwork
              artworkKey={selectedCategory.artworkKey}
              imageUrl={selectedCategory.imageUrl}
              alt={selectedCategory.name}
              className="h-44 w-full rounded-lg border border-border"
            />
            <p className="text-sm text-ink-muted leading-relaxed">{selectedCategory.description}</p>
            <div>
              <h4 className="text-xs font-semibold text-ink mb-2">Accepted waste examples</h4>
              <p className="text-sm text-ink-muted">{selectedCategory.examples.join(' · ')}</p>
            </div>
            <div className="pt-4 border-t border-border flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedCategory(null)}
                className="px-4 py-2 text-sm font-semibold text-ink bg-surface border border-border rounded-lg hover:bg-surface-muted"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory(null);
                  handleRequestPickup();
                }}
                className="px-4 py-2 text-sm font-bold text-white bg-pine rounded-lg hover:bg-pine-hover"
              >
                Request Pickup
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
