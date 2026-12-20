import { useEffect, useState } from "react";
import { navItems, profile } from "../data/portfolio";
import useScrollSpy from "../hooks/useScrollSpy";
import { handleAnchorClick, lockScroll, unlockScroll } from "../utils/scroll";

const SECTION_IDS = navItems.map((item) => item.id);

export default function Navbar() {
  const [scrolled, setScrolled] = useState(() => window.scrollY > 40);
  const [menuOpen, setMenuOpen] = useState(false);
  const activeId = useScrollSpy(SECTION_IDS);

  // Glass background once the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Mobile menu: lock page scroll and close on Escape
  useEffect(() => {
    if (!menuOpen) return undefined;

    lockScroll();
    const onKeyDown = (event) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      unlockScroll();
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [menuOpen]);

  // Close the mobile menu if the window grows to desktop width
  useEffect(() => {
    const media = window.matchMedia("(min-width: 1025px)");
    const onChange = (event) => {
      if (event.matches) setMenuOpen(false);
    };
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  const onLinkClick = (event) => {
    unlockScroll(); // scrolling is blocked while the menu is open
    setMenuOpen(false);
    handleAnchorClick(event);
  };

  const renderLinks = (className) =>
    navItems.map((item) => (
      <li key={item.id}>
        <a
          href={`#${item.id}`}
          className={`${className}${activeId === item.id ? " is-active" : ""}`}
          aria-current={activeId === item.id ? "location" : undefined}
          onClick={onLinkClick}
        >
          {item.label}
        </a>
      </li>
    ));

  return (
    <>
      <header className={`site-nav${scrolled || menuOpen ? " is-scrolled" : ""}`}>
        <div className="site-nav__inner container">
          <a
            href="#home"
            className="site-nav__logo"
            aria-label={`${profile.name}, back to top`}
            onClick={onLinkClick}
          >
            {profile.initials}
            <span>.</span>
          </a>

          <nav className="site-nav__links" aria-label="Primary">
            <ul>{renderLinks("site-nav__link")}</ul>
          </nav>

          <button
            type="button"
            className={`site-nav__toggle${menuOpen ? " is-open" : ""}`}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen((open) => !open)}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </header>

      <div id="mobile-menu" className={`mobile-menu${menuOpen ? " is-open" : ""}`}>
        <nav aria-label="Mobile">
          <ul>{renderLinks("mobile-menu__link")}</ul>
        </nav>
      </div>
    </>
  );
}