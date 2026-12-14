# Royal Ivory Wedding Invitation

Run the site with Node.js 22.12 or newer.

    npm install
    npm run dev

Open http://localhost:5173/ for the invitation or http://localhost:5173/builder for the editor. Use npm run build to create dist/ and npm run preview to serve that build locally. Configure a static host to serve index.html for /builder.

The invitation includes a countdown to Sunday, January 10, 2027 at 4:00 PM IST. Edit src/config/weddingConfig.js to change the public invitation and src/config/themeConfig.js to change its default palette.

The builder saves drafts in this browser. Use its JSON export to move a draft between browsers or as a reference when updating the public configuration. Both the editor and the invitation run without a backend.

Put your photos in public/images and point the configuration to them. The included imagery was created with the built-in image generation tool using prompts for a South Indian wedding editorial, a handmade ivory cotton-paper swatch, and a transparent eucalyptus and ivory-rose spray.

For music, add a track you have permission to use under public/audio and set music.src to its URL, for example /audio/our-song.mp3. Add your venue, dress code, and Google Maps link when they are confirmed.
