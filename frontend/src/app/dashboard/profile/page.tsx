import { ProfileView } from "@/components/admin/profile/ProfileView";
import { authIcons } from "@/lib/authIcons";

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function ProfilePage({ searchParams }: Props) {
  const sp = await searchParams;
  const one = (key: string) => (typeof sp[key] === "string" ? (sp[key] as string) : undefined);
  return <ProfileView icons={authIcons()} params={{ linked: one("linked"), link_error: one("link_error") }} />;
}
