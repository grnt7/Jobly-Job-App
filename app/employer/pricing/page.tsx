"use client";

import { PricingTable } from "@clerk/nextjs";

export default function EmployerPricingPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Plans For Every Employer</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
       Start Free, scale as you grow. Find the perfect plan for your hiring needs.
      </p>
      <div className="mt-8">
        <PricingTable
          for="organization"
          newSubscriptionRedirectUrl="/employer"
        />
      </div>
    </div>
  );
}