"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { DashboardLayout } from "@/components/layout/DashboardLayout";
import {
  Users,
  MessageSquare,
  ThumbsUp,
  ShieldCheck,
  Search,
  Filter,
  Plus,
  Sparkles,
  CheckCircle2,
  Clock,
  Sprout,
  Send,
  HelpCircle,
  Stethoscope
} from "lucide-react";

interface CommunityPost {
  id: string;
  author: string;
  authorRole: "farmer" | "expert" | "admin";
  district: string;
  category: string;
  title: string;
  content: string;
  likes: number;
  repliesCount: number;
  hasExpertVerifiedAnswer: boolean;
  timeAgo: string;
}

const INITIAL_POSTS: CommunityPost[] = [
  {
    id: "post-1",
    author: "Ramasamy Muthusamy",
    authorRole: "farmer",
    district: "Thiruvarur",
    category: "Pest & Disease Control",
    title: "How to manage False Smut (மஞ்சள் பொடி நோய்) in late Samba paddy?",
    content: "Seeing individual grains transformed into yellow-green spore balls after last week's drizzle. Any organic bio-fungicide or copper hydroxide spray recommendations before grain filling concludes?",
    likes: 18,
    repliesCount: 4,
    hasExpertVerifiedAnswer: true,
    timeAgo: "2 hours ago",
  },
  {
    id: "post-2",
    author: "Dr. K. Senthil Nathan, Ph.D.",
    authorRole: "expert",
    district: "TNAU Coimbatore",
    category: "Water Conservation",
    title: "Field Guide: Installing Alternate Wetting & Drying (AWD) Pani Pipe in Cauvery Delta",
    content: "Perforated 15cm PVC pani pipe allows monitoring water table down to 15cm below ground level before re-flooding to 5cm depth. Verified 30-35% canal water conservation without yield penalty.",
    likes: 42,
    repliesCount: 9,
    hasExpertVerifiedAnswer: true,
    timeAgo: "1 day ago",
  },
  {
    id: "post-3",
    author: "Kavitha Rajendran",
    authorRole: "farmer",
    district: "Thanjavur",
    category: "Government Schemes",
    title: "How long does PMKSY Drip Irrigation subsidy verification take in Papanasam block?",
    content: "Uploaded Patta and Chitta in the Document Vault last Monday. Has anyone received the field inspection date from the Assistant Director of Horticulture office recently?",
    likes: 12,
    repliesCount: 3,
    hasExpertVerifiedAnswer: false,
    timeAgo: "2 days ago",
  },
  {
    id: "post-4",
    author: "Murugan Selvam",
    authorRole: "farmer",
    district: "Nagapattinam",
    category: "Soil Health",
    title: "Incorporate Sesbania (Daincha) or Sunn hemp for coastal alluvial soils?",
    content: "Ploughing in Daincha at 45 days stage yielded 6 tons biomass/acre last year. Significant reduction in basal urea requirement. Highly recommend to delta farmers before next Kuruvai.",
    likes: 27,
    repliesCount: 6,
    hasExpertVerifiedAnswer: true,
    timeAgo: "3 days ago",
  },
];

export default function CommunityPage() {
  const [posts, setPosts] = useState<CommunityPost[]>(INITIAL_POSTS);

  useEffect(() => {
    try {
      const stored = localStorage.getItem("agroai_community_posts");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setPosts([...parsed, ...INITIAL_POSTS]);
        }
      }
    } catch {
      // ignore JSON parse error
    }
  }, []);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCategory, setNewCategory] = useState("Pest & Disease Control");
  const [likedPosts, setLikedPosts] = useState<Record<string, boolean>>({});

  const categories = [
    "all",
    "Pest & Disease Control",
    "Water Conservation",
    "Government Schemes",
    "Soil Health",
    "Machinery Sharing",
  ];

  const handleLike = (id: string) => {
    setLikedPosts((prev) => ({ ...prev, [id]: !prev[id] }));
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const isLiked = !likedPosts[id];
          return { ...p, likes: isLiked ? p.likes + 1 : p.likes - 1 };
        }
        return p;
      })
    );
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newContent.trim()) return;

    const newPost: CommunityPost = {
      id: `post-${Date.now()}`,
      author: "Balamurugan Ramanathan",
      authorRole: "farmer",
      district: "Thanjavur",
      category: newCategory,
      title: newTitle,
      content: newContent,
      likes: 1,
      repliesCount: 0,
      hasExpertVerifiedAnswer: false,
      timeAgo: "Just now",
    };

    setPosts([newPost, ...posts]);
    setNewTitle("");
    setNewContent("");
    setShowNewPostModal(false);
  };

  const filteredPosts = posts.filter((p) => {
    const matchesCategory = selectedCategory === "all" || p.category === selectedCategory;
    const matchesSearch =
      searchQuery.trim() === "" ||
      p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.district.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <DashboardLayout>
      <div className="space-y-6 pb-16">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-[var(--border)]">
          <div>
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[#168653]/15 text-[#168653] border border-[#168653]/25 mb-2">
              <Users className="w-3.5 h-3.5" />
              <span>Tamil Nadu &amp; All-India Agritech Community</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-black text-[var(--text-primary)]">
              Farmer Community &amp; Agronomist Forum
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Ask questions, exchange field practices, discover local harvest tips, and get advice verified by TNAU agricultural scientists.
            </p>
          </div>
          <Link
            href="/community/new"
            className="px-4 py-2.5 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold text-xs shadow-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Ask a Question</span>
          </Link>
        </div>

        {/* Filter and Search Bar */}
        <div className="flex flex-col sm:flex-row items-center gap-3">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--text-secondary)]" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search community discussions, crops, diseases, or districts..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-primary)] placeholder-[var(--text-secondary)]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto no-scrollbar pb-1 sm:pb-0">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setSelectedCategory(c)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  selectedCategory === c
                    ? "bg-[#168653] text-white shadow-xs"
                    : "bg-[var(--surface)] border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                }`}
              >
                {c === "all" ? "All Topics" : c}
              </button>
            ))}
          </div>
        </div>

        {/* Posts Feed */}
        <div className="space-y-4">
          {filteredPosts.length === 0 ? (
            <div className="p-12 text-center rounded-2xl bg-[var(--surface)] border border-[var(--border)] text-xs text-[var(--text-secondary)]">
              No discussions found matching your search. Be the first to start a conversation!
            </div>
          ) : (
            filteredPosts.map((post) => (
              <div
                key={post.id}
                className="p-5 rounded-2xl bg-[var(--surface)] border border-[var(--border)] shadow-xs hover:border-[#168653]/50 transition-all space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#123B2A] to-[#168653] text-white font-bold text-xs flex items-center justify-center">
                      {post.author.charAt(0)}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-[var(--text-primary)]">{post.author}</span>
                        {post.authorRole === "expert" && (
                          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-bold bg-[#168653]/15 text-[#168653] flex items-center gap-0.5">
                            <Stethoscope className="w-2.5 h-2.5" /> TNAU Expert
                          </span>
                        )}
                        <span className="text-[10px] text-[var(--text-secondary)]">&bull; {post.district}</span>
                      </div>
                      <span className="text-[10px] text-[var(--text-secondary)]">{post.timeAgo}</span>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[var(--surface-muted)] text-[var(--text-secondary)]">
                    {post.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[var(--text-primary)] mb-1">
                    {post.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {post.content}
                  </p>
                </div>

                {post.hasExpertVerifiedAnswer && (
                  <div className="p-3 rounded-xl bg-[#168653]/10 border border-[#168653]/25 flex items-center gap-2 text-xs">
                    <ShieldCheck className="w-4 h-4 text-[#168653] shrink-0" />
                    <span className="text-[11px] font-semibold text-[#123B2A] dark:text-[#86B94A]">
                      Agricultural scientist verified solution attached
                    </span>
                  </div>
                )}

                <div className="pt-2 border-t border-[var(--border)] flex items-center justify-between text-xs text-[var(--text-secondary)]">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleLike(post.id)}
                      className={`flex items-center gap-1 text-xs font-semibold transition-colors cursor-pointer ${
                        likedPosts[post.id] ? "text-[#168653]" : "hover:text-[var(--text-primary)]"
                      }`}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span>{post.likes} Helpful</span>
                    </button>
                    <span className="flex items-center gap-1">
                      <MessageSquare className="w-3.5 h-3.5" />
                      <span>{post.repliesCount} Replies</span>
                    </span>
                  </div>
                  <span className="text-[11px] text-[#168653] font-semibold hover:underline cursor-pointer">
                    Join Discussion &rarr;
                  </span>
                </div>
              </div>
            ))
          )}
        </div>

        {/* New Question Modal */}
        {showNewPostModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              onClick={() => setShowNewPostModal(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs"
            />
            <div className="relative w-full max-w-lg bg-[var(--surface)] border border-[var(--border)] rounded-2xl p-6 shadow-2xl z-10 space-y-4 animate-slide-up">
              <h2 className="text-base font-bold text-[var(--text-primary)]">Ask the Farmer Community</h2>
              <form onSubmit={handleCreatePost} className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Category</label>
                  <select
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                  >
                    <option value="Pest & Disease Control">Pest &amp; Disease Control</option>
                    <option value="Water Conservation">Water Conservation</option>
                    <option value="Government Schemes">Government Schemes</option>
                    <option value="Soil Health">Soil Health</option>
                    <option value="Machinery Sharing">Machinery Sharing</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Question Title</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="E.g., Symptoms of Fall Armyworm in Kuruvai nursery?"
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1 text-[var(--text-primary)]">Detailed Observation &amp; Field Location</label>
                  <textarea
                    rows={4}
                    required
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                    placeholder="Describe your crop growth stage, recent weather, soil type, and any fertilizer or bio-spray already applied..."
                    className="w-full px-3 py-2 rounded-xl bg-[var(--surface)] border border-[var(--border)] text-[var(--text-primary)]"
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewPostModal(false)}
                    className="px-4 py-2 rounded-xl border border-[var(--border)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-xl bg-[#168653] hover:bg-[#123B2A] text-white font-bold"
                  >
                    Submit Question
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
