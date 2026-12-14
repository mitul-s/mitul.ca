import { Suspense } from "react";
import FooterDate from "./footer-date";
import Handwriting from "./handwriting";
import styles from "./footer.module.css";

const Footer = () => {
  return (
    <footer className="bg-accent text-gray-1 text-[12px] py-24">
      <div className="md:grid grid-cols-[160px_500px_auto]">
        <div className="grid grid-cols-[auto_1fr_auto] gap-x-4 items-center px-4 col-start-2">
          <span>
            Last updated on{" "}
            <Suspense>
              <FooterDate />
            </Suspense>
          </span>
          <div className="h-px bg-gray-2/40" aria-hidden />
          <p className="whitespace-nowrap">
            With love, from{" "}
            <span className={`${styles.location} relative inline-block`}>
              <span className="relative inline-block">
                New York City.
                <svg
                  className={`${styles.strike} pointer-events-none absolute -left-[4%] top-1/2 h-[0.5em] w-[108%] -translate-y-1/2`}
                  viewBox="0 0 100 10"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    fill="currentColor"
                    d="M1 7 Q3 5 12 5 C34 4 61 5 83 2.5 Q96 1 100 1 Q95 3 83 4.5 C55 8 31 6.5 12 8 Q-2 10 1 7Z"
                  />
                </svg>
              </span>
              <span className="sr-only"> forever Toronto, Canada</span>
              <Handwriting />
            </span>
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
