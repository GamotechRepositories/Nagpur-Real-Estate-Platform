package com.nagpurrealty.nagpur_realty

import android.graphics.Color
import android.graphics.drawable.ColorDrawable
import android.os.Bundle
import io.flutter.embedding.android.FlutterActivity
import io.flutter.embedding.android.RenderMode

class MainActivity : FlutterActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        window.setBackgroundDrawable(ColorDrawable(Color.WHITE))
        super.onCreate(savedInstanceState)
        window.decorView.setBackgroundColor(Color.WHITE)
    }

    // Use TextureView compositing inside the white window so Impeller/Surface initialization
    // never flashes a black SurfaceView punch-hole before the splash entrance animation begins.
    override fun getRenderMode(): RenderMode = RenderMode.texture
}
