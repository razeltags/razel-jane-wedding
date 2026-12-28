/**
 * Razel & Jane Wedding — Instant-Live Captured Moments Photo Sharing Backend
 *
 * HOW TO SET UP (Free, ~2 minutes):
 * 1. Go to https://script.google.com while signed into your Google account.
 * 2. Click "New project", delete the placeholder code, and paste this entire file.
 * 3. Click "Deploy" -> "New deployment" -> gear icon -> "Web app":
 *      - Description: Razel & Jane Wedding Photo Gallery
 *      - Execute as: Me
 *      - Who has access: Anyone
 * 4. Click "Deploy", authorize Google Drive access when prompted, and copy the Web app URL.
 * 5. Send that URL to connect it to your wedding invitation!
 *
 * NOTE: A folder named "Razel & Jane Wedding — Captured Moments" will be created
 * automatically in your Google Drive the first time someone uploads a photo or opens the gallery.
 */

var FOLDER_NAME = 'Razel & Jane Wedding — Captured Moments';
var FOLDER_ID = ''; // Optional: paste an existing Google Drive folder ID here if you prefer
var MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB safety limit per compressed photo
var ALLOWED_MIME_TYPES = {
  'image/jpeg': true,
  'image/jpg': true,
  'image/png': true,
  'image/webp': true,
};

function getOrCreateGalleryFolder_() {
  if (FOLDER_ID && FOLDER_ID.trim()) {
    return DriveApp.getFolderById(FOLDER_ID.trim());
  }
  var existing = DriveApp.getFoldersByName(FOLDER_NAME);
  if (existing.hasNext()) {
    return existing.next();
  }
  var folder = DriveApp.createFolder(FOLDER_NAME);
  folder.setDescription('Live guest photo uploads for Razel & Jane Wedding (May 5, 2027).');
  return folder;
}

function buildPhotoRecord_(file) {
  var id = file.getId();
  var meta = {
    guestName: '',
    caption: '',
    uploadedAt: file.getDateCreated().toISOString(),
  };

  var rawDesc = file.getDescription();
  if (rawDesc) {
    try {
      var parsed = JSON.parse(rawDesc);
      if (parsed && typeof parsed === 'object') {
        meta.guestName = String(parsed.guestName || '').trim();
        meta.caption = String(parsed.caption || '').trim();
        meta.uploadedAt = String(parsed.uploadedAt || meta.uploadedAt);
      }
    } catch (_err) {
      meta.caption = String(rawDesc).trim();
    }
  }

  return {
    id: id,
    url: 'https://lh3.googleusercontent.com/d/' + id + '=w1600',
    thumbUrl: 'https://lh3.googleusercontent.com/d/' + id + '=w800',
    fallbackUrl: 'https://drive.google.com/thumbnail?id=' + id + '&sz=w1200',
    guestName: meta.guestName,
    caption: meta.caption,
    uploadedAt: meta.uploadedAt,
  };
}

function jsonResponse_(payload) {
  return ContentService.createTextOutput(JSON.stringify(payload)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function doGet(_e) {
  try {
    var folder = getOrCreateGalleryFolder_();
    var files = folder.getFiles();
    var photos = [];

    while (files.hasNext()) {
      var file = files.next();
      if (file.isTrashed()) continue;
      var mime = String(file.getMimeType() || '').toLowerCase();
      if (mime.indexOf('image/') !== 0) continue;
      photos.push(buildPhotoRecord_(file));
    }

    // Sort newest first so latest wedding moments appear right at the top of guest uploads
    photos.sort(function (a, b) {
      return new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime();
    });

    return jsonResponse_({ ok: true, photos: photos });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return jsonResponse_({ ok: false, error: 'Missing request payload.' });
    }

    var body = JSON.parse(e.postData.contents);

    // Honeypot bot guard
    if (body.website_url && String(body.website_url).trim().length > 0) {
      return jsonResponse_({ ok: true, ignored: true });
    }

    var mimeType = String(body.mimeType || 'image/jpeg').toLowerCase();
    if (!ALLOWED_MIME_TYPES[mimeType]) {
      return jsonResponse_({ ok: false, error: 'Only JPEG, PNG, or WebP photos are allowed.' });
    }

    var base64Data = String(body.imageBase64 || '');
    if (base64Data.indexOf('base64,') !== -1) {
      base64Data = base64Data.split('base64,')[1];
    }
    if (!base64Data) {
      return jsonResponse_({ ok: false, error: 'No image data received.' });
    }

    var bytes = Utilities.base64Decode(base64Data);
    if (bytes.length > MAX_FILE_BYTES) {
      return jsonResponse_({ ok: false, error: 'Photo exceeds the 5 MB upload limit.' });
    }

    var ext = mimeType === 'image/png' ? '.png' : mimeType === 'image/webp' ? '.webp' : '.jpg';
    var guestName = String(body.guestName || '').trim().slice(0, 80);
    var caption = String(body.caption || '').trim().slice(0, 180);
    var safeGuest = guestName ? guestName.replace(/[^a-zA-Z0-9_-]+/g, '_') : 'Guest';
    var stamp = Utilities.formatDate(new Date(), 'Asia/Manila', 'yyyyMMdd_HHmmss');
    var fileName = 'RJ_' + stamp + '_' + safeGuest + ext;

    var blob = Utilities.newBlob(bytes, mimeType, fileName);
    var folder = getOrCreateGalleryFolder_();
    var file = folder.createFile(blob);

    // Make viewable by anyone with the link so it renders instantly inside Captured Moments
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

    var metadata = {
      guestName: guestName,
      caption: caption,
      uploadedAt: new Date().toISOString(),
    };
    file.setDescription(JSON.stringify(metadata));

    return jsonResponse_({ ok: true, photo: buildPhotoRecord_(file) });
  } catch (err) {
    return jsonResponse_({ ok: false, error: String(err && err.message ? err.message : err) });
  }
}
