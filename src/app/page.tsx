import { NavBar } from "@/components/NavBar";
import { Hero } from "@/components/Hero";
import { Venue } from "@/components/Venue";
import { Details } from "@/components/Details";
import { Schedule } from "@/components/Schedule";
import { Guestbook } from "@/components/Guestbook";
import { PhotoUpload } from "@/components/PhotoUpload";
import { FAQ } from "@/components/FAQ";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <>
      <NavBar />
      <main>
        <Hero />
        <Venue />
        <Details />
        <Schedule />
        <Guestbook />
        <PhotoUpload />
        <FAQ />
      </main>
      <Footer />
    </>
  );
}
