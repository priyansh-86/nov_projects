import { google } from 'googleapis';
import { oauth2Client } from '@/lib/googleClient'; // Import helper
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

  // Har connected account ke liye loop chalayenge
  for (const account of accounts) {
    try {
      // Credentials set karo
      oauth2Client.setCredentials({
        access_token: account.access_token,
        refresh_token: account.refresh_token,
      });

      const drive = google.drive({ version: 'v3', auth: oauth2Client });

      // Google Drive se files list maango
      const response = await drive.files.list({
        pageSize: 200, // Abhi ke liye sirf top 10 files per account
        fields: 'files(id, name, mimeType, webViewLink, webContentLink, iconLink, thumbnailLink, size)',
        q: "trashed=false", // Deleted files mat dikhao
      });

      // Files ke saath account ka email bhi jod do taaki pata chale kiski file hai
      const accountFiles = response.data.files.map(file => ({
        ...file,
        ownerEmail: account.email,
        ownerPicture: account.picture
      }));

      allFiles = [...allFiles, ...accountFiles];

    } catch (error) {
      console.error(`Error fetching files for ${account.email}:`, error.message);
      // Agar ek account fail ho toh baki chalne chahiye, isliye continue
      continue;
    }
  }

  return NextResponse.json({ 
    files: allFiles,
    accounts: accounts.map(a => ({ email: a.email, picture: a.picture })) // Frontend ko accounts ki info bhi bhej rahe hain
  });
}