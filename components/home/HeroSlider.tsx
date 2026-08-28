"use client";

import { useState, useCallback } from "react";
import type { CSSProperties } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, EffectFade, Navigation, Pagination } from "swiper/modules";
import type { Swiper as SwiperType } from "swiper";
import { Check } from "lucide-react";
import { hero, heroSlides } from "@/data/home";
import { Button } from "@/components/ui/Button";

import "swiper/css/effect-fade";
import "swiper/css/pagination";

function ArrowLeftIcon() {
  return (
    <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M10.438 5.489c0.451-0.451 1.161-0.451 1.613 0 0.436 0.436 0.436 1.161 0 1.596l-8.176 8.176h26.981c0.629 0 1.145 0.5 1.145 1.129s-0.516 1.145-1.145 1.145h-26.981l8.176 8.161c0.436 0.451 0.436 1.178 0 1.613-0.451 0.451-1.161 0.451-1.613 0l-10.112-10.112c-0.436-0.436-0.436-1.161 0-1.596l10.112-10.112z" />
    </svg>
  );
}

function ArrowRightIcon() {
  return (
    <svg viewBox="0 0 32 32" xmlns="http://www.w3.org/2000/svg" aria-hidden>
      <path d="M21.548 5.088c-0.436-0.451-1.162-0.451-1.613 0-0.436 0.436-0.436 1.162 0 1.596l8.177 8.177h-26.984c-0.629 0.001-1.129 0.501-1.129 1.13s0.5 1.145 1.129 1.145h26.984l-8.177 8.162c-0.436 0.451-0.436 1.178 0 1.613 0.451 0.451 1.178 0.451 1.613 0l10.113-10.113c0.451-0.436 0.451-1.162 0-1.596l-10.113-10.114z" />
    </svg>
  );
}

export function HeroSlider() {
  const [prevEl, setPrevEl] = useState<HTMLButtonElement | null>(null);
  const [nextEl, setNextEl] = useState<HTMLButtonElement | null>(null);
  const [activeIndex, setActiveIndex] = useState(0);

  const onSlideChange = useCallback((swiper: SwiperType) => {
    setActiveIndex(swiper.realIndex);
  }, []);

  return (
    <section className="hero-slider" aria-label="Featured projects">
      {/* Glow effect — same as original hero */}
      <div className="hero-slider__glow" aria-hidden />

      <Swiper
        modules={[Autoplay, EffectFade, Navigation, Pagination]}
        effect="fade"
        fadeEffect={{ crossFade: true }}
        loop
        speed={900}
        autoplay={{
          delay: 6000,
          disableOnInteraction: false,
          pauseOnMouseEnter: true,
        }}
        slidesPerView={1}
        navigation={{
          prevEl,
          nextEl,
        }}
        pagination={{
          clickable: true,
          el: ".hero-slider__dots",
          bulletClass: "hero-slider__dot",
          bulletActiveClass: "hero-slider__dot--active",
        }}
        onSlideChange={onSlideChange}
        className="hero-slider__swiper"
      >
        {heroSlides.map((slide, index) => (
          <SwiperSlide key={slide.title}>
            <div className="hero-slider__slide">
              {/* Background image */}
              <div className="hero-slider__media">
                <Image
                  src={slide.image}
                  alt={slide.title}
                  fill
                  priority={index === 0}
                  sizes="100vw"
                  style={{ objectFit: "cover" }}
                />
              </div>

              {/* Overlay gradient */}
              <div className="hero-slider__overlay" aria-hidden />

              {/* Content */}
              <div className="container-site hero-slider__content">
                <div className="hero-slider__intro">
                  <p className="hero-slider__brand">
                    <span className="hero-slider__brand-mark">{hero.brand}</span>
                    <span className="hero-slider__brand-full">{hero.brandFull}</span>
                  </p>

                  <h1
                    className="hero-slider__title"
                    key={`title-${activeIndex}`}
                  >
                    {slide.title}
                  </h1>

                  <p
                    className="hero-slider__text"
                    key={`text-${activeIndex}`}
                  >
                    {slide.description}
                  </p>

                  <div
                    className="hero-slider__actions"
                    key={`actions-${activeIndex}`}
                  >
                    <Button
                      href={slide.donateUrl}
                      variant="primary"
                      className="hero-slider__donate-btn"
                    >
                      Donate Now
                    </Button>
                    <Button
                      href={slide.learnMoreHref}
                      variant="ghost"
                      className="hero-slider__learn-btn"
                    >
                      Learn More
                    </Button>
                  </div>
                </div>

                {/* Bottom benefits strip — inside the slide for proper flow and full-width gradient */}
                <div className="hero-slider__benefits">
                  {hero.benefits.map((benefit, index) => (
                    <article
                      key={benefit.title}
                      className="hero-slider__benefit"
                      style={{ "--benefit-index": index } as CSSProperties}
                    >
                      <div className="hero-slider__benefit-title">
                        <div className="hero-slider__benefit-icon">
                          <Check className="hero-slider__benefit-check" />
                        </div>
                        <h2>{benefit.title}</h2>
                      </div>
                      <p>{benefit.text}</p>
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </SwiperSlide>
        ))}
      </Swiper>

      {/* Navigation arrows — positioned outside the swiper for consistent placement */}
      <button
        ref={setPrevEl}
        type="button"
        className="hero-slider__nav hero-slider__nav--prev"
        aria-label="Previous slide"
      >
        <ArrowLeftIcon />
      </button>
      <button
        ref={setNextEl}
        type="button"
        className="hero-slider__nav hero-slider__nav--next"
        aria-label="Next slide"
      >
        <ArrowRightIcon />
      </button>

      {/* Pagination dots */}
      <div className="hero-slider__dots" />
    </section>
  );
}
