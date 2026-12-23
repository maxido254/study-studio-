package com.maxido.miniplayer

import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.widget.Button
import android.widget.TextView
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.media3.common.MediaItem
import androidx.media3.common.PlaybackParameters
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.ui.PlayerView

class MainActivity : AppCompatActivity() {

    private var player: ExoPlayer? = null
    private lateinit var playerView: PlayerView
    private lateinit var nowPlaying: TextView
    private lateinit var speedButton: Button

    private val speeds = floatArrayOf(1.0f, 1.25f, 1.5f, 2.0f, 0.75f)
    private var speedIndex = 0

    // The system file picker. It returns a Uri we are allowed to read.
    private val picker = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            try {
                contentResolver.takePersistableUriPermission(uri, Intent.FLAG_GRANT_READ_URI_PERMISSION)
            } catch (e: SecurityException) {
                // Some providers do not allow keeping access. Playing now still works.
            }
            getSharedPreferences("player", MODE_PRIVATE).edit().putString("last_uri", uri.toString()).apply()
            play(uri)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        setContentView(R.layout.activity_main)

        playerView = findViewById(R.id.playerView)
        nowPlaying = findViewById(R.id.nowPlaying)
        speedButton = findViewById(R.id.speedButton)

        findViewById<Button>(R.id.openButton).setOnClickListener {
            picker.launch(arrayOf("audio/*", "video/*"))
        }

        speedButton.setOnClickListener {
            speedIndex = (speedIndex + 1) % speeds.size
            val speed = speeds[speedIndex]
            player?.playbackParameters = PlaybackParameters(speed)
            speedButton.text = "Speed ${speed}x"
        }
    }

    override fun onStart() {
        super.onStart()
        val exo = ExoPlayer.Builder(this).build()
        player = exo
        playerView.player = exo
        exo.playbackParameters = PlaybackParameters(speeds[speedIndex])

        val last = getSharedPreferences("player", MODE_PRIVATE).getString("last_uri", null)
        if (last != null) {
            exo.setMediaItem(MediaItem.fromUri(Uri.parse(last)))
            exo.prepare()
            nowPlaying.text = Uri.parse(last).lastPathSegment ?: "Last file"
        }
    }

    override fun onStop() {
        super.onStop()
        playerView.player = null
        player?.release()
        player = null
    }

    private fun play(uri: Uri) {
        val exo = player ?: return
        exo.setMediaItem(MediaItem.fromUri(uri))
        exo.prepare()
        exo.playWhenReady = true
        nowPlaying.text = uri.lastPathSegment ?: "Playing"
    }
}
