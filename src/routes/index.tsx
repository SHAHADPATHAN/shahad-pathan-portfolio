import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { InitialLoader } from "@/components/portfolio-fixes/InitialLoader";
import { GitHubActivity } from "@/components/shahad/GitHubActivity";
import shahadCss from "@/components/shahad/shahad.css?url";
import { Hero } from "@/components/shahad/Hero";
import { CredibilityStrip } from "@/components/sections/CredibilityStrip";
import { About } from "@/components/sections/About";
import { Skills } from "@/components/sections/Skills";
import { FeaturedProjects } from "@/components/sections/FeaturedProjects";
import { Awards } from "@/components/sections/Awards";
import { Experience } from "@/components/sections/Experience";
import { Contact } from "@/components/sections/Contact";
import { ResumeSection } from "@/components/sections/ResumeSection";
import { profile } from "@/data/profile";

export const Route = createFileRoute("/")({
  head: () => {
    const canonical = `${profile.website}/`;
    const title = profile.seo.title;
    const description = profile.seo.description;

    return {
      links: [
        { rel: "stylesheet", href: shahadCss },
        { rel: "canonical", href: canonical },
      ],
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
        { property: "og:type", content: "profile" },
        { property: "og:url", content: canonical },
        { name: "twitter:title", content: title },
        { name: "twitter:description", content: description },
      ],
    };
  },
  component: Home,
});

function Home() {
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": `${profile.website}/#person`,
    name: profile.name,
    alternateName: "SHAHADPATHAN",
    jobTitle: "Computer Engineering Student · AI & Data Science",
    description: profile.seo.description,
    url: `${profile.website}/`,
    image: `${profile.website}/shahad-profile.png`,
    email: `mailto:${profile.email}`,
    telephone: profile.phone,
    address: {
      "@type": "PostalAddress",
      addressLocality: "Mahesana",
      addressRegion: "Gujarat",
      addressCountry: "IN",
    },
    sameAs: [profile.github, profile.linkedin],
    alumniOf: {
      "@type": "EducationalOrganization",
      name: profile.institution,
    },
    knowsAbout: [
      "Artificial Intelligence",
      "Data Science",
      "Machine Learning",
      "Computer Vision",
      "Python",
      "React",
      "TypeScript",
      "FastAPI",
      "SQL",
    ],
  };

  const websiteSchema = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${profile.website}/#website`,
    name: profile.name,
    alternateName: ["Shahad Pathan Portfolio", "SHAHADPATHAN"],
    url: `${profile.website}/`,
    description: profile.seo.description,
    inLanguage: "en-IN",
    publisher: { "@id": `${profile.website}/#person` },
  };

  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${profile.website}/#profilepage`,
    url: `${profile.website}/`,
    name: profile.seo.title,
    description: profile.seo.description,
    inLanguage: "en-IN",
    isPartOf: { "@id": `${profile.website}/#website` },
    mainEntity: { "@id": `${profile.website}/#person` },
  };

  return (
    <div className="min-h-screen bg-background">
      {/* SP entrance animation */}
      <InitialLoader />

      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[60] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground"
      >
        Skip to content
      </a>

      <Navbar />

      <main id="main">
        {/* Hero with interactive particle art */}
        <Hero />

        {/* Verified Credibility Highlights */}
        <CredibilityStrip />

        {/* About Section with GTU ('28) background & Focus Cards */}
        <About />
        <GitHubActivity />

        {/* Categorized Skills */}
        <Skills />

        {/* Real Featured Projects with Uniform Card Sizing */}
        <FeaturedProjects />

        {/* Professional Experience */}
        <Experience />

        {/* Awards & Certifications with Verification */}
        <Awards />

        {/* Interactive Resume & Verified PDF Section */}
        <ResumeSection />

        {/* Full Contact Us Section */}
        <Contact />
      </main>

      <Footer />

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([profilePageSchema, personSchema, websiteSchema]),
        }}
      />
    </div>
  );
}
