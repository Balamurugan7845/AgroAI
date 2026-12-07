"use client";

import React, { useState, useEffect } from "react";
import {
  HeartPulse,
  Plus,
  Calendar,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  PhoneCall,
  Activity,
  Droplets,
  ShieldCheck,
  X,
  Stethoscope,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { useI18n } from "@/lib/i18n";

export interface Animal {
  id: string;
  tagId: string;
  name: string;
  category: "cow" | "goat" | "sheep" | "poultry";
  breed: string;
  gender: string;
  ageMonths: number;
  dailyMilkLitres?: number;
  count?: number;
  vaccinationStatus: string;
  nextVaccinationDate?: string;
  nextVaccineName?: string;
  insurancePolicy?: string;
  healthStatus: string;
}

export default function LivestockHealthManager() {
  const { language } = useI18n();
  const isTamil = language === "ta";

  const [animals, setAnimals] = useState<Animal[]>([]);
  const [loading, setLoading] = useState(true);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Form State
  const [newName, setNewName] = useState("");
  const [newCategory, setNewCategory] = useState<"cow" | "goat" | "sheep" | "poultry">("cow");
  const [newBreed, setNewBreed] = useState("Crossbred Jersey");
  const [newGender, setNewGender] = useState("Female");
  const [newAge, setNewAge] = useState("36");
  const [newMilk, setNewMilk] = useState("12");
  const [newTag, setNewTag] = useState("");
  const [newCount, setNewCount] = useState("1");
  const [addingAnimal, setAddingAnimal] = useState(false);

  const fetchAnimals = async () => {
    try {
      setLoading(true);
      const res = await api.get("/livestock/animals");
      setAnimals(res?.animals || []);
    } catch (err) {
      console.error("Failed to load animals:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnimals();
  }, []);

  const handleAddAnimal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    try {
      setAddingAnimal(true);
      const res = await api.post("/livestock/animals", {
        name: newName,
        category: newCategory,
        breed: newBreed,
        gender: newGender,
        ageMonths: Number(newAge),
        dailyMilkLitres: Number(newMilk),
        earTagNumber: newTag,
        count: Number(newCount),
      });

      if (res?.success) {
        setAddModalOpen(false);
        setNewName("");
        fetchAnimals();
      }
    } catch (err: any) {
      alert("Failed to add animal: " + err.message);
    } finally {
      setAddingAnimal(false);
    }
  };

  const handleDeleteAnimal = async (id: string) => {
    if (!confirm("Are you sure you want to remove this animal record?")) return;
    try {
      await api.delete(`/livestock/animals/${id}`);
      fetchAnimals();
    } catch (err: any) {
      alert("Failed to delete animal: " + err.message);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Add Animal Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm">
        <div>
          <h3 className="font-bold text-slate-900 dark:text-white text-base flex items-center gap-2">
            <HeartPulse className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
            <span>{isTamil ? "கால்நடை சுகாதார மேலாண்மை & தடுப்பூசி அட்டவணை" : "Livestock Health & Vaccination Tracker"}</span>
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {isTamil
              ? "டிஜிட்டல் காது குறிப்பான் (Ear Tag ID), தடுப்பூசி நினைவூட்டல்கள் மற்றும் பால் உற்பத்தி பதிவு."
              : "Digital ear-tag profiles, vaccination reminders (FMD, PPR, Ranikhet) & veterinary helpline access."}
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold text-xs sm:text-sm shadow-md transition self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>{isTamil ? "புதிய கால்நடை சேர்" : "Register New Animal"}</span>
        </button>
      </div>

      {/* Emergency Veterinary Contact Banner */}
      <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-500/20 flex items-center justify-center shrink-0">
            <PhoneCall className="w-5 h-5 text-emerald-700 dark:text-emerald-400" />
          </div>
          <div>
            <span className="font-bold text-slate-900 dark:text-white text-sm">
              24x7 Government Veterinary Toll-Free Emergency Helpline: <span className="text-emerald-700 dark:text-emerald-400 font-mono text-base font-black">1962</span>
            </span>
            <p className="text-slate-600 dark:text-slate-300 text-[11px] mt-0.5">
              Dial 1962 from anywhere in Tamil Nadu for Mobile Veterinary Clinic (நடமாடும் கால்நடை மருத்துவ ஊர்தி) & emergency on-farm attendance.
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-emerald-600 text-white dark:bg-emerald-500 dark:text-slate-950 font-extrabold text-[11px] self-start sm:self-auto shrink-0 shadow-xs">
          Govt. Free Service
        </span>
      </div>

      {/* Animal Profiles Grid */}
      <div className="space-y-3">
        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm">
          Registered Herd Profiles ({animals.length})
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {animals.map((ani) => (
            <div
              key={ani.id}
              className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-600/40 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-2xl">
                      {ani.category === "cow" ? "🐄" : ani.category === "goat" || ani.category === "sheep" ? "🐐" : "🐓"}
                    </span>
                    <div>
                      <h4 className="font-bold text-slate-900 dark:text-white text-sm">{ani.name}</h4>
                      <span className="text-[10px] font-mono text-emerald-800 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/60 px-2 py-0.5 rounded border border-emerald-200 dark:border-emerald-500/20">
                        Tag: {ani.tagId}
                      </span>
                    </div>
                  </div>

                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      ani.vaccinationStatus === "UP_TO_DATE"
                        ? "bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-500/40"
                        : "bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-300 dark:border-amber-500/40"
                    }`}
                  >
                    {ani.vaccinationStatus === "UP_TO_DATE" ? "Vaccinated ✓" : "Vaccine Due Soon ⚠️"}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-2 text-xs pt-1 text-slate-600 dark:text-slate-300">
                  <p><strong>Breed:</strong> {ani.breed}</p>
                  <p><strong>Age:</strong> {ani.ageMonths} months</p>
                  {ani.dailyMilkLitres !== undefined && ani.dailyMilkLitres > 0 && (
                    <p className="text-emerald-700 dark:text-emerald-400"><strong>Daily Yield:</strong> {ani.dailyMilkLitres} Litres</p>
                  )}
                  {ani.count && ani.count > 1 && (
                    <p><strong>Flock Size:</strong> {ani.count} birds/animals</p>
                  )}
                  {ani.insurancePolicy && (
                    <p className="text-[11px] text-slate-500 dark:text-slate-400"><strong>Insurance:</strong> {ani.insurancePolicy}</p>
                  )}
                </div>

                {ani.nextVaccineName && (
                  <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 text-[11px] flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">
                      Next Due: <strong className="text-amber-700 dark:text-amber-300">{ani.nextVaccineName}</strong>
                    </span>
                    <span className="font-mono text-slate-700 dark:text-slate-300">{ani.nextVaccinationDate}</span>
                  </div>
                )}
              </div>

              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs">
                <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold">Status: {ani.healthStatus}</span>
                <button
                  onClick={() => handleDeleteAnimal(ani.id)}
                  className="p-1 rounded text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition"
                  title="Remove Animal Record"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Official Tamil Nadu Livestock Vaccination Calendar */}
      <div className="p-5 rounded-2xl bg-white dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
        <h4 className="font-bold text-slate-900 dark:text-white text-xs sm:text-sm flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>Official Tamil Nadu Livestock Vaccination Calendar</span>
        </h4>

        <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="w-full text-left text-xs text-slate-700 dark:text-slate-300">
            <thead className="bg-slate-100 dark:bg-slate-950 text-slate-600 dark:text-slate-400 uppercase text-[10px]">
              <tr>
                <th className="p-2.5">Livestock Category</th>
                <th className="p-2.5">Disease / Vaccine</th>
                <th className="p-2.5">Recommended Age / Schedule</th>
                <th className="p-2.5">Frequency & Period</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800/60">
              <tr>
                <td className="p-2.5 font-bold text-emerald-700 dark:text-emerald-400">Cow / Dairy Cattle</td>
                <td className="p-2.5">Foot and Mouth Disease (FMD / கோமாரி நோய்)</td>
                <td className="p-2.5">4 Months and above</td>
                <td className="p-2.5">Bi-annual (March & September) • 100% Free by Govt</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-emerald-700 dark:text-emerald-400">Cow / Dairy Cattle</td>
                <td className="p-2.5">Haemorrhagic Septicaemia (HS / தொண்டை அடைப்பான்)</td>
                <td className="p-2.5">6 Months and above</td>
                <td className="p-2.5">Annual (Pre-monsoon May / June)</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-amber-700 dark:text-amber-400">Goat & Sheep</td>
                <td className="p-2.5">Peste des Petits Ruminants (PPR / ஆட்டுக்கொல்லி நோய்)</td>
                <td className="p-2.5">3 Months onwards</td>
                <td className="p-2.5">Once in 3 years • Highly Protective</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-amber-700 dark:text-amber-400">Goat & Sheep</td>
                <td className="p-2.5">Enterotoxaemia (ET / துள்ளு நோய்)</td>
                <td className="p-2.5">4 Months onwards</td>
                <td className="p-2.5">Annual (Pre-monsoon October / November)</td>
              </tr>
              <tr>
                <td className="p-2.5 font-bold text-rose-700 dark:text-rose-400">Hen / Country Poultry</td>
                <td className="p-2.5">Ranikhet Disease (RD / வெள்ளைக் கழிச்சல்)</td>
                <td className="p-2.5">Day 7 (Lasota eye drops); Week 8 (R2B injection)</td>
                <td className="p-2.5">Every 6 months booster</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* REGISTER ANIMAL MODAL */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-3xl w-full max-w-lg p-6 space-y-4 shadow-2xl text-slate-900 dark:text-white">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-3">
              <h3 className="font-bold text-slate-900 dark:text-white text-base">
                Register New Livestock Animal
              </h3>
              <button
                onClick={() => setAddModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 dark:hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddAnimal} className="space-y-3 text-xs">
              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  Animal Name / Label
                </label>
                <input
                  type="text"
                  required
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Lakshmi / Ganga / Flock #1"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Category
                  </label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="cow">Cow / Dairy Cattle</option>
                    <option value="goat">Goat</option>
                    <option value="sheep">Sheep</option>
                    <option value="poultry">Hen / Country Chicken</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Breed
                  </label>
                  <input
                    type="text"
                    value={newBreed}
                    onChange={(e) => setNewBreed(e.target.value)}
                    placeholder="e.g. Crossbred HF / Tellicherry"
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Age (Months)
                  </label>
                  <input
                    type="number"
                    value={newAge}
                    onChange={(e) => setNewAge(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Daily Milk (Litres)
                  </label>
                  <input
                    type="number"
                    step="0.5"
                    value={newMilk}
                    onChange={(e) => setNewMilk(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                    Animal Count
                  </label>
                  <input
                    type="number"
                    value={newCount}
                    onChange={(e) => setNewCount(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-700 dark:text-slate-300 font-semibold mb-1">
                  12-digit Ear Tag Number (Optional)
                </label>
                <input
                  type="text"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  placeholder="e.g. TN-142-9843 (From Veterinary Hospital)"
                  className="w-full px-3 py-2 rounded-xl bg-slate-50 dark:bg-slate-950 border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <button
                type="submit"
                disabled={addingAnimal}
                className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 dark:bg-emerald-500 dark:hover:bg-emerald-400 text-white dark:text-slate-950 font-bold text-xs transition shadow-md mt-2"
              >
                {addingAnimal ? "Registering Animal..." : "Save Animal to Herd Registry"}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

