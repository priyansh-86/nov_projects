import { getAuthUrl } from '@/lib/googleClient';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const url = getAuthUrl();
    // Browser ko Google Auth URL bhej rahe hain
    return NextResponse.json({ url });
  } catch (error) {
    console.error("Login Error:", error);
    return NextResponse.json({ error: 'Auth URL generation failed' }, { status: 500 });
  }
}