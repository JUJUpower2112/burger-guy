BURGER GUY — Media Slots
========================

REQUIRED
--------

hero.mp4  (or hero.webm)
  Slot  : Hero background — the main cinematic visual
  Aspect: 16:9 or wider (landscape). 4K preferred, 1080p minimum.
  Style : Cinematic burger footage — sizzling patties, melting cheese,
          dramatic close-ups, smoke, golden lighting.
          Think slow-motion, moody, appetizing. No talking heads.
  Loop  : Should loop seamlessly (10–30 sec ideal).
  Size  : Aim for under 20 MB (use HandBrake or similar to compress).

HOW TO SWAP IN THE VIDEO
-------------------------
1. Drop your video file into this photos/ folder and name it hero.mp4
2. Open index.html in a text editor.
3. In the hero section, find the block that starts with:
       <div class="hero-placeholder" data-slot="hero-video">
   Delete that entire <div>...</div> block (it's just the placeholder).
4. Find the commented-out <video> tag directly below it:
       <!-- <video class="hero-video" src="photos/hero.mp4" ... -->
   Remove the <!-- and --> to uncomment it.
5. Save and refresh — your video will now play as the hero background.

OPTIONAL
--------

hero-poster.jpg
  Slot  : Static fallback frame shown before video loads
  Size  : 1920×1080 px (or 3840×2160 for 4K screens)
  Usage : Add  poster="photos/hero-poster.jpg"  to the <video> tag
  Notes : Use a dramatic still from the video — first frame or best frame.

hero.webm
  Slot  : WebM version for broader browser compatibility
  Usage : Add a <source> inside the <video> tag:
            <source src="photos/hero.webm" type="video/webm">
            <source src="photos/hero.mp4"  type="video/mp4">

NOTES
-----
- Always keep the  muted  and  autoplay  attributes on the <video> tag.
  Browsers block autoplay unless the video is muted.
- The video is absolutely positioned and covers the full hero with
  object-fit: cover — any aspect ratio works, but 16:9 or wider
  fills the screen most naturally.
- Compress with HandBrake (H.264, CRF 23-26 for good quality/size).
