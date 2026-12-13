import { describe, it, expect } from "vitest";
import { render } from "@testing-library/react";
import { HelmetProvider } from "react-helmet-async";
import LandingSEO from "./LandingSEO";

describe("LandingSEO - Unit", () => {
  it("injects correct title and meta tags", () => {
    render(
      <HelmetProvider>
        <LandingSEO />
      </HelmetProvider>
    );

    expect(document.title).toBe(
      "7CodeArena | Connect, Conquer Battles, and Level Up Your Career"
    );
  });

  it("renders meta description", () => {
    render(
      <HelmetProvider>
        <LandingSEO />
      </HelmetProvider>
    );

    const meta = document.querySelector("meta[name='description']");
    expect(meta).toBeTruthy();
    expect(meta.content).toContain("7CodeArena");
  });

  it("renders keywords meta tag", () => {
    render(
      <HelmetProvider>
        <LandingSEO />
      </HelmetProvider>
    );

    const meta = document.querySelector("meta[name='keywords']");
    expect(meta).toBeTruthy();
    expect(meta.content).toContain("coding battles");
  });

  it("injects Open Graph tags", () => {
    render(
      <HelmetProvider>
        <LandingSEO />
      </HelmetProvider>
    );

    const ogTitle = document.querySelector("meta[property='og:title']");
    const ogImage = document.querySelector("meta[property='og:image']");

    expect(ogTitle).toBeTruthy();
    expect(ogImage).toBeTruthy();
  });
});