import type { Metadata } from "next";
import DoctorView from "./DoctorView";

export const metadata: Metadata = {
  title: "Bataiye — patient card",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DoctorView />;
}
