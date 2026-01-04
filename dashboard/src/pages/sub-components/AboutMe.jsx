import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import { getAbout, updateAbout, clearAboutErrors, resetAboutSlice } from "@/store/slices/aboutSlice";
import SpecialLoadingButton from "./SpecialLoadingButton";

const AboutMe = () => {
  const dispatch = useDispatch();
  const { about, loading, error, message } = useSelector((state) => state.about);

  const [name, setName] = useState(about?.name || "");
  const [shortBio, setShortBio] = useState(about?.shortBio || "");
  const [longBio, setLongBio] = useState(about?.longBio || "");
  const [resumeLink, setResumeLink] = useState(about?.resumeLink || "");
  const [profileImage, setProfileImage] = useState(null);
  const [preview, setPreview] = useState(about?.profileImage?.url || "");

  useEffect(() => {
    dispatch(getAbout());
  }, [dispatch]);

  useEffect(() => {
    if (about) {
      setName(about.name || "");
      setShortBio(about.shortBio || "");
      setLongBio(about.longBio || "");
      setResumeLink(about.resumeLink || "");
      setPreview(about.profileImage?.url || "");
    }
  }, [about]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearAboutErrors());
    }
    if (message) {
      toast.success(message);
      dispatch(resetAboutSlice());
      dispatch(getAbout());
    }
  }, [dispatch, error, message]);

  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => setPreview(reader.result);
    setProfileImage(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    formData.append("name", name);
    formData.append("shortBio", shortBio);
    formData.append("longBio", longBio);
    formData.append("resumeLink", resumeLink);
    if (profileImage) formData.append("profileImage", profileImage);
    dispatch(updateAbout(formData));
  };

  return (
    <div className="flex mt-7 justify-center items-center min-h-[100vh] sm:gap-4 sm:py-4 sm:pl-14">
      <form onSubmit={handleSubmit} className="w-[100%] px-5 md:w-[1000px]">
        <div className="space-y-12">
          <div className="border-b border-gray-900/10 pb-12">
            <h2 className="font-semibold leading-7 text-gray-900 text-3xl">ABOUT / CMS</h2>
            <div className="mt-10 flex flex-col gap-5">
              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Name</label>
                <input value={name} onChange={(e) => setName(e.target.value)} className="mt-2 block w-full rounded-md border bg-white p-2" />
              </div>

              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Short Bio</label>
                <textarea value={shortBio} onChange={(e) => setShortBio(e.target.value)} className="mt-2 block w-full rounded-md border bg-white p-2" rows={3} />
              </div>

              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Long Bio</label>
                <textarea value={longBio} onChange={(e) => setLongBio(e.target.value)} className="mt-2 block w-full rounded-md border bg-white p-2" rows={6} />
              </div>

              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Resume Link</label>
                <input value={resumeLink} onChange={(e) => setResumeLink(e.target.value)} className="mt-2 block w-full rounded-md border bg-white p-2" />
              </div>

              <div>
                <label className="block text-sm font-medium leading-6 text-gray-900">Profile Image</label>
                <input type="file" onChange={handleImage} className="mt-2 block" />
                {preview && <img src={preview} alt="preview" className="mt-3 w-40 h-40 object-cover rounded-full" />}
              </div>

            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-x-6">
          {loading ? (
            <SpecialLoadingButton content={"UPDATING ABOUT"} width={"w-56"} />
          ) : (
            <button type="submit" className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 w-56">Save</button>
          )}
        </div>
      </form>
    </div>
  );
};

export default AboutMe;
