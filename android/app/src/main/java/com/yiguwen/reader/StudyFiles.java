package com.yiguwen.reader;

import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.IOException;
import java.io.OutputStream;
import java.nio.charset.StandardCharsets;

@CapacitorPlugin(name = "StudyFiles")
public class StudyFiles extends Plugin {
    @PluginMethod
    public void write(PluginCall call) {
        String name = call.getString("name", "backup.json");
        Intent intent = new Intent(Intent.ACTION_CREATE_DOCUMENT)
            .addCategory(Intent.CATEGORY_OPENABLE)
            .setType("application/json")
            .putExtra(Intent.EXTRA_TITLE, name);
        startActivityForResult(call, intent, "save");
    }

    private OutputStream openSafeStream(Uri uri) throws IOException {
        try {
            OutputStream out = getContext().getContentResolver().openOutputStream(uri, "wt");
            if (out != null) return out;
        } catch (Exception ignored) {
            // 部分国产 ROM 或文档提供者不支持 "wt" 模式，自动回退至 "w" 或默认模式
        }
        try {
            OutputStream out = getContext().getContentResolver().openOutputStream(uri, "w");
            if (out != null) return out;
        } catch (Exception ignored) {
            // 回退至默认模式
        }
        return getContext().getContentResolver().openOutputStream(uri);
    }

    @ActivityCallback
    private void save(PluginCall call, ActivityResult result) {
        if (call == null) return;
        Intent data = result.getData();
        if (result.getResultCode() != Activity.RESULT_OK || data == null || data.getData() == null) {
            call.reject("Cancelled");
            return;
        }
        Uri uri = data.getData();
        String payload = call.getString("data");
        if (payload == null) {
            call.reject("Empty backup data");
            return;
        }
        getBridge().execute(() -> {
            try (OutputStream out = openSafeStream(uri)) {
                if (out == null) {
                    call.reject("Cannot open backup target");
                    return;
                }
                out.write(payload.getBytes(StandardCharsets.UTF_8));
                out.flush();
            } catch (Exception err) {
                call.reject("Cannot save backup", err);
                return;
            }
            call.resolve();
        });
    }
}
