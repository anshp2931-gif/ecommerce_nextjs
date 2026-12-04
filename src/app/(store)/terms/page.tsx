export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">
        Terms &amp; Conditions
      </h1>
      <div className="mt-6 space-y-5 text-sm leading-7 text-slate-600">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            1. Acceptance of Terms
          </h2>
          <p className="mt-1">
            By accessing or purchasing from ShopSphere, you agree to be bound by
            these terms and all applicable laws and regulations.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            2. Orders &amp; Pricing
          </h2>
          <p className="mt-1">
            All prices are listed in INR and include applicable taxes unless
            stated otherwise. We reserve the right to cancel orders in case of
            pricing errors or stock unavailability.
          </p>
        </section>
        <section>
          <h2 className="text-lg font-semibold text-slate-900">
            3. Returns &amp; Refunds
          </h2>
          <p className="mt-1">
            Eligible items may be returned within 7 days of delivery in original
            packaging with proof of purchase.
          </p>
        </section>
      </div>
    </main>
  );
}
