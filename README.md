# RPG Plus website

A static Minecraft modpack site using plain HTML, CSS, and JavaScript. No build
step or dependencies are required.

## Run locally

From this directory, run `python -m http.server 8000`, then open
<http://localhost:8000> **on the same computer**. A server in a remote cloud
workspace needs port forwarding or hosting to be reachable from your browser.

## Where to make changes

- `index.html`: homepage content, shared SVG icons, save-file panel, feature chapters, screenshot gallery, patch notes, guide introduction, and FAQ.
- `guide.html`: standalone getting-started guide with chapter links. Its navbar/footer use explicit links back to `index.html` sections.
- `style.css`: colors, typography, and spacing tokens in `:root`, then component styles. Tablet/phone overrides and reduced-motion rules are at the end.
- `script.js`: deferred script with one initialization function per interaction. Handles the mobile menu, scroll background, one-time reveals, level counter, and single-open FAQ accordion.
- `Logo V3 trans.png`: original supplied shield; used in navigation, the save-file panel, favicon, and footer.
- `assets/`: local scenery, a lightweight stone-grain SVG, and locally stored Modrinth/GitHub/Discord brand marks. No external image service is needed.

The save file is an illustrative character preview, not live player data. Without
JavaScript, the page content, navigation links, FAQ answers, and final level remain
available. Reveals and the level counter respect reduced motion. Escape closes
the mobile menu and returns focus to its toggle.

## Automatic patch notes

Publish a listed stable release on Modrinth for RPG Plus. Use Markdown headings
and one bullet per change. Keep announcements, setup advice and links outside
the change lists. For example:

### Changes
- Fixed the quest tracker after respawning.

### Mods Removed
- Example mod

The homepage checks Modrinth on load, reusing a successful result for 15 minutes.
Only the patch panel changes. The version, Minecraft compatibility, loaders and
notes come from the same release. The parser accepts recognized headings such
as Changes, New Mods, Config Updates, Mods Removed, Bug Fixes and Other.
Unknown sections, promotional lines and free-standing paragraphs are skipped.
If the newest stable release has no recognized changes or the API fails, the
last usable cached panel stays visible. Without a cache, the HTML fallback in
index.html remains. The mountain background and backup reminder are local.

## Edit the guide

Edit the chapter sections in `guide.html`. Keep each section’s `id` in sync
with the matching link in `.guide-contents`. The homepage combines the guide introduction and FAQ in one getting-started
section, with a plain guide heading and a single “Open the guide” button. Guide in the navbar
also opens this page. Chapter navigation lives on the guide page itself.

## Links and motion

- GitHub in the hero links to <https://github.com/TheSpiffyOne/RPG-Plus>.
- Every Modrinth download link includes the Modrinth mark.
- Donate in the hero links to <https://app.lava.top/spiffy?tabId=donate>.
- The warm gold interface palette uses `--c-accent` in `style.css`, with matching
  amber button surfaces, XP fills, particles, focus rings, links, and hover glows.
  The hero uses a gold frame and the green Modrinth mark.
- The hero animates the landscape, mist, crest, and introductory reveal. Gold sparks
  drift around the hero download button and expand on hover or keyboard focus.
  Decorative motion pauses offscreen and respects reduced-motion preferences.
- Captions and labels are at least 12px at the default browser size; body copy is
  generally 15–16px. Type uses rem units so browser font preferences scale it.

## Interface icons and version font

The pages embed Lucide 0.468.0 symbols using a shared 24×24 grid and two-unit stroke. See `assets/Lucide-LICENSE.txt`. Discord, GitHub, and Modrinth keep their brand marks.

Minecraft version labels use the locally hosted **Monocraft** font, a Minecraft-
inspired font by IdreesInc. Its OFL license is in `assets/fonts/Monocraft-LICENSE.txt`.
Source: <https://github.com/IdreesInc/Monocraft>.

## Add guide images

The guide and homepage gallery share local screenshots in `assets/guide/`. Update the image dimensions, alt text and captions together.
See `assets/guide/README.md` for an example. There are slots for installation,
controls, skills, and video settings, with no missing image requests until supplied.

## Artwork

`assets/minecraft.png` is the grass-block mark used beside the Minecraft version.
It is stored locally, sourced from
[Dashboard Icons](https://github.com/homarr-labs/dashboard-icons/blob/main/png/minecraft.png)
to match the supplied grass-block reference.


The hero and patch notes use Nether and mountain screenshots from `assets/guide/`.
The three Features cards use individual gameplay, savanna tower, and dungeon screenshots. Adjust each crop in the corresponding `.chapter-card__art--*` rule and update the accessible label in `index.html` when replacing an image.

## Verify changes

- Run `node --check script.js` and `git diff --check`.
- Check desktop, tablet, and narrow phone widths for wrapping and overflow.
- Open the gallery, navigate with the arrow keys, and close with Escape.
- Open/close the mobile menu, select a link, and close it with Escape.
- Verify the scroll background, reveal animations, and level counter ending at 47.
- Open an FAQ answer, open another, and close it. Resize with an answer open.
- Verify it pauses when scrolled out of view.
- Verify the GitHub destination, Lucide icons, and the lava.top donation link.
- Check reduced motion, keyboard focus, and content with JavaScript disabled.
- Open Guide from the navbar and homepage “Open the guide” button. Follow chapter links and return
  to the homepage and patch notes. Compare the patch panel to the latest stable release on Modrinth.

The redesign was checked in Chromium at 320, 375, 640, 768, 820, 1024, 1440, and
1920 pixels wide, including the interactions and fallback states above.

## Homepage layouts

The lower homepage has two sections after the gallery:

- `.release-ledger`: a ruled release record over the patch background. Keep the
  version in `.patch-notes__version` and notes in the grouped lists.
- `.field-manual`: a dark handbook with a parchment cover with a book cover, guide button, and
  numbered FAQ index. Existing FAQ behavior and `#faq`/`#guide` links still apply.

Their styles are grouped at the end of `style.css`. The standalone `guide.html`
continues to use its existing reading layout.
