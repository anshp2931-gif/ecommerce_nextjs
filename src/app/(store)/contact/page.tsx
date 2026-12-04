"use client";

import { useState, type FormEvent } from "react";
import { Mail, MapPin, Phone, CheckCircle2 } from "lucide-react";
import Button from "@/components/ui/Button";

export default function ContactPage() {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Contact Us</h1>
      <p className="mt-2 text-sm text-slate-500">
        Have questions about an order or product? Reach out to our team.
      </p>

      <div className="mt-10 grid gap-8 md:grid-cols-2">
        <div className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-start gap-3">
            <Mail className="mt-0.5 text-indigo-600" size={20} />
            <div>
              <p className="font-semibold text-slate-900">Email</p>
              <p className="text-sm text-slate-500">support@shopsphere.example</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <Phone className="mt-0.5 text-indigo-600" size={20} />
            <div>
              <p className="font-semibold text-slate-900">Phone</p>
              <p className="text-sm text-slate-500">+91 98765 43210</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <MapPin className="mt-0.5 text-indigo-600" size={20} />
            <div>
              <p className="font-semibold text-slate-900">Office</p>
              <p className="text-sm text-slate-500">
                SG Highway, Ahmedabad, Gujarat 380015
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          {submitted ? (
            <div className="flex flex-col items-center py-10 text-center">
              <CheckCircle2 size={40} className="text-emerald-600" />
              <h2 className="mt-3 text-lg font-semibold text-slate-900">
                Message Sent!
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                We&apos;ll get back to you within 24 hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Name
                </label>
                <input
                  required
                  type="text"
                  placeholder="Your name"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Email
                </label>
                <input
                  required
                  type="email"
                  placeholder="you@example.com"
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium text-slate-700">
                  Message
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="How can we help?"
                  className="w-full rounded-lg border border-slate-300 p-3 text-sm"
                />
              </div>
              <Button type="submit" className="w-full">
                Send Message
              </Button>
            </form>
          )}
        </div>
      </div>
    </main>
  );
}
