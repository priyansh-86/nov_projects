import { google } from 'googleapis';
import { oauth2Client } from '@/lib/googleClient';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST(request) {
  try {
    const { fileId, email } = await request.json();
    const cookieStore = await cookies();
    const accountsCookie = cookieStore.get('drive_accounts');
    
    if (!accountsCookie) {
      return NextResponse.json({ error: 'No accounts connected' }, { status: 401 });
    }

    const accounts = JSON.parse(accountsCookie.value);
    const account = accounts.find(acc => acc.email === email);

    if (!account) {
      return NextResponse.json({ error: 'Account not found for this file' }, { status: 404 });
    }

    // Auth credentials set karo
    oauth2Client.setCredentials({
      access_token: account.access_token,
      refresh_token: account.refresh_token,
    });

    const drive = google.drive({ version: 'v3', auth: oauth2Client });

    // Try to move to trash
    await drive.files.update({
      fileId: fileId,
      requestBody: { trashed: true },
    });

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Delete API Error:', error.message); // Server terminal me error dikhega
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}