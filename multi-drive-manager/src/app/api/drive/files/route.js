import { google } from 'googleapis';
import { oauth2Client } from '@/lib/googleClient';
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function GET() {
  const cookieStore = await cookies();
  const accountsCookie = cookieStore.get('drive_accounts');

  if (!accountsCookie) {
    return NextResponse.json({ files: [], accounts: [] });
  }

  let accounts = [];
  try {
    accounts = JSON.parse(accountsCookie.value);
  } catch (error) {
    return NextResponse.json({ error: 'Cookie parse failed' }, { status: 500 });
  }

  let allFiles = [];

  for (const account of accounts) {
    try {
      oauth2Client.setCredentials({
        access_token: account.access_token,
        refresh_token: account.refresh_token,
      });

      const drive = google.drive({ version: 'v3', auth: oauth2Client });

      const response = await drive.files.list({
        pageSize: 100, // Limit 100 files per account
        fields: 'files(id, name, mimeType, webViewLink, webContentLink, iconLink, thumbnailLink, size)',
        q: "trashed=false",
      });

      const accountFiles = response.data.files.map(file => ({
        ...file,
        ownerEmail: account.email,
        ownerPicture: account.picture
      }));

      allFiles = [...allFiles, ...accountFiles];

    } catch (error) {
      console.error(`Error fetching for ${account.email}:`, error.message);
      continue;
    }
  }

  return NextResponse.json({ 
    files: allFiles,
    accounts: accounts.map(a => ({ email: a.email, picture: a.picture }))
  });
}