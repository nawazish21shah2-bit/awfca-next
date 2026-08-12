import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Volunteer with AWFCA",
  description:
    "Apply to volunteer with Arrahman Welfare Foundation Canada and support community programs.",
};

export default function VolunteerApplyPage() {
  redirect("/contact");
}
