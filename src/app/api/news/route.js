import { NextResponse } from 'next/server';
import Parser from 'rss-parser';
import { connectDB } from '@/lib/mongodb';
import News from '@/models/News';

const parser = new Parser({
  customFields: {
    item: ['media:thumbnail', 'media:content', 'enclosure'],
  },
});

const CAT_LIST = ['জাতীয়', 'আন্তর্জাতিক', 'রাজনীতি', 'অর্থনীতি', 'প্রযুক্তি', 'খেলাধুলা', 'বিনোদন'];

export async function GET() {
  let customArticles = [];

  try {
    await connectDB();
    const dbNews = await News.find().sort({ createdAt: -1 });
    customArticles = dbNews.map((item) => ({
      id: item._id.toString(),
      title: item.title,
      summary: item.summary,
      content: item.content,
      link: null,
      image: item.image || null,
      publishedAt: item.createdAt,
      category: item.category || 'জাতীয়',
      isCustom: true,
    }));
  } catch (dbErr) {
    console.log('MongoDB fallback:', dbErr.message);
  }

  try {
    const feed = await parser.parseURL('https://feeds.bbci.co.uk/bengali/rss.xml');
    const rssArticles = feed.items.slice(0, 18).map((item, index) => {
      const image =
        item['media:thumbnail']?.$?.url ||
        item['media:content']?.$?.url ||
        item.enclosure?.url ||
        null;

      return {
        id: `rss-${index + 1}`,
        title: item.title,
        summary: item.contentSnippet || 'বিস্তারিত পড়তে ক্লিক করুন...',
        content: item.contentSnippet || 'বিস্তারিত পড়তে ক্লিক করুন...',
        link: item.link,
        image,
        publishedAt: item.pubDate,
        category: CAT_LIST[index % CAT_LIST.length],
      };
    });

    return NextResponse.json({
      success: true,
      articles: [...customArticles, ...rssArticles],
    });
  } catch (error) {
    if (customArticles.length > 0) {
      return NextResponse.json({ success: true, articles: customArticles });
    }
    return NextResponse.json(
      { success: false, message: 'খবর লোড হয়নি', error: error.message },
      { status: 500 }
    );
  }
}