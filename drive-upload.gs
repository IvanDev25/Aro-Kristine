/**
 * Aro & Kristine — guest photo upload to Google Drive
 * ----------------------------------------------------
 * Receives photos from index.html and saves them to the shared Drive folder.
 *
 * ONE-TIME SETUP (must be done by an account that can EDIT the Drive folder):
 *   1. Go to https://script.google.com  →  New project.
 *   2. Delete the sample code, paste this whole file, and save.
 *   3. Click Run ▶ on `testSetup` once and allow the Drive permission.
 *      The log should print the folder name.
 *   4. Deploy  →  New deployment  →  type: Web app
 *        - Execute as:     Me
 *        - Who has access: Anyone            (NOT "Anyone with Google account")
 *      Click Deploy and copy the Web app URL (ends in /exec).
 *   5. Paste that URL into UPLOAD_URL in index.html.
 *
 * If you edit this script later: Deploy → Manage deployments → Edit (pencil)
 * → Version: New version → Deploy. The URL stays the same.
 */

const FOLDER_ID = '1XuEh6i03IYNRBp0ITVjGK-QB806eAIDN';
const MAX_BYTES = 20 * 1024 * 1024; // 20 MB per photo

function doPost(e) {
  try {
    const data = JSON.parse(e.postData.contents);

    const mimeType = String(data.mimeType || '');
    if (!/^image\//.test(mimeType)) throw new Error('Only image files are allowed.');

    const bytes = Utilities.base64Decode(String(data.file || ''));
    if (!bytes.length) throw new Error('Empty file.');
    if (bytes.length > MAX_BYTES) throw new Error('File is too large.');

    const fileName = String(data.fileName || 'photo.jpg')
      .replace(/[^\w.\- ]+/g, '_')
      .slice(0, 120);

    const blob = Utilities.newBlob(bytes, mimeType, fileName);
    const file = DriveApp.getFolderById(FOLDER_ID).createFile(blob);

    return json({ ok: true, id: file.getId() });
  } catch (err) {
    return json({ ok: false, error: String((err && err.message) || err) });
  }
}

// Opening the /exec URL in a browser shows this — handy to check the deployment works.
function doGet() {
  return json({ ok: true, message: 'Photo upload endpoint is running.' });
}

// Run once from the editor to grant Drive access and confirm the folder is reachable.
function testSetup() {
  Logger.log('Uploads will go to folder: ' + DriveApp.getFolderById(FOLDER_ID).getName());
}

function json(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}
