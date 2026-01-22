# 🚨 FIX: "storage/unauthorized" Error

## The Problem
You got `storage/unauthorized`. This means Firebase is blocking your upload because of **Security Rules**.

## The Solution (Fastest)
Change your rules to allow everything.

1. Go to **Firebase Console** (https://console.firebase.google.com).
2. Go to **Storage** tab (on the left).
3. Click **Rules** tab (at the top).
4. **Delete** everything there and **Paste** this:

```
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

5. Click **Publish**.

## Why this happens?
By default, Firebase requires users to be logged in. If you are testing or your auth token expired, it blocks the upload. Making it `if true` fixes it instantly for development.

**Go change the rules now and try uploading again!** 🚀
