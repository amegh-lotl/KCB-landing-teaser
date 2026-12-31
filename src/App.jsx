import { useLayoutEffect } from "react";
import startMotion from "./motion.js";
import Stage from "./components/Stage.jsx";
import HowItWorks from "./components/HowItWorks.jsx";
import Who from "./components/Who.jsx";
import LastCall from "./components/LastCall.jsx";
import Footer from "./components/Footer.jsx";
import WhatsAppButton from "./components/WhatsAppButton.jsx";

let started = false;

export default function App() {
  // Runs once, before the first paint. After this GSAP owns the page, so keep the components free of state.
  useLayoutEffect(() => {
    if (started) return;
    started = true;
    startMotion();
  }, []);

  return (
    <>
      <main>
        <Stage />
        <HowItWorks />
        <Who />
        <LastCall />
      </main>
      <Footer />
      <div className="bar" id="bar"><WhatsAppButton /></div>
    </>
  );
}
