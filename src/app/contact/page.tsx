'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, ChevronRight } from 'lucide-react';
import { soundEffects } from '@/utils/soundEffects';
import { SiteQuickLinks } from '@/components/SiteQuickLinks';

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    deviceModel: '',
    topic: 'Benchmark Submission',
    message: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError('');
    setSubmitting(true);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });

      if (!res.ok) {
        const data = (await res.json()) as { error?: string };
        setSubmitError(data.error || 'Could not send message. Please email lab@pubgframes.com directly.');
        setSubmitting(false);
        return;
      }

      soundEffects.playSuccess();
      setSubmitted(true);
      setFormData({
        name: '',
        email: '',
        deviceModel: '',
        topic: 'Benchmark Submission',
        message: ''
      });
    } catch {
      setSubmitError('Network error while sending message. Please try again or email lab@pubgframes.com.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      <div className="space-y-2">
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm text-[#525866]">
          <Link href="/" className="hover:text-[#0b0c0e]">Home</Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="text-[#0b0c0e] font-medium">Contact</span>
        </nav>
        <h1 className="text-[32px] sm:text-[48px] font-semibold tracking-[-0.025em] text-[#0b0c0e] leading-tight">
          Contact &amp; Benchmark Submissions
        </h1>
        <p className="text-[16px] sm:text-[18px] text-[#525866] max-w-[54ch]">
          Notice an outdated FPS cap or want us to add a newly launched phone model? Send your device findings below.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-7 p-6 sm:p-8 rounded-lg bg-[#ffffff] border border-[#e2e5ea]">
          {submitted ? (
            <div className="py-10 text-center space-y-4">
              <CheckCircle2 className="w-12 h-12 text-[#15803d] mx-auto" />
              <h2 className="text-xl font-semibold text-[#0b0c0e]">Message received</h2>
              <p className="text-[15px] text-[#525866] max-w-sm mx-auto">
                Thank you for helping keep PUBGFrames accurate. Our team reviews hardware logs within 48 hours.
              </p>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="px-5 py-2.5 rounded-md bg-[#1f2de6] text-white text-[14px] font-medium cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-[15px]">
              {submitError && (
                <div className="p-3 rounded-md bg-[#fee2e2] text-[#991b1b] text-sm">
                  {submitError}
                </div>
              )}
              <div>
                <label htmlFor="contact-name" className="block text-[#0b0c0e] font-medium mb-1.5 text-[14px]">Your name</label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  placeholder="e.g. Usman Khan"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full p-3 rounded-md bg-[#f6f7f9] border border-[#d6dbe3] text-[#0b0c0e] placeholder-[#6b7280] focus:outline-none focus:border-[#1f2de6]"
                />
              </div>

              <div>
                <label htmlFor="contact-email" className="block text-[#0b0c0e] font-medium mb-1.5 text-[14px]">Email address</label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full p-3 rounded-md bg-[#f6f7f9] border border-[#d6dbe3] text-[#0b0c0e] placeholder-[#6b7280] focus:outline-none focus:border-[#1f2de6]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-topic" className="block text-[#0b0c0e] font-medium mb-1.5 text-[14px]">Topic</label>
                  <select
                    id="contact-topic"
                    value={formData.topic}
                    onChange={(e) => setFormData({ ...formData, topic: e.target.value })}
                    className="w-full p-3 rounded-md bg-[#f6f7f9] border border-[#d6dbe3] text-[#0b0c0e] font-medium focus:outline-none focus:border-[#1f2de6]"
                  >
                    <option value="Benchmark Submission">Benchmark Submission</option>
                    <option value="FPS Data Correction">FPS Data Correction</option>
                    <option value="Device Request">Add Unlisted Device</option>
                    <option value="General">General Inquiry</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-device" className="block text-[#0b0c0e] font-medium mb-1.5 text-[14px]">Phone model (optional)</label>
                  <input
                    id="contact-device"
                    type="text"
                    placeholder="e.g. Redmi Note 12 Pro"
                    value={formData.deviceModel}
                    onChange={(e) => setFormData({ ...formData, deviceModel: e.target.value })}
                    className="w-full p-3 rounded-md bg-[#f6f7f9] border border-[#d6dbe3] text-[#0b0c0e] placeholder-[#6b7280] focus:outline-none focus:border-[#1f2de6]"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-[#0b0c0e] font-medium mb-1.5 text-[14px]">Details</label>
                <textarea
                  id="contact-message"
                  required
                  rows={4}
                  placeholder="Share game title, observed FPS preset, OS version, and match behavior..."
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full p-3 rounded-md bg-[#f6f7f9] border border-[#d6dbe3] text-[#0b0c0e] placeholder-[#6b7280] focus:outline-none focus:border-[#1f2de6] resize-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 rounded-md bg-[#1f2de6] hover:bg-[#1723bf] text-white font-medium text-[15px] transition-colors duration-150 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Sending message...' : 'Send message'}
              </button>
            </form>
          )}
        </div>

        <div className="md:col-span-5 space-y-5">
          <div className="p-6 rounded-lg bg-[#ffffff] border border-[#e2e5ea] space-y-3 text-[15px]">
            <h2 className="text-base font-semibold text-[#0b0c0e]">What helps us verify fastest</h2>
            <ul className="space-y-2 text-[#525866] list-disc list-inside">
              <li>Exact phone variant (4G vs 5G, Global vs India/China)</li>
              <li>Unlocked PUBG preset (e.g. Smooth + Extreme+)</li>
              <li>Observed heat or frame drops after 20–30 minutes</li>
            </ul>
          </div>

          <div className="p-6 rounded-lg bg-[#e2e5ea] space-y-1.5 text-[15px]">
            <h3 className="font-semibold text-[#0b0c0e]">Direct email</h3>
            <p className="text-[#525866]">For lab corrections, privacy requests, and editorial inquiries:</p>
            <p className="font-medium text-[#0b0c0e]">
              <a href="mailto:lab@pubgframes.com" className="text-[#1f2de6] hover:underline">
                lab@pubgframes.com
              </a>
            </p>
            <p className="text-xs text-[#525866] pt-1">Typical response window: 24–48 hours.</p>
          </div>
        </div>
      </div>

      <SiteQuickLinks excludePath="/contact" includeInfoPages includePopularBrands />
    </div>
  );
}
