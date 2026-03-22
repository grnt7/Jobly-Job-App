import { CreateOrganization } from "@clerk/nextjs";

export default function CreateOrganizationPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <CreateOrganization
        afterCreateOrganizationUrl="/employer"
        skipInvitationScreen={false}
      />
    </div>
  );
}
