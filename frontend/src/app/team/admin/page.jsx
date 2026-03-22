"use client";
import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";

export default function AdminDashboard() {
  const [members, setMembers] = useState([]);
  const [formData, setFormData] = useState({
    name: "", ini: "", role: "", bio: "", tags: "", li: "", adminSecret: ""
  });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const fetchMembers = async () => {
    const res = await fetch("/api/team");
    if (res.ok) setMembers(await res.json());
  };

  useEffect(() => { fetchMembers(); }, []);

  const handleChange = (e) => setFormData({ ...formData, [e.target.name]: e.target.value });

  const handleEdit = (member) => {
    setEditingId(member.id);
    setFormData({
      ...formData,
      name: member.name, ini: member.ini, role: member.role, bio: member.bio,
      tags: member.tags.join(", "), li: member.li
    });
    setMessage("");
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setFormData({ name: "", ini: "", role: "", bio: "", tags: "", li: "", adminSecret: formData.adminSecret });
    setMessage("");
  };

  const handleDelete = async (id) => {
    if (!formData.adminSecret) {
      setMessage("Please enter the Admin Password in the form first to delete.");
      return;
    }
    if (!confirm("Are you sure you want to permanently delete this neural link?")) return;
    
    setLoading(true);
    try {
      const res = await fetch(`/api/team/${id}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ adminSecret: formData.adminSecret })
      });
      if (res.ok) {
        setMessage("Member deleted!");
        fetchMembers();
      } else {
        const err = await res.json();
        setMessage(err.error || "Failed to delete.");
      }
    } catch { setMessage("Network error."); }
    setLoading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const tagsArray = formData.tags.split(",").map(t => t.trim()).filter(Boolean);
      
      const url = editingId ? `/api/team/${editingId}` : "/api/team";
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...formData, tags: tagsArray })
      });

      if (res.ok) {
        setMessage(`Team member ${editingId ? "updated" : "added"} successfully!`);
        setFormData({ ...formData, name: "", ini: "", role: "", bio: "", tags: "", li: "" });
        setEditingId(null);
        fetchMembers();
      } else {
        const errorData = await res.json();
        setMessage(errorData.error || "Failed to save.");
      }
    } catch (err) {
      setMessage("Error saving to database.");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-[#080C16] text-white p-6 md:p-12 font-sans relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,#080C16_90%)] opacity-40 pointer-events-none" />
      
      <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        {/* LEFT COLUMN: FORM */}
        <div className="lg:col-span-4 flex flex-col pt-8">
          <motion.div initial={{opacity:0, x:-20}} animate={{opacity:1, x:0}} className="bg-[#080C16]/80 border border-white/10 shadow-[0_0_30px_rgba(0,0,0,0.5)] rounded-2xl p-6 lg:p-8 backdrop-blur-md sticky top-12">
            <h1 className="text-2xl lg:text-3xl font-extrabold mb-6 tracking-tighter uppercase">
              {editingId ? "Edit " : "Add "} <span className="text-[#00FF88]">Member</span>
            </h1>
            
            {message && <p className={`mb-6 p-3 font-mono rounded text-xs lg:text-sm ${message.includes("success") ? "bg-[#00FF88]/20 text-[#00FF88]" : "bg-red-500/20 text-red-500"}`}>{message}</p>}
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4 lg:gap-5">
              <div className="flex gap-4">
                <input required type="text" name="name" value={formData.name} onChange={handleChange} placeholder="Full Name (e.g. John Doe)" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm" />
                <input required type="text" name="ini" value={formData.ini} onChange={handleChange} placeholder="Initials" className="w-1/3 bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm text-center font-bold" />
              </div>
              <input required type="text" name="role" value={formData.role} onChange={handleChange} placeholder="Role / Title" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm font-mono text-[#00FF88]" />
              <textarea required name="bio" value={formData.bio} onChange={handleChange} placeholder="Biography" rows={4} className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm leading-relaxed" />
              <input required type="text" name="tags" value={formData.tags} onChange={handleChange} placeholder="Tags (comma separated)" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm" />
              <input required type="url" name="li" value={formData.li} onChange={handleChange} placeholder="LinkedIn URL" className="w-full bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm" />
              
              <div className="h-px w-full bg-white/10 my-2" />
              <input required type="password" name="adminSecret" value={formData.adminSecret} onChange={handleChange} placeholder="Admin Password" className="w-full bg-[#00FF88]/5 border border-[#00FF88]/30 rounded-lg p-3 outline-none focus:border-[#00FF88] transition text-sm text-[#00FF88] placeholder-[#00FF88]/50" />
              
              <div className="flex gap-4 mt-2">
                <button disabled={loading} type="submit" className="flex-1 bg-[#00FF88] text-[#080C16] font-bold py-3 px-6 rounded-lg uppercase tracking-wide hover:shadow-[0_0_20px_rgba(0,255,136,0.3)] transition disabled:opacity-50">
                  {loading ? "..." : editingId ? "Update" : "Add"}
                </button>
                {editingId && (
                  <button type="button" onClick={handleCancelEdit} className="flex-1 bg-white/10 text-white font-bold py-3 px-6 rounded-lg uppercase tracking-wide hover:bg-white/20 transition">
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: LIST */}
        <div className="lg:col-span-8 flex flex-col pt-8 space-y-4">
          <h2 className="text-2xl font-bold uppercase tracking-wide mb-2 text-gray-400">Current Roster <span className="text-white">({members.length})</span></h2>
          <div className="flex flex-col gap-4">
            <AnimatePresence>
              {members.map(member => (
                <motion.div key={member.id} layout initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, scale:0.95}} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-5 bg-[#080C16]/60 border border-white/10 rounded-xl hover:bg-white/[0.08] transition backdrop-blur-sm shadow-[0_0_20px_rgba(0,0,0,0.5)]">
                  <div className="flex-1 pr-4">
                    <h3 className="font-bold text-lg text-white">{member.name} <span className="text-xs text-[#00FF88] font-bold ml-2 bg-[#00FF88]/10 px-2 py-0.5 rounded uppercase">{member.ini}</span></h3>
                    <p className="text-[#0088FF] text-sm font-mono mt-1 mb-2">{member.role}</p>
                    <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">{member.bio}</p>
                  </div>
                  <div className="flex gap-2 mt-4 sm:mt-0 opacity-80 hover:opacity-100 transition-opacity">
                    <button onClick={() => handleEdit(member)} className="px-4 py-2 bg-white/10 rounded text-sm font-bold uppercase hover:bg-white/20 transition hover:shadow-lg">Edit</button>
                    <button onClick={() => handleDelete(member.id)} className="px-4 py-2 bg-red-500/20 text-red-500 rounded text-sm font-bold uppercase hover:bg-red-500/40 transition hover:shadow-lg">Drop</button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {members.length === 0 && (
              <p className="text-gray-500 mt-10 text-center font-mono">No neural links established.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
