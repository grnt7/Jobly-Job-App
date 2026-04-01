import { CreateOrganization } from "@clerk/nextjs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

export default function CreateOrganizationPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <Card>
        <CardHeader>
          <CardTitle>Create organization</CardTitle>
          <CardDescription>
            Set up your employer workspace to start posting jobs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            After you create the org, you&apos;ll go to the employer dashboard.
            Subscribe on <strong>Pricing</strong> to unlock posting, then add your
            first job.
          </p>
          <CreateOrganization
            afterCreateOrganizationUrl="/employer"
            skipInvitationScreen={false}
          />
        </CardContent>
      </Card>
    </div>
  );
}
