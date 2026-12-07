'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';

const CATEGORIES = ['জাতীয়', 'আন্তর্জাতিক', 'রাজনীতি', 'অর্থনীতি', 'প্রযুক্তি', 'খেলাধুলা', 'বিনোদন'];

export default function AdminPage() {
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('জাতীয়');
  const [image, setImage] = useState('');
  const [newsList, setNewsList] = useState([]);
  const [statusMsg, setStatusMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadCustomNews() {
    const res = await fetch('/api/custom-news');
    const data = await res.json();
    if (data.success) {
      setNewsList(data.news || []);
    }
  }

  useEffect(() => {
    loadCustomNews();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg('');

    const res = await fetch('/api/custom-news', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, summary, content, category, image }),
    });

    const data = await res.json();
    setSubmitting(false);

    if (data.success) {
      setTitle('');
      setSummary('');
      setContent('');
      setImage('');
      setStatusMsg('সংবাদটি সফলভাবে প্রকাশ করা হয়েছে!');
      loadCustomNews();
    } else {
      setStatusMsg(data.message || 'সমস্যা হয়েছে');
    }
  }

  async function handleDelete(id) {
    await fetch(`/api/custom-news?id=${id}`, { method: 'DELETE' });
    loadCustomNews();
  }

  return (
    <div className="min-h-screen bg-stone-100 text-gray-900">
      <header className="bg-red-800 text-white px-6 py-4 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-bold">আমার বাংলাদেশ ২৪ — অ্যাডমিন প্যানেল</h1>
          <p className="text-xs text-red-100">নতুন সংবাদ প্রকাশ ও পরিচালনা</p>
        </div>
        <Link href="/" className="bg-white text-red-800 px-4 py-1.5 rounded text-sm font-bold">
          ← মূল পাতায় ফিরুন
        </Link>
      </header>

      <main className="max-w-5xl mx-auto p-6 grid md:grid-cols-12 gap-6">
        {/* নতুন সংবাদ লেখার ফর্ম */}
        <form onSubmit={handleSubmit} className="md:col-span-7 bg-white p-6 rounded-xl shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-red-800 border-b pb-2">নতুন সংবাদ লিখুন</h2>

          <div>
            <label className="block text-sm font-semibold mb-1">শিরোনাম *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="সংবাদের মূল শিরোনাম লিখুন"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1">বিভাগ</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full border rounded-lg px-3 py-2 text-sm bg-white"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1">ছবির লিংক (ঐচ্ছিক)</label>
              <input
                type="url"
                value={image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="https://example.com/photo.jpg"
                className="w-full border rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">সংক্ষিপ্ত সারসংক্ষেপ *</label>
            <textarea
              rows={2}
              required
              value={summary}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="হোমপেজ কার্ডে দেখানোর জন্য ২-৩ লাইনের সারসংক্ষেপ"
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-1">বিস্তারিত সংবাদ</label>
            <textarea
              rows={5}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="পুরো সংবাদটি এখানে লিখুন..."
              className="w-full border rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bg-red-700 hover:bg-red-800 text-white px-5 py-2.5 rounded-lg text-sm font-bold disabled:opacity-50"
          >
            {submitting ? 'প্রকাশ হচ্ছে...' : 'সংবাদ প্রকাশ করুন'}
          </button>

          {statusMsg && <p className="text-sm font-semibold text-green-700">{statusMsg}</p>}
        </form>

        {/* প্রকাশিত নিজস্ব সংবাদের তালিকা */}
        <div className="md:col-span-5 bg-white p-6 rounded-xl shadow-sm space-y-3">
          <h2 className="text-lg font-bold text-red-800 border-b pb-2">
            প্রকাশিত সংবাদ ({newsList.length})
          </h2>
          {newsList.length === 0 ? (
            <p className="text-sm text-gray-500">এখনো কোনো নিজস্ব সংবাদ প্রকাশ করা হয়নি।</p>
          ) : (
            <div className="space-y-3 max-h-[500px] overflow-y-auto">
              {newsList.map((item) => (
                <div key={item._id} className="border rounded-lg p-3 flex justify-between items-start gap-2">
                  <div>
                    <span className="text-xs font-bold text-red-700">{item.category}</span>
                    <h3 className="text-sm font-bold leading-snug">{item.title}</h3>
                  </div>
                  <button
                    onClick={() => handleDelete(item._id)}
                    className="text-xs text-red-600 hover:underline shrink-0"
                  >
                    ডিলিট
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}