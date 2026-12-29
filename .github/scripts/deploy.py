import ftplib
import os
import io
import sqlite3
import tempfile
import urllib.request
import json
import ssl
import sys
import time

if hasattr(sys.stdout, 'reconfigure'):
    sys.stdout.reconfigure(encoding='utf-8')

HOST = os.environ.get("FTP_HOST", "82.198.228.113")
USER = os.environ.get("FTP_USER", "u161125044.arabialivetv.com")
PASS = os.environ.get("FTP_PASS", "Azeema_2020_Smsm")

# Determine repository root
repo_root = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))

backend_files = [
    "server.js",
    "database.js",
    "channels_data.js",
    "clubs_catalog.js",
    "live_score_service.js",
    "package.json",
    "index.html",
    "admin.html",
    "style.css",
    "app.js",
    "admin.js",
    "ads.txt",
    "robots.txt",
    "sw.js",
    "manifest.json",
    "arabia-live-tv.apk",
    "arabia-live-tv.mobileconfig",
    "channels_backup_v5.5.json",
    "channels_backup_v6.1.json"
]

frontend_files = [
    "index.html",
    "admin.html",
    "style.css",
    "app.js",
    "admin.js",
    "channels_data.js",
    "clubs_catalog.js",
    "live_score_service.js",
    "ads.txt",
    "robots.txt",
    "sw.js",
    "manifest.json",
    "arabia-live-tv.apk"
]

print(f"Connecting to Production FTP ({HOST})...")
ftp = ftplib.FTP(HOST, timeout=60)
ftp.login(USER, PASS)
print("✅ FTP logged in successfully!")

# Detect Node.js versions
targets = ["/hbuilds/current/nodejs"]
scan_dirs = ["/hbuilds/current/nodejs", "/public_html", "/"]
try:
    ftp.cwd("/hbuilds/versions")
    versions = [v for v in ftp.nlst() if v not in ['.', '..']]
    print("Detected version directories:", versions)
    for v in versions:
        targets.append(f"/hbuilds/versions/{v}/nodejs")
        scan_dirs.append(f"/hbuilds/versions/{v}/nodejs")
        scan_dirs.append(f"/hbuilds/versions/{v}")
except Exception as e:
    print("Warning inspecting /hbuilds/versions:", e)

# Scan Hostinger directories for any fuller SQLite DB (e.g. > 113 channels) and preserve it
best_db = {"channels": 0, "radios": 0, "path": None, "src": None}
inspect_tmp = tempfile.mkdtemp(prefix="altv_inspect_")
for idx, sdir in enumerate(dict.fromkeys(scan_dirs)):
    try:
        ftp.cwd(sdir)
        entries = ftp.nlst()
    except Exception:
        continue
    db_names = [os.path.basename(e) for e in entries if os.path.basename(e).endswith(".db")]
    for dname in db_names:
        local_dir = os.path.join(inspect_tmp, f"{idx}_{dname}")
        os.makedirs(local_dir, exist_ok=True)
        local_db = os.path.join(local_dir, dname)
        try:
            with open(local_db, "wb") as lf:
                ftp.retrbinary(f"RETR {dname}", lf.write)
            for suffix in ("-wal", "-shm"):
                side = dname + suffix
                if any(os.path.basename(e) == side for e in entries):
                    try:
                        with open(os.path.join(local_dir, side), "wb") as sf:
                            ftp.retrbinary(f"RETR {side}", sf.write)
                    except Exception:
                        pass
            conn = sqlite3.connect(local_db)
            try:
                conn.execute("PRAGMA wal_checkpoint(TRUNCATE);")
            except Exception:
                pass
            ch_cnt = conn.execute("SELECT COUNT(*) FROM channels").fetchone()[0]
            rad_cnt = conn.execute("SELECT COUNT(*) FROM radios").fetchone()[0]
            conn.close()
            print(f"Inspected {sdir}/{dname}: channels={ch_cnt}, radios={rad_cnt}")
            if ch_cnt > best_db["channels"]:
                best_db = {"channels": ch_cnt, "radios": rad_cnt, "path": local_db, "src": f"{sdir}/{dname}"}
        except Exception as e:
            print(f"Skip inspect {sdir}/{dname}: {e}")

restored_db_path = None
if best_db["channels"] > 113 and best_db["path"]:
    print(f"Found fuller database at {best_db['src']} ({best_db['channels']} channels, {best_db['radios']} radios); preparing restore...")
    conn = sqlite3.connect(best_db["path"])
    try:
        conn.execute("PRAGMA wal_checkpoint(TRUNCATE);")
        conn.execute("PRAGMA journal_mode=DELETE;")
        conn.execute("INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES ('v55_snapshot_synced', '1', datetime('now'))")
        conn.execute("INSERT OR REPLACE INTO site_settings (key, value, updated_at) VALUES ('v61_snapshot_synced', '1', datetime('now'))")
        conn.commit()
        restored_db_path = best_db["path"]
    except Exception as e:
        print("Error preparing restored DB:", e)
    finally:
        conn.close()

# Upload backend and app files to nodejs targets
for target in targets:
    print(f"\n==========================================")
    print(f"Uploading files to target: {target}")
    try:
        ftp.cwd(target)
    except Exception as e:
        print(f"Could not cwd to {target}: {e}")
        continue

    for fname in backend_files:
        fpath = os.path.join(repo_root, fname)
        if os.path.exists(fpath):
            with open(fpath, "rb") as f:
                ftp.storbinary(f"STOR {fname}", f)
            print(f"  -> Uploaded {fname} ({os.path.getsize(fpath)} bytes)")

    # Remove stale static sitemap.xml so Express /sitemap.xml route handles it
    try:
        ftp.delete("sitemap.xml")
        print(f"  -> Removed stale sitemap.xml from {target}")
    except Exception:
        pass

    # If a fuller (>113 channels) DB was recovered from another build dir, restore it cleanly
    if restored_db_path and os.path.exists(restored_db_path):
        try:
            for stale_wal in ("altv_database.db-wal", "altv_database.db-shm"):
                try:
                    ftp.delete(stale_wal)
                except Exception:
                    pass
            with open(restored_db_path, "rb") as dbf:
                ftp.storbinary("STOR altv_database.db", dbf)
            print(f"  -> ✅ Restored fuller altv_database.db ({best_db['channels']} channels) to {target}")
        except Exception as e:
            print(f"  -> Notice restoring altv_database.db to {target}: {e}")

    # Upload top-level assets (e.g. og-image-1200x630.png) to backend target
    assets_root = os.path.join(repo_root, "assets")
    if os.path.exists(assets_root):
        try:
            try:
                ftp.mkd(f"{target}/assets")
            except Exception:
                pass
            ftp.cwd(f"{target}/assets")
            for af in os.listdir(assets_root):
                apath = os.path.join(assets_root, af)
                if os.path.isfile(apath):
                    with open(apath, "rb") as f:
                        ftp.storbinary(f"STOR {af}", f)
                    print(f"  -> Uploaded assets/{af} to {target}/assets")
            ftp.cwd(target)
        except Exception as e:
            print(f"  -> Notice uploading assets to {target}: {e}")

    # Ensure tmp directory exists and touch restart.txt for Passenger reload
    try:
        try:
            ftp.mkd(f"{target}/tmp")
        except Exception:
            pass
        ftp.cwd(f"{target}/tmp")
        restart_payload = f"restart-{int(time.time())}".encode('utf-8')
        ftp.storbinary("STOR restart.txt", io.BytesIO(restart_payload))
        print(f"  -> ✅ Touched {target}/tmp/restart.txt")
    except Exception as e:
        print(f"  -> Notice touching restart in {target}: {e}")

# Upload static frontend files to /public_html
print("\n==========================================")
print("Uploading static frontend files to /public_html...")
try:
    ftp.cwd("/public_html")
    for fname in frontend_files:
        fpath = os.path.join(repo_root, fname)
        if os.path.exists(fpath):
            with open(fpath, "rb") as f:
                ftp.storbinary(f"STOR {fname}", f)
            print(f"  -> Uploaded {fname} to /public_html")
    try:
        ftp.delete("sitemap.xml")
        print("  -> Removed stale sitemap.xml from /public_html")
    except Exception:
        pass
except Exception as e:
    print("Error uploading to public_html:", e)

# Upload top-level assets (e.g. og-image-1200x630.png) to /public_html/assets
assets_root = os.path.join(repo_root, "assets")
if os.path.exists(assets_root):
    try:
        try:
            ftp.mkd("/public_html/assets")
        except Exception:
            pass
        ftp.cwd("/public_html/assets")
        for af in os.listdir(assets_root):
            apath = os.path.join(assets_root, af)
            if os.path.isfile(apath):
                with open(apath, "rb") as f:
                    ftp.storbinary(f"STOR {af}", f)
                print(f"  -> Uploaded assets/{af} to /public_html/assets")
    except Exception as e:
        print("Notice uploading top-level assets:", e)

# Upload assets if available
assets_dir = os.path.join(repo_root, "assets", "logos")
if os.path.exists(assets_dir):
    try:
        try:
            ftp.mkd("/public_html/assets")
        except Exception:
            pass
        try:
            ftp.mkd("/public_html/assets/logos")
        except Exception:
            pass
        ftp.cwd("/public_html/assets/logos")
        for logo_file in os.listdir(assets_dir):
            lpath = os.path.join(assets_dir, logo_file)
            if os.path.isfile(lpath):
                with open(lpath, "rb") as f:
                    ftp.storbinary(f"STOR {logo_file}", f)
        print("  -> ✅ Assets and logos synced to /public_html/assets/logos")
    except Exception as e:
        print("Notice uploading assets:", e)


# Upload PWA icons to /public_html/assets/icons
icons_dir = os.path.join(repo_root, "assets", "icons")
if os.path.exists(icons_dir):
    try:
        try:
            ftp.mkd("/public_html/assets")
        except Exception:
            pass
        try:
            ftp.mkd("/public_html/assets/icons")
        except Exception:
            pass
        ftp.cwd("/public_html/assets/icons")
        for icon_file in os.listdir(icons_dir):
            ipath = os.path.join(icons_dir, icon_file)
            if os.path.isfile(ipath):
                with open(ipath, "rb") as f:
                    ftp.storbinary(f"STOR {icon_file}", f)
        print("  -> ✅ PWA icons synced to /public_html/assets/icons")
    except Exception as e:
        print("Notice uploading PWA icons:", e)

ftp.quit()
print("\n🎉 Deployment completed. Waiting 5s for server reload...")
time.sleep(5)

# Verify Live Production Site
print("\n==========================================")
print("Verifying Live Production Site at https://arabialivetv.com/api/health ...")
ctx = ssl.create_default_context()
ctx.check_hostname = False
ctx.verify_mode = ssl.CERT_NONE

success = False
for attempt in range(1, 5):
    try:
        print(f"Attempt {attempt}/4...")
        req = urllib.request.urlopen("https://arabialivetv.com/api/health", context=ctx, timeout=15)
        res = json.loads(req.read().decode('utf-8'))
        print("✅ Health Response:", json.dumps(res, indent=2))
        if res.get("status") == "online":
            success = True
            print("\n🚀 SUCCESS! Production server is ONLINE and verified.")
            break
    except Exception as e:
        print(f"Verification error (attempt {attempt}):", e)
    time.sleep(3)

if not success:
    print("⚠️ Warning: Health verification did not respond with online status yet.")

# Verify ads.txt
try:
    print("\nVerifying https://arabialivetv.com/ads.txt ...")
    req_ads = urllib.request.urlopen("https://arabialivetv.com/ads.txt", context=ctx, timeout=10)
    ads_content = req_ads.read().decode('utf-8').strip()
    print("✅ ads.txt content on Live Server:\n", ads_content)
except Exception as e:
    print("Warning verifying ads.txt:", e)
