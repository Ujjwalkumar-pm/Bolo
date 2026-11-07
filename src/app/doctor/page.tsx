import type { Metadata } from "next";
import DoctorView from "./DoctorView";

export const metadata: Metadata = {
  title: "Bolo — patient card",
  robots: { index: false, follow: false },
};

export default function Page() {
  return <DoctorView />;
}
