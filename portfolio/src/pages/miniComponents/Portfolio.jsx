import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import axios from "axios";
import React, { useEffect, useState, useCallback, useRef } from "react";
import { Link } from "react-router-dom";

const BASE_URL = import.meta.env.VITE_BACKEND_URL || "http://localhost:4000";

const Portfolio = () => {
  const [viewAll, setViewAll] = useState(false);
  const [projects, setProjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const mountedRef = useRef(true);

  const getMyProjects = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data } = await axios.get(`${BASE_URL}/api/v1/project/getall`, { withCredentials: true });
      if (mountedRef.current) {
        setProjects(data.projects);
        setLastUpdated(Date.now());
      }
    } catch (err) {
      console.error("Failed to fetch projects:", err?.response?.data || err.message);
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    getMyProjects();
    const interval = setInterval(() => {
      // Only poll when the tab/window is visible to avoid unnecessary requests
      if (document.visibilityState === "visible") getMyProjects();
    }, 15000); // refresh every 15s

    return () => {
      mountedRef.current = false;
      clearInterval(interval);
    };
  }, [getMyProjects]);

  return (
    <div>
      <div className="relative mb-12">
        <h1
          className="hidden sm:flex gap-4 items-center text-[2rem] sm:text-[2.75rem] md:text-[3rem] 
          lg:text-[3.8rem] leading-[56px] md:leading-[67px] lg:leading-[90px] tracking-[15px] 
          mx-auto w-fit font-extrabold about-h1"
          style={{
            background: "hsl(222.2 84% 4.9%)",
          }}
        >
          MY{" "}
          <span className="text-tubeLight-effect font-extrabold">
            PORTFOLIO
          </span>
        </h1>
        <h1
          className="flex sm:hidden gap-4 items-center text-[2rem] sm:text-[2.75rem] 
          md:text-[3rem] lg:text-[3.8rem] leading-[56px] md:leading-[67px] lg:leading-[90px] 
          tracking-[15px] mx-auto w-fit font-extrabold about-h1"
          style={{
            background: "hsl(222.2 84% 4.9%)",
          }}
        >
          MY <span className="text-tubeLight-effect font-extrabold">WORK</span>
        </h1>
        <span className="absolute w-full h-1 top-7 sm:top-7 md:top-8 lg:top-11 z-[-1] bg-slate-200"></span>
      </div>

      {/* Refresh controls */}
      <div className="flex items-center justify-end mb-4 gap-3">
        <span className="text-xs text-gray-500">Last updated: {lastUpdated ? new Date(lastUpdated).toLocaleTimeString() : "—"}</span>
        <Button
          className="h-8 px-3"
          onClick={getMyProjects}
          disabled={isLoading}
        >
          {isLoading ? "Refreshing..." : "Refresh"}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {viewAll
          ? projects &&
            projects.map((element) => {
              const shortDescription = element.description
                ? element.description.length > 120
                  ? element.description.slice(0, 120) + "..."
                  : element.description
                : "";
              return (
                <Link to={`/project/${element._id}`} key={element._id}>
                  <div className="bg-white rounded overflow-hidden shadow hover:shadow-lg transition-shadow">
                    <img
                      src={element.projectBanner && element.projectBanner.url}
                      alt={element.title}
                      className="w-full h-48 object-cover"
                      loading="lazy"
                    />
                    <div className="p-3">
                      <h3 className="font-semibold text-sm mb-1">{element.title}</h3>
                      <p className="text-xs text-gray-600 mb-1">{shortDescription}</p>
                      <p className="text-xs text-gray-500">{element.stack}</p>
                    </div>
                  </div>
                </Link>
              );
            })
          : projects &&
            projects.slice(0, 9).map((element) => {
              const shortDescription = element.description
                ? element.description.length > 120
                  ? element.description.slice(0, 120) + "..."
                  : element.description
                : "";
              return (
                <Link to={`/project/${element._id}`} key={element._id}>
                  <div className="bg-white rounded overflow-hidden shadow hover:shadow-lg transition-shadow">
                    <img
                      src={element.projectBanner && element.projectBanner.url}
                      alt={element.title}
                      className="w-full h-48 object-cover"
                      loading="lazy"
                    />
                    <div className="p-3">
                      <h3 className="font-semibold text-sm mb-1">{element.title}</h3>
                      <p className="text-xs text-gray-600 mb-1">{shortDescription}</p>
                      <p className="text-xs text-gray-500">{element.stack}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
      </div>
      {projects && projects.length > 9 && (
        <div className="w-full text-center my-9">
          <Button className="w-52" onClick={() => setViewAll(!viewAll)}>
            {viewAll ? "Show Less" : "Show More"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default Portfolio;
