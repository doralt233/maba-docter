package com.yiguwen.reader;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Build;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.BufferedInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicBoolean;

@CapacitorPlugin(name = "AppUpdater")
public class AppUpdater extends Plugin {
    private static final int MAX_REDIRECTS = 6;
    private static final int CONNECT_TIMEOUT_MS = 15000;
    private static final int READ_TIMEOUT_MS = 30000;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();
    private final AtomicBoolean cancelled = new AtomicBoolean(false);
    private final AtomicBoolean downloading = new AtomicBoolean(false);

    private File getUpdateFile(String rawName) {
        String safeName = (rawName == null || rawName.trim().isEmpty())
            ? "maba-docter-update.apk"
            : rawName.replaceAll("[^a-zA-Z0-9._-]", "_");
        if (!safeName.toLowerCase().endsWith(".apk")) {
            safeName = safeName + ".apk";
        }
        File dir = new File(getContext().getCacheDir(), "updates");
        if (!dir.exists()) {
            dir.mkdirs();
        }
        return new File(dir, safeName);
    }

    private void emitProgress(int progress, long downloaded, long total) {
        JSObject payload = new JSObject();
        payload.put("progress", progress);
        payload.put("downloadedBytes", downloaded);
        payload.put("totalBytes", total);
        notifyListeners("downloadProgress", payload);
    }

    private HttpURLConnection openFollowingRedirects(String startUrl) throws IOException {
        String current = startUrl;
        for (int i = 0; i <= MAX_REDIRECTS; i++) {
            URL url = new URL(current);
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setInstanceFollowRedirects(false);
            conn.setConnectTimeout(CONNECT_TIMEOUT_MS);
            conn.setReadTimeout(READ_TIMEOUT_MS);
            conn.setRequestProperty("User-Agent", "ZhongyiDaxuexi-Android-Updater/1.0");
            conn.setRequestProperty("Accept", "application/vnd.android.package-archive, application/octet-stream, */*");
            int code = conn.getResponseCode();
            if (code == HttpURLConnection.HTTP_MOVED_PERM
                || code == HttpURLConnection.HTTP_MOVED_TEMP
                || code == HttpURLConnection.HTTP_SEE_OTHER
                || code == 307
                || code == 308) {
                String location = conn.getHeaderField("Location");
                conn.disconnect();
                if (location == null || location.trim().isEmpty()) {
                    throw new IOException("Redirect without Location header");
                }
                current = new URL(url, location).toString();
                continue;
            }
            if (code < 200 || code >= 300) {
                conn.disconnect();
                throw new IOException("HTTP " + code);
            }
            return conn;
        }
        throw new IOException("Too many redirects");
    }

    private boolean isValidApkZip(File file) {
        if (!file.exists() || file.length() < 1024) return false;
        try (FileInputStream fis = new FileInputStream(file)) {
            int b0 = fis.read();
            int b1 = fis.read();
            return b0 == 0x50 && b1 == 0x4B; // 'P', 'K'
        } catch (IOException ignored) {
            return false;
        }
    }

    private String launchInstaller(File apkFile) {
        Context ctx = getContext();
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O
            && !ctx.getPackageManager().canRequestPackageInstalls()) {
            Intent permIntent = new Intent(
                Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES,
                Uri.parse("package:" + ctx.getPackageName())
            );
            permIntent.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK);
            ctx.startActivity(permIntent);
            return "permission_required";
        }
        Uri contentUri = FileProvider.getUriForFile(
            ctx,
            ctx.getPackageName() + ".fileprovider",
            apkFile
        );
        Intent installIntent = new Intent(Intent.ACTION_VIEW);
        installIntent.setDataAndType(contentUri, "application/vnd.android.package-archive");
        installIntent.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION | Intent.FLAG_ACTIVITY_NEW_TASK);
        ctx.startActivity(installIntent);
        return "installing";
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelled.set(true);
        call.resolve();
    }

    @PluginMethod
    public void installDownloaded(PluginCall call) {
        String fileName = call.getString("fileName", "maba-docter-update.apk");
        File target = getUpdateFile(fileName);
        if (!isValidApkZip(target)) {
            call.reject("安装包不存在或已损坏，请重新下载");
            return;
        }
        try {
            String status = launchInstaller(target);
            JSObject res = new JSObject();
            res.put("status", status);
            call.resolve(res);
        } catch (Exception err) {
            call.reject("无法拉起系统安装界面：" + err.getMessage(), err);
        }
    }

    @PluginMethod
    public void downloadAndInstall(PluginCall call) {
        String urlStr = call.getString("url");
        if (urlStr == null || urlStr.trim().isEmpty()) {
            call.reject("缺少安装包下载地址");
            return;
        }
        if (!downloading.compareAndSet(false, true)) {
            call.reject("正在下载中，请稍候");
            return;
        }
        cancelled.set(false);
        String fileName = call.getString("fileName", "maba-docter-update.apk");
        File targetFile = getUpdateFile(fileName);
        File tempFile = new File(targetFile.getParentFile(), targetFile.getName() + ".part");

        executor.execute(() -> {
            HttpURLConnection conn = null;
            try {
                // 清理旧安装包，避免占用缓存空间
                File parent = targetFile.getParentFile();
                if (parent != null && parent.isDirectory()) {
                    File[] oldFiles = parent.listFiles();
                    if (oldFiles != null) {
                        for (File f : oldFiles) {
                            if (!f.equals(tempFile)) {
                                f.delete();
                            }
                        }
                    }
                }

                conn = openFollowingRedirects(urlStr.trim());
                long total = conn.getContentLengthLong();
                long downloaded = 0;
                int lastPct = -1;
                long lastEmit = 0;

                emitProgress(0, 0, total);

                try (
                    InputStream in = new BufferedInputStream(conn.getInputStream());
                    FileOutputStream out = new FileOutputStream(tempFile)
                ) {
                    byte[] buffer = new byte[16384];
                    int read;
                    while ((read = in.read(buffer)) != -1) {
                        if (cancelled.get()) {
                            tempFile.delete();
                            call.reject("Cancelled");
                            return;
                        }
                        out.write(buffer, 0, read);
                        downloaded += read;
                        long now = System.currentTimeMillis();
                        int pct = total > 0 ? (int) Math.min(99, (downloaded * 100L) / total) : -1;
                        if (pct != lastPct || now - lastEmit >= 250) {
                            lastPct = pct;
                            lastEmit = now;
                            emitProgress(pct, downloaded, total);
                        }
                    }
                    out.flush();
                }

                if (!isValidApkZip(tempFile)) {
                    tempFile.delete();
                    call.reject("下载的文件不是有效的 APK 安装包，请重试或改用浏览器下载");
                    return;
                }

                if (targetFile.exists()) {
                    targetFile.delete();
                }
                if (!tempFile.renameTo(targetFile)) {
                    throw new IOException("重命名安装包失败");
                }

                emitProgress(100, downloaded, total > 0 ? total : downloaded);
                String status = launchInstaller(targetFile);
                JSObject res = new JSObject();
                res.put("status", status);
                res.put("fileName", targetFile.getName());
                call.resolve(res);
            } catch (Exception err) {
                tempFile.delete();
                call.reject("下载失败：" + (err.getMessage() != null ? err.getMessage() : "网络异常"), err);
            } finally {
                if (conn != null) {
                    conn.disconnect();
                }
                downloading.set(false);
            }
        });
    }
}
