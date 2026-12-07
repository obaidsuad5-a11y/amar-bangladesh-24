'use client';
import { useEffect, useState } from 'react';

const CATEGORIES = [
  'সব',
  'জাতীয়',
  'আন্তর্জাতিক',
  'রাজনীতি',
  'অর্থনীতি',
  'প্রযুক্তি',
  'খেলাধুলা',
  'বিনোদন',
];

export default function Home() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('সব');
  const [selectedNews, setSelectedNews] = useState(null);
  const [pollVote, setPollVote] = useState(null);

  useEffect(() => {
    fetch('/api/news')
      .then((res) => res.json())
      .then((data) => {
        setArticles(data.articles || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const filtered = articles.filter((a) => {
    const matchesSearch =
      a.title.toLowerCase().includes(search.toLowerCase()) ||
      a.summary.toLowerCase().includes(search.toLowerCase());
    const matchesCat =
      activeCategory === 'সব' || a.category === activeCategory;
    return matchesSearch && matchesCat;
  });

  const leadStory = filtered[0];
  const restStories = filtered.slice(1);
  const popularStories = articles.slice(0, 5);

  const pollOptions = [
    { id: 'metro', label: 'মেট্রোরেল বিস্তার', basePercent: 62 },
    { id: 'flyover', label: 'উড়ালপুল নির্মাণ', basePercent: 15 },
    { id: 'transport', label: 'গণপরিবহনের উন্নতি', basePercent: 23 },
  ];

  return (
    <div className="min-h-screen bg-stone-100 text-gray-900">
      {/* হেডার ও ক্যাটাগরি বার */}
      <header className="bg-red-800 text-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">আমার বাংলাদেশ ২৪</h1>
            <p className="text-xs text-red-100">
              সত্যনিষ্ঠ সংবাদ • দায়িত্বশীল সাংবাদিকতা
            </p>
          </div>

          <nav className="flex flex-wrap items-center gap-1.5">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1 rounded text-sm font-medium transition ${
                  activeCategory === cat
                    ? 'bg-white text-red-800 font-bold'
                    : 'text-red-100 hover:bg-red-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </nav>

          <input
            type="text"
            placeholder="সংবাদ খুঁজুন..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="px-3 py-1.5 rounded bg-white text-gray-900 text-sm w-52 focus:outline-none"
          />
        </div>
      </header>

      {/* ব্রেকিং নিউজ টিকার */}
      <div className="bg-neutral-900 text-white text-sm py-2 px-4 border-b border-neutral-800">
        <div className="max-w-7xl mx-auto flex items-center gap-3 overflow-hidden">
          <span className="bg-red-600 px-2.5 py-0.5 text-xs font-bold rounded shrink-0">
            ব্রেকিং নিউজ
          </span>
          <p className="truncate text-neutral-200">
            {articles[0]?.title || 'সর্বশেষ সংবাদ আপডেট হচ্ছে...'}
          </p>
        </div>
      </div>

      {/* মূল কনটেন্ট */}
      <main className="max-w-7xl mx-auto px-4 py-6 grid lg:grid-cols-12 gap-6">
        {/* বাম ও মাঝের মূল নিউজ কলাম */}
        <div className="lg:col-span-9 space-y-6">
          {loading ? (
            <div className="bg-white p-12 rounded-xl text-center text-gray-500">
              তাজা খবর লোড হচ্ছে...
            </div>
          ) : filtered.length === 0 ? (
            <div className="bg-white p-12 rounded-xl text-center text-gray-500">
              এই বিভাগে বা সার্চে কোনো সংবাদ পাওয়া যায়নি।
            </div>
          ) : (
            <>
              {/* লিড নিউজ */}
              {leadStory && (
                <article
                  onClick={() => setSelectedNews(leadStory)}
                  className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden border border-gray-200 cursor-pointer grid md:grid-cols-12"
                >
                  {leadStory.image && (
                    <img
                      src={leadStory.image}
                      alt={leadStory.title}
                      className="md:col-span-7 h-64 md:h-full object-cover w-full"
                    />
                  )}
                  <div
                    className={`${
                      leadStory.image ? 'md:col-span-5' : 'md:col-span-12'
                    } p-6 flex flex-col justify-center`}
                  >
                    <span className="text-xs font-bold text-red-700 uppercase">
                      {leadStory.category} • প্রধান সংবাদ
                    </span>
                    <h2 className="text-2xl font-bold mt-2 mb-3 leading-snug">
                      {leadStory.title}
                    </h2>
                    <p className="text-sm text-gray-600 line-clamp-4">
                      {leadStory.summary}
                    </p>
                    <span className="text-xs font-semibold text-red-700 mt-4">
                      বিস্তারিত পড়ুন →
                    </span>
                  </div>
                </article>
              )}

              {/* ৩ কলাম নিউজ গ্রিড */}
              <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-5">
                {restStories.map((news) => (
                  <article
                    key={news.id}
                    onClick={() => setSelectedNews(news)}
                    className="bg-white rounded-xl shadow-sm hover:shadow-md transition overflow-hidden border border-gray-200 cursor-pointer flex flex-col justify-between"
                  >
                    <div>
                      {news.image && (
                        <img
                          src={news.image}
                          alt={news.title}
                          className="h-40 w-full object-cover"
                        />
                      )}
                      <div className="p-4">
                        <span className="text-xs font-semibold text-red-700">
                          {news.category}
                        </span>
                        <h3 className="text-base font-bold mt-1 mb-2 leading-snug">
                          {news.title}
                        </h3>
                        <p className="text-xs text-gray-600 line-clamp-3">
                          {news.summary}
                        </p>
                      </div>
                    </div>
                    <div className="px-4 pb-4 text-xs text-gray-400">
                      বিস্তারিত পড়ুন →
                    </div>
                  </article>
                ))}
              </div>
            </>
          )}
        </div>

        {/* ডান পাশের সাইডবার */}
        <aside className="lg:col-span-3 space-y-6">
          {/* জনপ্রিয় সংবাদ */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-3">
              জনপ্রিয় সংবাদ
            </h3>
            <div className="space-y-3">
              {popularStories.map((item, idx) => (
                <div
                  key={item.id}
                  onClick={() => setSelectedNews(item)}
                  className="flex items-start gap-3 cursor-pointer group"
                >
                  <span className="text-xl font-extrabold text-red-700 leading-none mt-0.5">
                    {idx + 1}
                  </span>
                  <p className="text-sm font-medium text-gray-800 group-hover:text-red-700 leading-snug">
                    {item.title}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* আজকের জনমত পোল */}
          <div className="bg-white p-5 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-red-800 border-b pb-2 mb-3">
              আজকের জনমত পোল
            </h3>
            <p className="text-sm font-semibold text-gray-800 mb-3">
              ঢাকায় যানজট কমাতে কোনটি বেশি কার্যকর হবে?
            </p>
            <div className="space-y-2.5">
              {pollOptions.map((opt) => {
                const isSelected = pollVote === opt.id;
                const percent = isSelected ? opt.basePercent + 2 : opt.basePercent;
                return (
                  <button
                    key={opt.id}
                    onClick={() => setPollVote(opt.id)}
                    className={`w-full text-left p-2.5 rounded-lg border text-xs transition ${
                      isSelected
                        ? 'border-red-700 bg-red-50 font-bold'
                        : 'border-gray-200 hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex justify-between mb-1">
                      <span>{opt.label}</span>
                      <span>{percent}%</span>
                    </div>
                    <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-red-700 h-full"
                        style={{ width: `${Math.min(percent, 100)}%` }}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
            {pollVote && (
              <p className="text-xs text-green-700 mt-3 font-medium">
                আপনার মতামত গ্রহণ করা হয়েছে।
              </p>
            )}
          </div>
        </aside>
      </main>

      {/* ভেতরেই সংবাদ পড়ার রিডার মডাল */}
      {selectedNews && (
        <div
          onClick={() => setSelectedNews(null)}
          className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white max-w-2xl w-full max-h-[85vh] overflow-y-auto rounded-2xl p-6 shadow-xl space-y-4"
          >
            <div className="flex justify-between items-center border-b pb-3">
              <span className="text-xs font-bold text-red-700">
                {selectedNews.category}
              </span>
              <button
                onClick={() => setSelectedNews(null)}
                className="text-sm font-bold text-gray-500 hover:text-black"
              >
                ✕ বন্ধ করুন
              </button>
            </div>

            {selectedNews.image && (
              <img
                src={selectedNews.image}
                alt={selectedNews.title}
                className="w-full h-60 object-cover rounded-xl"
              />
            )}

            <h2 className="text-2xl font-bold leading-snug">
              {selectedNews.title}
            </h2>
            <p className="text-gray-700 leading-relaxed whitespace-pre-line">
              {selectedNews.summary}
            </p>

            {selectedNews.link && (
              <a
                href={selectedNews.link}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 bg-red-700 text-white text-sm px-4 py-2 rounded-lg hover:bg-red-800"
              >
                মূল সোর্সে পুরো প্রতিবেদন দেখুন ↗
              </a>
            )}
          </div>
        </div>
      )}
    </div>
  );
}