import { logoUrl, shownLogoPath } from "@/lib/clinic-logo";

// The clinic's logo, only when it is claimed and has one. The picture description is the clinic's name, so a screen reader says whose it is.
export default function ClinicLogo({ clinic, size = 40 }: { clinic: { clinic_name?: string | null; logo_path?: string | null; claimed?: boolean | null } | null | undefined; size?: number }) {
  const path = shownLogoPath(clinic);
  if (!path) return null;
  return <img className="cliniclogo" src={logoUrl(path)} alt={`${clinic?.clinic_name ?? "Clinic"} logo`} width={size} height={size} loading="lazy" />;
}
