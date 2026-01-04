import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { getHero, updateHero, clearHeroErrors, resetHeroSlice } from "@/store/slices/heroSlice";
import { toast } from "react-toastify";
import SpecialLoadingButton from "./SpecialLoadingButton";

const HeroEditor = () => {
  const dispatch = useDispatch();
  const { hero, loading, error, message } = useSelector((state) => state.hero);

  const [onlineStatus, setOnlineStatus] = useState("");
  const [greeting, setGreeting] = useState("");
  const [name, setName] = useState("");
  const [roles, setRoles] = useState("");
  const [githubURL, setGithubURL] = useState("");
  const [shortText, setShortText] = useState("");
  const [resume, setResume] = useState(null);

  useEffect(() => {
    dispatch(getHero());
  }, [dispatch]);

  useEffect(() => {
    if (hero) {
      setOnlineStatus(hero.onlineStatus || "Online");
      setGreeting(hero.greeting || "Hey, I'm");
      setName(hero.name || "");
      setRoles((hero.roles || []).join(", "));
      setGithubURL(hero.githubURL || "");
      setShortText(hero.shortText || "");
    }
  }, [hero]);

  useEffect(() => {
    if (error) { toast.error(error); dispatch(clearHeroErrors()); }
    if (message) { toast.success(message); dispatch(resetHeroSlice()); dispatch(getHero()); }
  }, [dispatch, error, message]);

  const handleResume = (e) => { setResume(e.target.files[0]); };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("onlineStatus", onlineStatus);
    formData.append("greeting", greeting);
    formData.append("name", name);
    formData.append("roles", roles);
    formData.append("githubURL", githubURL);
    formData.append("shortText", shortText);
    if (resume) formData.append("resume", resume);
    dispatch(updateHero(formData));
  };

  return (
    <div className="flex mt-7 justify-center items-center min-h-[100vh] sm:gap-4 sm:py-4 sm:pl-14">
      <form onSubmit={handleSubmit} className="w-[100%] px-5 md:w-[1000px]">
        <h2 className="font-semibold leading-7 text-gray-900 text-3xl">HERO / CMS</h2>
        <div className="mt-6 grid grid-cols-1 gap-4">
          <input value={onlineStatus} onChange={(e)=>setOnlineStatus(e.target.value)} className="p-2 border rounded" placeholder="Online" />
          <input value={greeting} onChange={(e)=>setGreeting(e.target.value)} className="p-2 border rounded" placeholder="Hey, I'm" />
          <input value={name} onChange={(e)=>setName(e.target.value)} className="p-2 border rounded" placeholder="Zeeshan" />
          <input value={roles} onChange={(e)=>setRoles(e.target.value)} className="p-2 border rounded" placeholder="FULLSTACK DEVELOPER, FREELANCER" />
          <input value={githubURL} onChange={(e)=>setGithubURL(e.target.value)} className="p-2 border rounded" placeholder="https://github.com/username" />
          <textarea value={shortText} onChange={(e)=>setShortText(e.target.value)} placeholder="Short text under hero" className="p-2 border rounded" rows={3}></textarea>
          <div>
            <label className="block text-sm font-medium">Resume (PDF)</label>
            <input type="file" onChange={handleResume} />
          </div>
        </div>
        <div className="mt-6 flex items-center justify-end gap-x-6">
          {loading ? <SpecialLoadingButton content={"UPDATING HERO"} width={"w-56"} /> : <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 w-56">Save</button>}
        </div>
      </form>
    </div>
  );
};

export default HeroEditor;
