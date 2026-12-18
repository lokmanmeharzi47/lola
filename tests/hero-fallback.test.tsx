import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { HeroSection } from "@/components/HeroSection";
import { shouldLoadAnimatedHero } from "@/lib/connection";

describe("shouldLoadAnimatedHero connection & motion guard", () => {
  it("disables video when saveData is true", () => {
    expect(
      shouldLoadAnimatedHero({
        connection: { saveData: true, effectiveType: "4g" },
        prefersReducedMotion: false,
      })
    ).toBe(false);
  });

  it("disables video on slow-2g, 2g, and 3g connections", () => {
    for (const effectiveType of ["slow-2g", "2g", "3g"]) {
      expect(
        shouldLoadAnimatedHero({
          connection: { saveData: false, effectiveType },
          prefersReducedMotion: false,
        })
      ).toBe(false);
    }
  });

  it("disables video when prefers-reduced-motion is enabled", () => {
    expect(
      shouldLoadAnimatedHero({
        connection: { saveData: false, effectiveType: "4g" },
        prefersReducedMotion: true,
      })
    ).toBe(false);
  });

  it("allows video on fast 4g / Wi-Fi connections without reduced motion", () => {
    expect(
      shouldLoadAnimatedHero({
        connection: { saveData: false, effectiveType: "4g" },
        prefersReducedMotion: false,
      })
    ).toBe(true);

    // When Network Information API is unavailable (e.g. Safari desktop) and motion is allowed
    expect(
      shouldLoadAnimatedHero({
        connection: null,
        prefersReducedMotion: false,
      })
    ).toBe(true);
  });
});

describe("<HeroSection /> smart connection-aware rendering", () => {
  it("never mounts <video> when saveData is true and keeps static <picture>", () => {
    render(
      <HeroSection
        lang="ar"
        resolvedTheme="dark"
        environmentOverride={{
          connection: { saveData: true, effectiveType: "4g" },
          prefersReducedMotion: false,
        }}
      />
    );

    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "/assets/hero/hero-dark-960.jpg"
    );
    expect(screen.queryByTestId("hero-animated-video")).not.toBeInTheDocument();
    expect(screen.getByTestId("hero-static-mode-badge")).toBeInTheDocument();
  });

  it("renders light-mode static and animated hero assets when resolvedTheme is light", () => {
    const { container } = render(
      <HeroSection
        lang="en"
        resolvedTheme="light"
        environmentOverride={{
          connection: { saveData: false, effectiveType: "4g" },
          prefersReducedMotion: false,
        }}
      />
    );

    expect(screen.getByRole("img")).toHaveAttribute(
      "src",
      "/assets/hero/hero-light-960.jpg"
    );
    const sources = Array.from(container.querySelectorAll("video source")).map(
      (el) => el.getAttribute("src")
    );
    expect(sources).toEqual([
      "/assets/hero/hero-light.webm",
      "/assets/hero/hero-light.mp4",
    ]);
  });

  it("never mounts <video> on slow-2g, 2g, or 3g networks", () => {
    for (const effectiveType of ["slow-2g", "2g", "3g"]) {
      const { unmount } = render(
        <HeroSection
          lang="fr"
          environmentOverride={{
            connection: { saveData: false, effectiveType },
            prefersReducedMotion: false,
          }}
        />
      );

      expect(screen.queryByTestId("hero-animated-video")).not.toBeInTheDocument();
      expect(screen.getByRole("img")).toBeInTheDocument();
      unmount();
    }
  });

  it("never mounts <video> when prefers-reduced-motion is active", () => {
    render(
      <HeroSection
        lang="en"
        environmentOverride={{
          connection: { saveData: false, effectiveType: "4g" },
          prefersReducedMotion: true,
        }}
      />
    );

    expect(screen.queryByTestId("hero-animated-video")).not.toBeInTheDocument();
    expect(screen.getByRole("img")).toBeInTheDocument();
  });

  it("lazily mounts <video> on 4g, cross-fades on canplay, and silently falls back on error", () => {
    render(
      <HeroSection
        lang="en"
        environmentOverride={{
          connection: { saveData: false, effectiveType: "4g" },
          prefersReducedMotion: false,
        }}
      />
    );

    const video = screen.getByTestId("hero-animated-video");
    expect(video).toBeInTheDocument();
    expect(video).toHaveClass("opacity-0");

    // Cross-fades smoothly once canplay fires
    fireEvent.canPlay(video);
    expect(video).toHaveClass("opacity-100");

    // Falls back silently to the static <picture> if loading/playback errors
    fireEvent.error(video);
    expect(screen.queryByTestId("hero-animated-video")).not.toBeInTheDocument();
    expect(screen.getByRole("img")).toBeInTheDocument();
  });
});
