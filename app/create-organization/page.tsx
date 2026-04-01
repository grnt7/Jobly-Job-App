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
        <CardContent>
          <CreateOrganization
            afterCreateOrganizationUrl="/employer"
            skipInvitationScreen={false}
          />
        </CardContent>
      </Card>
    </div>
  );
}
