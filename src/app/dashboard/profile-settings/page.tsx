import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/core/server";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ProfileForm } from "./_components/profile-form";

async function ProfileSettingsContent() {
  const session = await getSession();

  if (!session) {
    redirect("/sign-in");
  }
  if (session.user?.isBlocked) {
    redirect("/unauthorized");
  }

  const user = session.user;
  const role = user?.role as string | undefined;
  const roleLabel =
    role === "vendor" ? "Vendor" : role === "admin" ? "Admin" : "Customer";

  return (
    <div className="mx-auto w-full max-w-2xl px-4 py-10 sm:px-6">
      <h1 className="font-heading text-2xl font-bold sm:text-3xl">Profile Settings</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Signed in as {roleLabel}. Update your name and photo here.
      </p>

      <Card className="mt-6">
        <CardHeader>
          <CardTitle className="font-heading">Your profile</CardTitle>
          <CardDescription>
            Role and subscription can&apos;t be changed from here.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm
            user={{
              name: user?.name,
              email: user?.email,
              image: user?.image,
              businessName: user?.businessName,
              role: user?.role as string | undefined,
            }}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default function ProfileSettingsPage() {
  return (
    <Suspense
      fallback={
        <p className="py-16 text-center text-muted-foreground">
          Loading your profile…
        </p>
      }
    >
      <ProfileSettingsContent />
    </Suspense>
  );
}
