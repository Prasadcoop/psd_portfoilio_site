import {
  ExternalLink,
  Facebook,
  Github,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
} from "lucide-react";
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Typewriter } from "react-simple-typewriter";
import { Button } from "@/components/ui/button";
import axios from "axios";

const Hero = () => {
  const [user, setUser] = useState({});
  const [hero, setHero] = useState(null);
  const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

  useEffect(() => {
    const getMyProfile = async () => {
      try {
        const { data } = await axios.get(`${BASE_URL}/api/v1/user/portfolio/me`, { withCredentials: true });
        setUser(data.user);
      } catch (err) {
        console.error("Failed to fetch profile:", err?.response?.data?.message || err.message);
      }
    };
    const getHero = async () => {
      try {
        const { data } = await axios.get(`${BASE_URL}/api/v1/hero/get`);
        setHero(data.hero);
      } catch (err) {
        console.error("Failed to fetch hero:", err?.response?.data?.message || err.message);
      }
    };
    getMyProfile();
    getHero();
  }, []);
  const online = hero?.onlineStatus || "Online";
  // Prefer the dashboard profile name (user.fullName) over hero.name
  const displayName = user?.fullName || hero?.name || "";
  const greeting = `${hero?.greeting || "Hey, I'm"}${displayName ? ` ${displayName}` : ""}`;

  // Normalize roles: accept array or comma-separated string; no hardcoded defaults — backend should provide defaults
  const normalizeRoles = (val) => {
    if (!val) return [];
    if (Array.isArray(val) && val.length) return val.map((r) => String(r).trim()).filter(Boolean);
    if (typeof val === "string") {
      const parts = val.split(",").map((s) => s.trim()).filter(Boolean);
      return parts.length ? parts : [];
    }
    return [];
  };

  const roles = normalizeRoles(hero?.roles || user?.roles);

  // Subtle tagline to show when there are no roles (fallback to hero or user tagline, or a gentle generic line)
  const tagline = hero?.tagline || user?.tagline || (roles.length === 0 ? "Crafting delightful digital experiences" : null);

  // Normalize/validate external URLs; return null when not usable
  const normalizeUrl = (u) => {
    if (!u) return null;
    try {
      // If it's already an absolute URL, return it
      const url = new URL(u, "https://example.com");
      if (url.protocol === "http:" || url.protocol === "https:") return u;
      // If it was protocol relative (//), prepend https:
      if (u.startsWith("//")) return `https:${u}`;
      return u;
    } catch (e) {
      // If URL constructor fails, try simple heuristics
      if (u.includes("@") && !u.startsWith("mailto:")) return `mailto:${u}`;
      if (/^www\./i.test(u)) return `https://${u}`;
      return null;
    }
  };

  const githubLink = normalizeUrl(hero?.githubURL) || normalizeUrl(user?.githubURL) || null;
  const resumeLink = hero?.resume?.url || user?.resume?.url || null;

  // Social links (normalized) — only render icons when these are valid
  const ytLink = normalizeUrl(hero?.social?.youtubeURL) || normalizeUrl(user?.youtubeURL) || null;
  const instaLink = normalizeUrl(hero?.social?.instagramURL) || normalizeUrl(user?.instagramURL) || null;
  const facebookLink = normalizeUrl(hero?.social?.facebookURL) || normalizeUrl(user?.facebookURL) || null;
  const linkedInLink = normalizeUrl(hero?.social?.linkedInURL) || normalizeUrl(user?.linkedInURL) || null;
  const twitterLink = normalizeUrl(hero?.social?.twitterURL) || normalizeUrl(user?.twitterURL) || null;

  // Use a safe string fallback and truncate long text for layout stability
  const shortTextRaw = (hero?.shortText || user?.aboutMe || "").toString();
  const shortText = shortTextRaw.length > 300 ? shortTextRaw.slice(0, 300) + "..." : shortTextRaw;
  const [isExpanded, setIsExpanded] = useState(false);
  const isTruncated = shortTextRaw.length > 300;
  const displayedText = isExpanded ? shortTextRaw : shortText; 

  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-2">
        <span className="bg-green-400 rounded-full h-2 w-2"></span>
        <p>{online}</p>
      </div>
      <h1 className="overflow-x-hidden text-[1.3rem] sm:text-[1.75rem] 
      md:text-[2.2rem] lg:text-[2.8rem] tracking-[2px] mb-4">
        {greeting}
      </h1>
      <h1 className="text-tubeLight-effect overflow-x-hidden text-[1.3rem] 
      sm:text-[1.75rem] md:text-[2.2rem] lg:text-[2.8rem] tracking-[15px]">
        {roles && roles.length ? (
          <Typewriter
            words={roles}
            loop={50}
            cursor
            typeSpeed={70}
            deleteSpeed={50}
            delaySpeed={1000}
          />
        ) : (
          (tagline ? (
            <span className="text-sm text-slate-500 italic">{tagline}</span>
          ) : null)
        )}
      </h1>
      <div className="w-fit px-5 py-2 bg-slate-50 rounded-[20px] flex gap-5 
      items-center mt-4 md:mt-8 lg:mt-10">
        {ytLink && (
          <a href={ytLink} target="_blank" rel="noopener noreferrer">
            <Youtube className="text-red-500 w-7 h-7" />
          </a>
        )}
        {instaLink && (
          <a href={instaLink} target="_blank" rel="noopener noreferrer">
            <Instagram className="text-pink-500 w-7 h-7" />
          </a>
        )}
        {facebookLink && (
          <a href={facebookLink} target="_blank" rel="noopener noreferrer">
            <Facebook className="text-blue-800 w-7 h-7" />
          </a>
        )}
        {linkedInLink && (
          <a href={linkedInLink} target="_blank" rel="noopener noreferrer">
            <Linkedin className="text-sky-500 w-7 h-7" />
          </a>
        )}
        {twitterLink && (
          <a href={twitterLink} target="_blank" rel="noopener noreferrer">
            <Twitter className="text-blue-800 w-7 h-7" />
          </a>
        )}
      </div>
      <div className="mt-4 md:mt-8 lg:mt-10  flex gap-3">
        {githubLink ? (
          <a href={githubLink} target="_blank" rel="noopener noreferrer">
            <Button className="rounded-[30px] flex items-center gap-2 flex-row">
              <span>
                <Github />
              </span>
              <span>Github</span>
            </Button>
          </a>
        ) : null}
        {resumeLink ? (
          <a href={resumeLink} target="_blank" rel="noopener noreferrer">
            <Button className="rounded-[30px] flex items-center gap-2 flex-row">
              <span>
                <ExternalLink />
              </span>
              <span>Resume</span>
            </Button>
          </a>
        ) : null}
      </div>
      <p className="mt-8 text-xl tracking-[2px]">
        {displayedText || "—"}
        {isTruncated && (
          <button
            type="button"
            onClick={() => setIsExpanded((s) => !s)}
            className="ml-3 text-sm text-blue-500 underline"
            aria-expanded={isExpanded}
          >
            {isExpanded ? "Show less" : "Read more"}
          </button>
        )}
      </p>
      <hr className="my-8 md::my-10 " />
    </div>
  );
};

export default Hero;
