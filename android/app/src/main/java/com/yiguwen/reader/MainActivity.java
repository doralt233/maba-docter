package com.yiguwen.reader;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(android.os.Bundle state) {
        registerPlugin(StudyFiles.class);
        registerPlugin(AppUpdater.class);
        super.onCreate(state);
    }
}
