// src/app/api/auth/callback/google/route.js
import { oauth2Client } from '@/lib/googleClient';
import { google } from 'googleapis';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET(request) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');

  if (!code) {
    return NextResponse.json({ error: 'No code found' }, { status: 400 });
  }

  try {
    // 1. Code ke badle Tokens lena
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // 2. User info fetch karna
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const userInfo = await oauth2.userinfo.get();

    const newAccount = {
      email: userInfo.data.email,
      name: userInfo.data.name,
      picture: userInfo.data.picture,
      access_token: tokens.access_token,
      refresh_token: tokens.refresh_token,
      expiry_date: tokens.expiry_date,
    };

    // 3. Cookies Logic (NEXT.JS 15 FIX: await lagana zaroori hai)
    const cookieStore = await cookies(); // <--- YAHAN CHANGE HUA HAI
    const existingCookie = cookieStore.get('drive_accounts');
    
    let accounts = [];
    if (existingCookie) {
      try {
        accounts = JSON.parse(existingCookie.value);
      } catch (e) {
        console.error("Cookie parsing error", e);
      }
    }

    // Duplicate check
    const isExisting = accounts.find(acc => acc.email === newAccount.email);
    if (!isExisting) {
      accounts.push(newAccount);
    } else {
      accounts = accounts.map(acc => acc.email === newAccount.email ? newAccount : acc);
    }

    // Cookie set karna
    cookieStore.set('drive_accounts', JSON.stringify(accounts), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 7 // 1 week
    });

    return NextResponse.redirect(new URL('/', request.url));

  } catch (error) {
    console.error('Callback Error Full Log:', error); // Terminal me error dekhne ke liye
    return NextResponse.json({ error: 'Authentication failed', details: error.message }, { status: 500 });
  }
}