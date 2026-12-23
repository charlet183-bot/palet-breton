package fr.paletbreton.jeu;

import android.os.Bundle;
import android.view.WindowManager;
import android.webkit.WebSettings;
import androidx.activity.EdgeToEdge;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        // L'écran reste allumé : on attend parfois 40 secondes le lancer de l'adversaire
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Un texte système très agrandi ferait déborder les boutons du jeu
        WebSettings r = getBridge().getWebView().getSettings();
        r.setTextZoom(Math.min(r.getTextZoom(), 115));
    }
}
