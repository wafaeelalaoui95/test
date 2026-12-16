package io.jibly.app;

import android.net.Uri;
import android.os.Bundle;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.BridgeWebViewClient;

public class MainActivity extends BridgeActivity {

    @Override
    public void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);

        bridge.setWebViewClient(
            new BridgeWebViewClient(bridge) {
                /**
                 * Capacitor sends every link to an unknown site to the external
                 * browser, frames included. A bank's 3-D Secure check runs in a
                 * frame inside Stripe's form, so that would throw the sender out
                 * of the app mid-payment. Frames stay in; top-level links to
                 * other sites still open in the browser.
                 */
                @Override
                public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                    Uri url = request.getUrl();
                    String scheme = url.getScheme();
                    boolean web = "https".equals(scheme) || "http".equals(scheme);
                    if (web && !request.isForMainFrame()) return false;
                    return super.shouldOverrideUrlLoading(view, request);
                }

                /**
                 * A 404 or 500 is an answer, not a lost connection: let Jibly's
                 * own error page show instead of the offline screen.
                 */
                @Override
                public void onReceivedHttpError(WebView view, WebResourceRequest request, WebResourceResponse errorResponse) {}
            }
        );
    }
}
