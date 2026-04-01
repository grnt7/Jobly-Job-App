"use client";

import { PricingTable } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function EmployerPricingPage() {
  return (
    <div>
      <Card>
        <CardHeader>
          <CardTitle>Plans For Every Employer</CardTitle>
          <CardDescription>
            Start free, scale as you grow, and pick the right hiring plan.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <PricingTable
            for="organization"
            newSubscriptionRedirectUrl="/employer"
          />
        </CardContent>
      </Card>
    </div>
  );
}