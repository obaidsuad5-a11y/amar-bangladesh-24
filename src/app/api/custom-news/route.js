import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/mongodb';
import News from '@/models/News';

export async function GET() {
  try {
    await connectDB();
    const news = await News.find().sort({ createdAt: -1 });
    return NextResponse.json({ success: true, news });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'ডেটাবেস থেকে সংবাদ আনা যায়নি', error: error.message },
      { status: 500 }
    );
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.title || !body.summary) {
      return NextResponse.json(
        { success: false, message: 'শিরোনাম ও সারসংক্ষেপ আবশ্যক' },
        { status: 400 }
      );
    }

    const created = await News.create({
      title: body.title,
      summary: body.summary,
      content: body.content || body.summary,
      category: body.category || 'জাতীয়',
      image: body.image || '',
      isBreaking: Boolean(body.isBreaking),
    });

    return NextResponse.json({ success: true, news: created }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'সংবাদ প্রকাশ করা যায়নি', error: error.message },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const { searchParams } = new URL(req.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, message: 'ID পাওয়া যায়নি' }, { status: 400 });
    }

    await News.findByIdAndDelete(id);
    return NextResponse.json({ success: true, message: 'সংবাদ মুছে ফেলা হয়েছে' });
  } catch (error) {
    return NextResponse.json(
      { success: false, message: 'সংবাদ ডিলিট করা যায়নি', error: error.message },
      { status: 500 }
    );
  }
}